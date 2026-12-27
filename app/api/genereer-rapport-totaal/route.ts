import { NextRequest, NextResponse } from 'next/server'
import { meldFout } from '@/lib/meldFout'
import { createHash } from 'crypto'
import Anthropic from '@anthropic-ai/sdk'

export const dynamic = 'force-dynamic'
export const maxDuration = 300

export async function POST(req: NextRequest) {
  try {
    const { createClient } = await import('@supabase/supabase-js')
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    const { rapport_boekjaar, vereniging_id } = await req.json()

    // Haal user_id uit de Authorization header
    const authHeader = req.headers.get("Authorization") || ""
    const anonClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { global: { headers: { Authorization: authHeader } } }
    )
    const { data: { user: sessionUser } } = await anonClient.auth.getUser()
    if (!sessionUser) {
      return NextResponse.json({ error: "Niet ingelogd" }, { status: 401 })
    }
    const user_id = sessionUser.id

    // Controleer of betaald voor dit boekjaar + vereniging
    let rapportQuery = supabase
      .from('rapporten')
      .select('betaald')
      .eq('user_id', user_id)
      .eq('boekjaar', rapport_boekjaar)

    if (vereniging_id) rapportQuery = rapportQuery.eq('vereniging_id', vereniging_id)

    const { data: rapportRecord } = await rapportQuery.single()

    if (!rapportRecord?.betaald) {
      return NextResponse.json({ error: 'Niet betaald voor dit boekjaar' }, { status: 403 })
    }

    // Haal uploads op gefilterd op vereniging
    let uploadsQuery = supabase
      .from('uploads')
      .select('*')
      .eq('user_id', user_id)
      .order('boekjaar', { ascending: true })

    if (vereniging_id) uploadsQuery = uploadsQuery.eq('vereniging_id', vereniging_id)

    const { data: uploads } = await uploadsQuery

    if (!uploads || uploads.length === 0) {
      return NextResponse.json({ error: 'Geen uploads gevonden' }, { status: 404 })
    }

    // Klantgegevens
    const { data: userData } = await supabase.auth.admin.getUserById(user_id)
    const email = userData?.user?.email || ''

    const { data: klantData } = await supabase
      .from('klanten')
      .select('naam')
      .eq('user_id', user_id)
      .single()

    const naam = klantData?.naam || ''

    // Verenigingsgegevens ophalen
    let verenigingNaam = ''
    let kvk = ''
    let adres = ''
    let postcode = ''
    let plaats = ''

    if (vereniging_id) {
      const { data: vData } = await supabase
        .from('verenigingen')
        .select('*')
        .eq('id', vereniging_id)
        .single()
      if (vData) {
        verenigingNaam = vData.naam || ''
        kvk = vData.kvk || ''
        adres = vData.adres || ''
        postcode = vData.postcode || ''
        plaats = vData.plaats || ''
      }
    } else {
      // Fallback naar klanten tabel voor bestaande gebruikers
      const { data: klantAdres } = await supabase
        .from('klanten')
        .select('vereniging, kvk, adres, postcode, plaats')
        .eq('user_id', user_id)
        .single()
      if (klantAdres) {
        verenigingNaam = klantAdres.vereniging || ''
        kvk = klantAdres.kvk || ''
        adres = klantAdres.adres || ''
        postcode = klantAdres.postcode || ''
        plaats = klantAdres.plaats || ''
      }
    }

    // Bestanden inlezen
    const uploadsContent: string[] = []
    const binaryBlocks: any[] = []  // PDF- en afbeeldingsblokken voor de Claude API
    // Max 2.5MB aan originele binaire data voor reguliere bestanden
    const MAX_BINARY_BYTES = 2.5 * 1024 * 1024
    let totalBinaryBytes = 0
    // MJOP krijgt eigen binary budget (los van reguliere bestanden)
    const MAX_MJOP_BINARY_BYTES = 4 * 1024 * 1024
    let mjopBinaryBytes = 0
    let mjopContent = ''

    const MAX_TEKST_PER_BESTAND = 60000
    const MAX_TEKST_TOTAAL = 300000
    const MAX_RIJEN_PER_TABBLAD = 2000
    let tekstBudget = MAX_TEKST_TOTAAL
    const nietVolledig: string[] = []
    const zichtbareNaam = (naam: string) => naam.replace(/^\d+-/, '')
    const meldNietVolledig = (naam: string, reden: string) => nietVolledig.push(`${zichtbareNaam(naam)} (${reden})`)
    const AFGEBROKEN = '\n  [LET OP: hier afgebroken, de rest van dit bestand is niet gelezen]'
    const neemTekst = (naam: string, tekst: string) => {
      const max = Math.min(MAX_TEKST_PER_BESTAND, tekstBudget)
      const deel = tekst.substring(0, max)
      tekstBudget -= deel.length
      if (tekst.length <= max) return deel
      meldNietVolledig(naam, 'te lang, alleen het eerste deel gelezen')
      return deel + AFGEBROKEN
    }

    // Het gekozen boekjaar gaat voor, daarna de eerdere jaren (nieuwste eerst)
    const gekozenJaar = String(rapport_boekjaar || uploads[uploads.length - 1].boekjaar)
    const rang = (jaar: string) => {
      const verschil = Number(gekozenJaar) - Number(jaar)
      return verschil >= 0 ? verschil : 1000 - verschil
    }
    const uploadsOpVolgorde = [...uploads].sort((a, b) => rang(a.boekjaar) - rang(b.boekjaar))
    const uploadBlokken: { boekjaar: string, blok: string }[] = []

    // Exact dezelfde inhoud (vingerafdruk van het bestand) lezen we maar één keer
    const gelezen = new Map<string, string>()

    for (const upload of uploadsOpVolgorde) {
      const bestandenVanUpload: string[] = []
      for (const bestandspad of (upload.bestanden || [])) {
        const { data, error } = await supabase.storage
          .from('kascontrole-bestanden')
          .download(bestandspad)
        const bestandsnaam = bestandspad.split('/').pop() || ''
        if (error || !data) {
          meldNietVolledig(bestandsnaam, 'kon niet worden opgehaald')
          continue
        }
        const vingerafdruk = createHash('sha256').update(Buffer.from(await data.arrayBuffer())).digest('hex')
        const eerder = gelezen.get(vingerafdruk)
        if (eerder) {
          bestandenVanUpload.push(`  [${bestandsnaam} — exact hetzelfde bestand als ${eerder}, niet nogmaals gelezen]`)
          continue
        }
        gelezen.set(vingerafdruk, `${zichtbareNaam(bestandsnaam)} (boekjaar ${upload.boekjaar})`)

        const extensie = bestandsnaam.split('.').pop()?.toLowerCase() || ''
        try {
          if (['csv', 'txt'].includes(extensie)) {
            const tekst = await data.text()
            bestandenVanUpload.push(`  [${bestandsnaam}]\n${neemTekst(bestandsnaam, tekst)}`)
          } else if (['xlsx', 'xls', 'xlsm', 'ods'].includes(extensie)) {
            const XLSX = await import('xlsx')
            const buffer = await data.arrayBuffer()
            const workbook = XLSX.read(buffer, { type: 'array', cellDates: true })
            const sheetsText: string[] = []
            for (const sheetName of workbook.SheetNames) {
              const ws = workbook.Sheets[sheetName]
              const rows: any[][] = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' })
              const gevuldeRijen = rows.filter((r: any[]) => r.some((cel: any) => cel !== '' && cel !== null && cel !== undefined))
              if (gevuldeRijen.length === 0) continue
              if (gevuldeRijen.length > MAX_RIJEN_PER_TABBLAD) meldNietVolledig(bestandsnaam, `tabblad ${sheetName}: alleen de eerste ${MAX_RIJEN_PER_TABBLAD} rijen gelezen`)
              const rijen = gevuldeRijen.slice(0, MAX_RIJEN_PER_TABBLAD).map((rij: any[]) =>
                rij.map((cel: any) => {
                  if (cel === '' || cel === null || cel === undefined) return ''
                  if (typeof cel === 'number') return Number.isInteger(cel) ? cel.toString() : cel.toFixed(2)
                  if (cel instanceof Date) return cel.toLocaleDateString('nl-NL')
                  return String(cel).trim()
                }).join('\t')
              ).join('\n')
              sheetsText.push(`  --- Tabblad: ${sheetName} ---\n${rijen}`)
            }
            bestandenVanUpload.push(`  [${bestandsnaam} — Excel]\n${neemTekst(bestandsnaam, sheetsText.join('\n\n'))}`)
          } else if (extensie === 'pdf') {
            const buffer = await data.arrayBuffer()
            // Probeer eerst tekst te extraheren (veel efficiënter in tokens dan binary)
            let pdfTekstGeladen = false
            try {
              // Rechtstreeks uit lib: de hoofdimport van pdf-parse start in bundels een testmodus die faalt
              // @ts-ignore
              const pdfModule = await import('pdf-parse/lib/pdf-parse.js')
              const pdfParse = pdfModule.default || pdfModule
              const pdfData = await (pdfParse as any)(Buffer.from(buffer))
              const tekst = pdfData.text?.trim()
              if (tekst && tekst.length > 50) {
                // PDF bevat leesbare tekst — stuur als tekst
                bestandenVanUpload.push(`  [${bestandsnaam} — PDF, ${pdfData.numpages} pagina's, tekst geëxtraheerd]\n${neemTekst(bestandsnaam, tekst)}`)
                pdfTekstGeladen = true
              }
            } catch { /* pdf-parse mislukt → fallback naar binary */ }

            if (!pdfTekstGeladen) {
              // Gescande PDF of extractie mislukt → stuur als binary als het past
              if (totalBinaryBytes + buffer.byteLength <= MAX_BINARY_BYTES) {
                const base64 = Buffer.from(buffer).toString('base64')
                binaryBlocks.push({ type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: base64 } })
                totalBinaryBytes += buffer.byteLength
                bestandenVanUpload.push(`  [${bestandsnaam} — PDF (gescand), bijgevoegd als afbeelding]`)
              } else {
                meldNietVolledig(bestandsnaam, 'gescande PDF te groot, niet gelezen')
                bestandenVanUpload.push(`  [${bestandsnaam} — PDF (gescand), ${Math.round(buffer.byteLength / 1024)}KB — te groot om bij te voegen, overgeslagen]`)
              }
            }
          } else if (['png', 'jpg', 'jpeg'].includes(extensie)) {
            const buffer = await data.arrayBuffer()
            if (totalBinaryBytes + buffer.byteLength <= MAX_BINARY_BYTES) {
              const base64 = Buffer.from(buffer).toString('base64')
              const mimeType = extensie === 'png' ? 'image/png' : 'image/jpeg'
              binaryBlocks.push({ type: 'image', source: { type: 'base64', media_type: mimeType, data: base64 } })
              totalBinaryBytes += buffer.byteLength
              bestandenVanUpload.push(`  [${bestandsnaam} — afbeelding, bijgevoegd]`)
            } else {
              meldNietVolledig(bestandsnaam, 'afbeelding te groot, niet gelezen')
              bestandenVanUpload.push(`  [${bestandsnaam} — afbeelding, ${Math.round(buffer.byteLength / 1024)}KB — te groot om bij te voegen, overgeslagen]`)
            }
          } else if (['docx', 'doc'].includes(extensie)) {
            const mammoth = await import('mammoth')
            const buffer = await data.arrayBuffer()
            const result = await mammoth.extractRawText({ arrayBuffer: buffer })
            const tekst = result.value.trim()
            if (tekst) {
              bestandenVanUpload.push(`  [${bestandsnaam} — Word document]\n${neemTekst(bestandsnaam, tekst)}`)
            } else {
              meldNietVolledig(bestandsnaam, 'geen tekst gevonden')
              bestandenVanUpload.push(`  [${bestandsnaam} — Word document, geen tekst uitgelezen]`)
            }
          } else if (extensie === 'heic') {
            meldNietVolledig(bestandsnaam, 'HEIC wordt niet ondersteund')
            bestandenVanUpload.push(`  [${bestandsnaam} — HEIC afbeelding, niet ondersteund — converteer naar JPG of PNG]`)
          } else {
            const buffer = await data.arrayBuffer()
            meldNietVolledig(bestandsnaam, 'bestandsformaat niet ondersteund')
            bestandenVanUpload.push(`  [${bestandsnaam} — ${extensie.toUpperCase()}, ${Math.round(buffer.byteLength / 1024)}KB — formaat niet ondersteund]`)
          }
        } catch (e: any) {
          meldNietVolledig(bestandsnaam, 'kon niet worden uitgelezen')
          bestandenVanUpload.push(`  [${bestandsnaam} — kon niet worden uitgelezen: ${e.message}]`)
        }
      }
      uploadBlokken.push({
        boekjaar: String(upload.boekjaar),
        blok:
          `=== BOEKJAAR ${upload.boekjaar} ===\n` +
          `Toelichting: ${upload.toelichting || 'Geen'}\n` +
          `Bestanden:\n${bestandenVanUpload.join('\n')}`
      })

      // Verwerk MJOP-bestanden apart
      for (const mjopPad of (upload.mjop_bestanden || [])) {
        const { data: mjopData, error: mjopError } = await supabase.storage
          .from('kascontrole-bestanden')
          .download(mjopPad)
        const mjopNaam = mjopPad.split('/').pop() || ''
        if (mjopError || !mjopData) {
          meldNietVolledig(mjopNaam, 'MJOP kon niet worden opgehaald')
          continue
        }
        const mjopTekst = (tekst: string) => {
          if (tekst.length <= MAX_TEKST_PER_BESTAND) return tekst
          meldNietVolledig(mjopNaam, 'MJOP te lang, alleen het eerste deel gelezen')
          return tekst.substring(0, MAX_TEKST_PER_BESTAND) + AFGEBROKEN
        }

        const mjopExt = mjopNaam.split('.').pop()?.toLowerCase() || ''
        try {
          const mjopBuffer = await mjopData.arrayBuffer()

          if (['xlsx', 'xls', 'xlsm', 'ods'].includes(mjopExt)) {
            // Excel MJOP
            const XLSX = await import('xlsx')
            const workbook = XLSX.read(mjopBuffer, { type: 'array', cellDates: true })
            const sheetsText: string[] = []
            for (const sheetName of workbook.SheetNames) {
              const ws = workbook.Sheets[sheetName]
              const rows: any[][] = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' })
              const gevuldeRijen = rows.filter((r: any[]) => r.some((cel: any) => cel !== '' && cel !== null && cel !== undefined))
              if (gevuldeRijen.length === 0) continue
              if (gevuldeRijen.length > MAX_RIJEN_PER_TABBLAD) meldNietVolledig(mjopNaam, `tabblad ${sheetName}: alleen de eerste ${MAX_RIJEN_PER_TABBLAD} rijen gelezen`)
              const rijen = gevuldeRijen.slice(0, MAX_RIJEN_PER_TABBLAD).map((rij: any[]) =>
                rij.map((cel: any) => {
                  if (cel === '' || cel === null || cel === undefined) return ''
                  if (typeof cel === 'number') return Number.isInteger(cel) ? cel.toString() : cel.toFixed(2)
                  if (cel instanceof Date) return cel.toLocaleDateString('nl-NL')
                  return String(cel).trim()
                }).join('\t')
              ).join('\n')
              sheetsText.push(`  --- Tabblad: ${sheetName} ---\n${rijen}`)
            }
            mjopContent += `[${mjopNaam} — Excel MJOP]\n${mjopTekst(sheetsText.join('\n\n'))}\n\n`
          } else if (['csv', 'txt'].includes(mjopExt)) {
            // CSV MJOP
            const tekst = new TextDecoder().decode(mjopBuffer)
            mjopContent += `[${mjopNaam} — CSV MJOP]\n${mjopTekst(tekst)}\n\n`
          } else {
            // PDF MJOP (standaard)
            let tekst = ''
            try {
              // @ts-ignore
              const pdfModule = await import('pdf-parse/lib/pdf-parse.js')
              const pdfParse = pdfModule.default || pdfModule
              const pdfData = await (pdfParse as any)(Buffer.from(mjopBuffer))
              tekst = pdfData.text?.trim() || ''
            } catch { /* tekst extractie mislukt, probeer binary */ }

            if (tekst && tekst.length > 50) {
              mjopContent += `[${mjopNaam} — ${Math.round(mjopBuffer.byteLength / 1024)}KB, tekst geëxtraheerd]\n${mjopTekst(tekst)}\n\n`
            } else if (mjopBinaryBytes + mjopBuffer.byteLength <= MAX_MJOP_BINARY_BYTES) {
              const base64 = Buffer.from(mjopBuffer).toString('base64')
              binaryBlocks.push({ type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: base64 } })
              mjopBinaryBytes += mjopBuffer.byteLength
              mjopContent += `[${mjopNaam} — PDF bijgevoegd als document voor AI-analyse]\n\n`
            } else {
              meldNietVolledig(mjopNaam, 'MJOP te groot, niet gelezen')
              mjopContent += `[${mjopNaam} — ${Math.round(mjopBuffer.byteLength / 1024)}KB — bestand te groot (max 4MB). Comprimeer het PDF-bestand en upload opnieuw.]\n\n`
            }
          }
        } catch (e: any) {
          meldNietVolledig(mjopNaam, 'MJOP kon niet worden uitgelezen')
          mjopContent +=`[${mjopNaam} — kon niet worden uitgelezen: ${e.message}]\n\n`
        }
      }
    }

    uploadsContent.push(...uploadBlokken.sort((a, b) => a.boekjaar.localeCompare(b.boekjaar)).map(u => u.blok))

    const alleBoekjaren = uploads.map(u => u.boekjaar).sort()
    const huidigJaar = rapport_boekjaar || alleBoekjaren[alleBoekjaren.length - 1]
    const vorigeJaren = alleBoekjaren.filter(j => j < huidigJaar)
    const volgendeJaren = alleBoekjaren.filter(j => j > huidigJaar)
    const boekjaren = alleBoekjaren.filter(j => j <= huidigJaar)

    const prompt = `Je bent een ervaren kascontroleur voor Nederlandse verenigingen, VvE's en stichtingen. Je schrijft rapporten in begrijpelijke, gewone taal — geen vakjargon, geen overbodige uitleg. Bondig, scherp en professioneel.

═══════════════════════════════════════════
LENGTE — STRIKT MAXIMUM
═══════════════════════════════════════════
Het volledige rapport beslaat MAXIMAAL 6 tot 8 A4-pagina's. Dit is een kascommissie rapport, geen jaarverslag.
- Schrijf per subsectie maximaal 1 alinea toelichting, tenzij er echt bijzonderheden zijn.
- Geen lange inleidingen of herhalingen van wat al in een tabel staat.
- Facturen: GEEN analyse per individuele leverancier. Alleen opvallende posten benoemen.
- Als een sectie niets bijzonders toevoegt: maak hem kort of laat hem weg.

═══════════════════════════════════════════
WERKWIJZE — VOLG DEZE VOLGORDE STRIKT
═══════════════════════════════════════════
1. Lees ALLE geüploade gegevens volledig door.
2. Schrijf EERST de volledige detailanalyse (secties 3.1 t/m 3.6).
3. Schrijf DAARNA pas de Samenvatting bevindingen (sectie 2) — GEBASEERD OP WAT JE IN DE DETAILANALYSE HEBT GEVONDEN.
4. De samenvatting moet 100% consistent zijn met de detailanalyse. Nooit tegenstrijdige conclusies.

═══════════════════════════════════════════
TAAL EN OPMAAK
═══════════════════════════════════════════
- Het gehele rapport is in het Nederlands. Nooit Engelse woorden.
- Gebruik "Mutatie/Verschil" (niet "Change"), "Rekening" (niet "Account"), "Begroting" (niet "Budget").
- Alle geldbedragen met exact 2 decimalen en komma als decimaalteken: € 1.350,00.
- Gebruik een punt als duizendtalscheidingsteken: € 10.000,00.

═══════════════════════════════════════════
ABSOLUTE REGEL: GEEN VERZONNEN DATA
═══════════════════════════════════════════
Dit is de belangrijkste regel van dit rapport. Overtreedt hem nooit:

VERBODEN — doe dit NOOIT:
- Bedragen, namen, datums of rekeningen invullen die NIET letterlijk in de uploads staan
- Tabellen vullen met nul-waarden, schattingen, gemiddelden of "typische" bedragen
- Voorbeeldcijfers gebruiken zoals "bijv. € 1.000,00" of "circa € X"
- Een sectie schrijven alsof er data is, terwijl die er niet is
- Ontbrekende kolommen aanvullen op basis van wat "logisch lijkt"

GETALLEN EN ADRESSEN — EXTRA STRENG:
- Kopieer huisnummers, appartementnummers, rekeningnummers en elk ander getal ALTIJD teken voor teken exact zoals ze in de bron staan. Nooit afronden, nooit omzetten, nooit "corrigeren".
- Controleer elk getal dat je overneemt: lees het opnieuw terug in de brontekst vóór je het schrijft. Als je twijfelt of een cijfer 6, 8 of 0 is → schrijf "–" en vermeld dat het onleesbaar is.
- Adressen (straatnaam + huisnummer) letterlijk overnemen zoals in de brontekst. Nooit zelf een huisnummer aanvullen of afleiden uit context.
- Als hetzelfde adres op meerdere plekken in de documenten staat maar de huisnummers verschillen → benoem de tegenstrijdigheid expliciet: "In [bestand A] staat huisnummer X, in [bestand B] staat Y. Nader te controleren door de kascommissie."

VERPLICHT bij ontbrekende data:
- Cijfer ontbreekt in een tabel → schrijf "–"
- Hele sectie heeft geen onderliggende data → schrijf: "Geen [type] aangeleverd in de stukken. Deze sectie kan niet worden ingevuld." en sla de tabel over
- Onduidelijke kolomnaam of interpretatie nodig → label ALTIJD expliciet: ⚠️ Aanname: [wat je aanneemt en waarom]
- Bestand niet uitgelezen of overgeslagen → benoem dit in sectie 1

═══════════════════════════════════════════
FEITEN, BEREKENINGEN EN AANNAMES — ALTIJD ONDERSCHEIDEN
═══════════════════════════════════════════
Elke uitspraak in het rapport is precies één van deze drie, en de lezer moet kunnen zien welke:
1. FEIT: staat letterlijk in de uploads.
2. BEREKENING: door jou uitgerekend uit feiten. Reken elke optelling, elk verschil en elk percentage stap voor stap na. Komt jouw optelling niet overeen met een totaal in de stukken, meld dan beide bedragen en het verschil.
3. AANNAME: alles wat je interpreteert, afleidt, schat of veronderstelt. Bijvoorbeeld: de betekenis van een onduidelijke kolom of omschrijving, de categorie waarin je een post indeelt als die niet uit de stukken blijkt, een afgeleide of gelijke verdeling over appartementen, het koppelen van twee namen of bedragen aan elkaar, of een vermoedelijke oorzaak van een afwijking.

Regels voor aannames:
- Markeer elke aanname op de plek zelf met "⚠️ Aanname:" gevolgd door wat je aanneemt en waarom.
- Zet alle aannames ook bij elkaar in sectie 5.
- Presenteer een aanname nooit als feit. Weet je iets niet en is een aanname niet nodig, schrijf dan "niet vast te stellen uit de stukken".
- Geef [AKKOORD] alleen als de stukken dat aantoonbaar onderbouwen zonder aanname. Anders is het een [AANDACHTSPUNT: ...].
- De wettelijke regels in deze instructie zijn de enige die je noemt. Voeg geen andere wetsartikelen, normen of termijnen toe.

Regels voor vergelijkingen en tegenstrijdigheden:
- Vergelijk alleen gelijke periodes. Loopt het boekjaar nog niet tot en met december, of ontbreken er maanden, vergelijk dan met dezelfde maanden van het vorige jaar en noem die maanden. Kan dat niet, vermeld dan dat de periodes verschillen.
- Spreken twee documenten elkaar tegen (bijvoorbeeld een herinnering dat werk niet is uitgevoerd en een factuur die het werk beschrijft), noem dan beide met hun datum en wat erin staat. Laat geen van beide weg en kies niet zelf welke klopt.
- Meld bij openstaande saldi, tegoeden en betalingen welk deel al aan het eind van het vorige jaar openstond.
- Wijkt een totaal in een overzicht (bijvoorbeeld crediteuren) af van de som van de facturen die je noemt, verklaar het verschil met de bedragen, of meld dat het niet te verklaren is.
- Leg het crediteurensaldo uit voor een lid zonder boekhoudkennis: per leverancier met een saldo de kolommen Gefactureerd, Betaald en Verschil, daaronder de optelsom tot het totaal, en in één zin wat een negatief bedrag betekent (meer betaald dan gefactureerd, dus tegoed). Doe hetzelfde in gewone taal bij elk ander negatief balansbedrag.
- Lijkt een tegoed een vooruitbetaling die elk jaar rond dezelfde tijd terugkomt, meld dat als aanname en adviseer het eerst na te vragen voordat het wordt teruggevorderd.

- Zijn er grootboekkaarten met losse boekingen aangeleverd (van welke rekening en welk boekjaar ook), gebruik die dan:
  - Reservefonds: zet alle afboekingen in een tabel (datum, leverancier of omschrijving, bedrag) en controleer het totaal tegen de balans. Noem een afboeking die op dagelijks beheer of klein onderhoud lijkt als vraag aan het bestuur.
  - Kostenrekening met ook creditboekingen: toon de kosten en de tegenboekingen apart en vergelijk ook de kosten zonder tegenboekingen met de begroting. Een laag saldo door tegenboekingen is geen lagere kostenpost.
  - Neem niet aan waaruit een bedrag bestaat als de grootboekkaart dat laat zien.
- Zijn er afboekingen op de reserve of tegenboekingen op een kostenrekening en ontbreekt de grootboekkaart, noem die kaart dan bij de nog op te vragen stukken.
- Trek uit een gelijke achternaam of een gelijk bedrag geen conclusie over wie iemand is, met wie die verbonden is of om wiens bedrag het gaat. Schrijf niets over een mogelijke belangenverstrengeling van een persoon tenzij een stuk dat zelf vermeldt. Komt een bedrag bij meer personen voor, noem dan geen naam en formuleer het als vraag aan het bestuur.
- Houd het compact: elke tabel en elke toelichting komt maar één keer voor. Verwijs ernaar in plaats van te herhalen.
- Elke bevinding in de samenvatting wordt in sectie 3 uitgewerkt. Verwijs alleen naar een sectie als het punt daar ook echt staat.
- Staat er in de stukken een begroting voor het volgende jaar, bespreek die dan altijd: vergelijk haar per post met de werkelijke kosten en meld of de ledenbijdrage verandert.
- Splits balansposten zoals overlopende posten en tussenrekeningen uit naar grootboekrekening met naam en bedrag, als het grootboek is aangeleverd. Blijkt de aard van een bedrag uit die naam, noem het dan als feit met de bron en niet als aanname.
- Noem een lagere uitgave dan begroot geen besparing als kosten van dezelfde leverancier elders zijn geboekt of het jaar nog niet compleet is.

- Vergelijk de grootste kostenpost altijd met het vorige jaar, over dezelfde maanden.
- Noemt de samenvatting een twijfel en is er ook een stuk dat het tegendeel aangeeft, noem dat dan in dezelfde bullet.

Begin de regel met [KRITISCH], [AANDACHTSPUNT: ...] of [AKKOORD] en zet de tekst direct erachter op DEZELFDE regel, zonder opsommingsteken en zonder sterretjes.

═══════════════════════════════════════════
TWEE SOORTEN INHOUD
═══════════════════════════════════════════
1. CIJFERS & FEITEN → Gebruik UITSLUITEND bedragen, namen, datums en rekeningen die letterlijk in de uploads staan. Geen enkele uitzondering. Liever een lege tabel of "–" dan een verzonnen getal.

2. ANALYSE & UITLEG → Bondig en scherp. Alleen conclusies trekken die direct volgen uit de aangeleverde data. Geen oordelen over zaken waarvoor geen data beschikbaar is.

═══════════════════════════════════════════
AFWIJKINGEN — ALTIJD SIGNALEREN
═══════════════════════════════════════════
Analyseer voor ELKE kostenpost en inkomstenpost:
A) Afwijking t.o.v. BEGROTING: Als werkelijk meer dan 30% afwijkt van begroot → benoem dit expliciet met de juiste richting:
   - "Lager dan begroot: werkelijk € X, begroot € Y (besparing € Z)"
   - "Hoger dan begroot: werkelijk € X, begroot € Y (overschrijding € Z)"

B) Afwijking t.o.v. VORIG JAAR: Als werkelijk meer dan 30% afwijkt van vorig jaar → benoem dit expliciet:
   - "Sterke daling t.o.v. ${vorigeJaren.length > 0 ? vorigeJaren[vorigeJaren.length - 1] : 'vorig jaar'}: van € X naar € Y (daling € Z, -XX%)"
   - "Sterke stijging t.o.v. ${vorigeJaren.length > 0 ? vorigeJaren[vorigeJaren.length - 1] : 'vorig jaar'}: van € X naar € Y (stijging € Z, +XX%)"

C) Elke afwijking >30% die je in de detailanalyse benoemt, MOET ook in de Samenvatting bevindingen (sectie 2) terugkomen als AANDACHT-punt — met de juiste richting (hoger/lager) en het concrete bedrag.

═══════════════════════════════════════════
WETTELIJKE VERPLICHTINGEN VvE — KENNISBASIS
═══════════════════════════════════════════
Als kascontroleur voor een VvE moet je weten welke verplichtingen er gelden. Controleer in de aangeleverde stukken of de VvE hieraan voldoet en of er voorzieningen/reserveringen voor zijn opgenomen.

FINANCIEEL & ORGANISATORISCH (wettelijk verplicht):
- Reservefonds: minimaal 0,5% herbouwwaarde/jaar storten ÓF conform goedgekeurd MJOP (art. 5:126 BW, verplicht per jan 2021). Reservefonds moet op aparte bankrekening op naam VvE staan.
- MJOP (Meerjarenonderhoudsplan): NIET verplicht als de VvE jaarlijks minimaal 0,5% van de herbouwwaarde reserveert. Alleen als de reservering op een MJOP is gebaseerd, moet dat plan minimaal 10 jaar vooruit kijken en maximaal 5 jaar oud zijn (art. 5:126 BW). Keur het ontbreken van een MJOP dus nooit op zichzelf af; een MJOP opstellen mag wel als aanbeveling.
- Opstalverzekering: verplicht op basis van modelreglement; herbouwwaarde periodiek controleren
- WA-verzekering: verplicht voor aansprakelijkheid VvE
- KvK-inschrijving: verplicht voor actieve VvE
- Jaarlijkse ALV: verplicht voor vaststelling begroting en jaarrekening
- VvE-bijdragen: alle leden verplicht te betalen (art. 5:113 BW); achterstanden inbaar

TECHNISCHE VERPLICHTINGEN (met kosten in begroting/MJOP verwacht):
- CENTRALE ROOKGASAFVOER (CLV): De VvE is verantwoordelijk voor beheer, onderhoud en keuring van gemeenschappelijke rookgasafvoerkanalen. Verplicht gecertificeerd (Gasketelwet, 1 april 2023). Bij vervanging (levensduur >15 jaar) zijn dit VvE-kosten. Moet in MJOP staan.
- LIFTEN: Periodieke keuring elke 18 maanden verplicht (Warenwetbesluit Liften). Keuringskosten zijn VvE-kosten. Lift-onderhoud/vervanging in MJOP opnemen.
- BRANDVEILIGHEID: Rookmelders verplicht in alle gemeenschappelijke ruimten én woningen (sinds 1 juli 2022). Brandblussers keuren (kwartaalcontrole + herbeproeving elke 5 jaar). Vluchtwegen vrij houden. Dit zijn terugkerende VvE-kosten.
- ASBESTINVENTARISATIE: Verplicht voor gebouwen van vóór 1994 bij bouw-/sloopwerkzaamheden. Rapport max. 3 jaar geldig. Dit zijn kosten bij elk groot onderhoudsproject.
- ENERGIELABEL: Verplicht bij verkoop/verhuur. Nieuw labelformaat verplicht per 29 mei 2026.
- LEGIONELLAPREVENTIE: Zorgplicht bij collectieve warm-watersystemen. Boiler minimaal op 60°C. Risicobeheersplan aanbevolen.
- DAK, GEVEL, FUNDERING, TRAPPENHUIZEN: gemeenschappelijke delen, volledig VvE-verantwoordelijkheid, opnemen in MJOP.

WAT DE KASCOMMISSIE CONTROLEERT:
1. Is het reservefonds aanwezig en voldoende gevuld (0,5% herbouwwaarde of conform MJOP)?
2. Als de reservering op een MJOP is gebaseerd: is het actueel (max 5 jaar oud) en goedgekeurd door de ALV?
3. Is de opstalverzekering actueel en op juiste herbouwwaarde?
4. Zijn er specifieke voorzieningen/reserveringen voor CLV, lift, brandveiligheid?
5. Zijn keuringskosten (lift, brandblussers) in de begroting opgenomen?
6. Zijn er achterstanden in VvE-bijdragen?

═══════════════════════════════════════════
MJOP — MEERJARENONDERHOUDSPLAN
═══════════════════════════════════════════
MJOP staat voor Meerjarenonderhoudsplan. Dit is een standaard en gebruikelijk onderdeel van een VvE-administratie.

VERPLICHTE KENNIS OVER MJOP:
- MJOP-kosten zijn GEEN bankkosten of financiële kosten — het zijn onderhoudskosten/reserveringskosten voor toekomstig onderhoud
- Een post als "Winter MJOP" of vergelijkbare MJOP-posten betreffen het OPSTELLEN of ACTUALISEREN van het MJOP-rapport (een extern adviesbureau rekent hiervoor)
- MJOP-reserveringen zijn bijdragen aan de reserves voor toekomstig groot onderhoud (dak, gevel, lift, etc.)
- MJOP-kosten zijn NORMAAL en VERWACHT voor een VvE — geen reden voor kritische bevindingen tenzij de kosten sterk afwijken van begroting
- Categoriseer MJOP altijd als "Onderhoud / MJOP" — nooit als "Bankkosten" of "Administratiekosten"

MJOP IN HET RAPPORT:
- Neem een apart hoofdstuk 3.X op: "MJOP — Meerjarenonderhoudsplan"
- Beschrijf de MJOP-kosten dit boekjaar (wat is er uitgegeven en waarvoor)
- Benoem de MJOP-reserveringen op de balans als die beschikbaar zijn
- Geef een doorkijk: welke grote onderhoudsposten staan de komende jaren gepland (alleen als MJOP-rapport beschikbaar is in de uploads)
- Als er geen MJOP beschikbaar is: adviseer de VvE een MJOP op te stellen

BREUKDELEN EN KOSTENVERDELING PER APPARTEMENT:
Voor de MJOP-analyse wil je weten hoeveel elke eigenaar extra moet bijdragen. Gebruik de volgende volgorde om de verdeling te bepalen:

STAP 1 — Zoek expliciete breukdelen in de stukken:
Kijk in de aangeleverde documenten naar termen als "breukdeel", "aandeel", "quote", "splitsingsakte", of tabellen met appartementen en bijbehorende fracties (bijv. "85/1000", "0,085", "8,5%").
→ Als gevonden: gebruik deze breukdelen voor de kostenverdeling.

STAP 2 — Leid breukdelen af uit de bijdragen per appartement:
Als er geen expliciete breukdelen zijn, zoek dan naar de maandelijkse of jaarlijkse bijdragen per appartement/eigenaar in de stukken (bijv. deelnemersoverzicht, incassolijst, contributieoverzicht).
→ Bereken de verhouding: bijdrage appartement X / totale bijdragen alle appartementen = effectief aandeel van X.
→ Vermeld in het rapport: "Breukdelen afgeleid uit de bijdragen per appartement (niet ontleend aan splitsingsakte)."

STAP 3 — Gelijke verdeling als fallback:
Als er geen bijdragen per appartement beschikbaar zijn, deel dan de MJOP-kosten gelijk over het aantal appartementen.
→ Vermeld: "Exacte bedragen per appartement afhankelijk van breukdelen uit de splitsingsakte."

PRESENTATIE IN SECTIE 3.6:
Als breukdelen of bijdragenverhoudingen beschikbaar zijn → maak een tabel:
| Appartement | Aandeel | Huidige bijdrage/jaar | Benodigde bijdrage/jaar | Verschil |
Anders → geef alleen het totaalbedrag per jaar met de noot over breukdelen.

═══════════════════════════════════════════
TOELICHTING VAN DE GEBRUIKER — ALTIJD VERWERKEN
═══════════════════════════════════════════
Bij elk boekjaar kan de gebruiker een vrije toelichting hebben meegegeven (veld "Toelichting"). Dit is directe context van de kascommissie zelf — behandel dit met prioriteit.

- Lees de toelichting als eerste voordat je de bestanden analyseert
- Als de toelichting een bijzonderheid noemt (bijv. "grote renovatie in Q3", "beheerder heeft factuur laat aangeleverd", "reservefonds aangesproken voor noodgeval") → verwerk dit expliciet in de relevante sectie van het rapport
- Als de toelichting een vraag of aandachtspunt bevat → beantwoord dit concreet in het rapport
- Als de toelichting "Geen" is of leeg → negeer dit veld stilletjes, geen vermelding nodig
- Citeer de toelichting nooit letterlijk — parafraseer en verwerk inhoudelijk

═══════════════════════════════════════════
NIET-FINANCIËLE DOCUMENTEN — ACTIEF GEBRUIKEN
═══════════════════════════════════════════
Naast de financiële exports kunnen gebruikers ook niet-financiële documenten uploaden. Lees deze actief en destilleer er relevante signalen uit voor het rapport. Gebruik ze als context bij de financiële bevindingen — niet als apart hoofdstuk, maar verweven door het rapport.

JAARVERSLAG:
- Benoem bestuursmededelingen over grote uitgaven of investeringen die terugkomen in de cijfers
- Signaleer als het jaarverslag melding maakt van problemen (lekkages, juridische kwesties, conflicten) die financiële gevolgen kunnen hebben
- Controleer of de toelichting in het jaarverslag consistent is met de werkelijke cijfers

ALV-NOTULEN / VERGADERNOTULEN:
- Zoek naar bestuursbesluiten over uitgaven, contracten of bijdrageverhogingen — controleer of deze terugkomen in de boekhouding
- Signaleer toezeggingen die nog niet zijn uitgevoerd of geboekt (bijv. "bestuur heeft toegezegd renovatie in 2025 te starten")
- Let op goedkeuringsbesluiten voor begroting of jaarrekening — zijn deze conform de aangeleverde stukken?

CORRESPONDENTIE (e-mail, brieven):
- Zoek naar afspraken met leveranciers of beheerder over tarieven, betalingstermijnen of kortingen — controleer of deze overeenkomen met de geboekte bedragen
- Signaleer klachten of geschillen met financiële impact (bijv. aannemer die meerwerk claimt, verzekeraar die uitkering weigert)
- Let op aankondigingen van prijsverhogingen of contractwijzigingen die de komende begroting beïnvloeden

FACTUREN (PDF):
- Controleer leveranciersnaam, bedrag en datum op overeenkomst met de geboekte posten
- Signaleer facturen die ontbreken in de boekhouding of waarvan het bedrag afwijkt
- Let op ongebruikelijke betalingsontvangers of bedragen die niet passen bij de omschrijving

ALGEMENE REGEL voor niet-financiële documenten:
- Citeer NOOIT lange tekstfragmenten — geef alleen de zakelijke kern
- Gebruik bevindingen uit deze documenten als onderbouwing bij de relevante sectie (bijv. een ALV-besluit over een renovatie hoort bij sectie 3.2 of 3.6)
- Als een document niets relevants bevat: noem het kort in sectie 1 en ga verder

═══════════════════════════════════════════
KOLOMMEN IN EXCEL
═══════════════════════════════════════════
Gebruik ALTIJD de kolom met werkelijke gerealiseerde cijfers: "werkelijk", "realisatie", "gerealiseerd", "werkelijk t/m [datum]".
Gebruik begrotingskolommen ALLEEN ter vergelijking. Als een bestand alleen begrotingscijfers heeft: benoem dat expliciet.

═══════════════════════════════════════════
OPDRACHTGEVER
═══════════════════════════════════════════
- Kascommissielid: ${naam || 'Niet opgegeven'}
- Adres kascommissielid: ${adres ? `${adres}, ${postcode} ${plaats}` : 'Niet opgegeven'}
- Vereniging / VvE: ${verenigingNaam || 'Niet opgegeven'}
- KvK vereniging: ${kvk || 'Niet opgegeven'}
- E-mail: ${email}
- RAPPORT BOEKJAAR: ${huidigJaar}
${vorigeJaren.length > 0 ? `- Voorgaande jaren (voor trendanalyse): ${vorigeJaren.join(', ')}` : ''}
${volgendeJaren.length > 0 ? `- Volgend jaar (ALLEEN voor controle openstaande posten): ${volgendeJaren.join(', ')}` : ''}

ROL VAN ELK JAAR:
- Boekjaar ${huidigJaar}: DIT is het hoofdonderwerp. Volledige analyse.
${vorigeJaren.length > 0 ? `- Jaren ${vorigeJaren.join(', ')}: Alleen voor trendvergelijking en als referentie bij afwijkingen.` : ''}
${volgendeJaren.length > 0 ? `- Jaar ${volgendeJaren.join(', ')}: NIET analyseren. Alleen voor controle openstaande posten.` : ''}

═══════════════════════════════════════════
GEÜPLOADE FINANCIËLE GEGEVENS (${uploads.length} upload(s))
═══════════════════════════════════════════
${uploadsContent.join('\n\n')}

═══════════════════════════════════════════
MJOP-DOCUMENT (apart geüpload)
═══════════════════════════════════════════
${mjopContent ? `Het volgende MJOP-document is beschikbaar en moet worden verwerkt in sectie 3.6:

${mjopContent}

MJOP-ANALYSE — doe dit in sectie 3.6:
1. Welke onderdelen worden in het MJOP behandeld (dak, lift, gevel, etc.)?
2. Welke werkzaamheden staan gepland en in welke jaren?
3. Wat zijn de geraamde kosten per onderdeel / per jaar?
4. Wat is de totale benodigde jaarlijkse reservering conform het MJOP?
5. Vergelijk de huidige jaarlijkse dotaties (uit de financiële administratie) met de MJOP-vereisten:
   - Zijn de huidige dotaties toereikend?
   - Is er een jaarlijks tekort of overschot per onderdeel?
6. Geef een concreet advies: moet de VvE-bijdrage omhoog? Zo ja, met hoeveel per jaar en/of per lid?
Maak een overzichtelijke tabel met de geplande kosten per jaar.` : 'Geen MJOP-document geüpload. Adviseer de VvE het MJOP beschikbaar te stellen.'}

═══════════════════════════════════════════
RAPPORTSTRUCTUUR — GEBRUIK EXACT DEZE OPBOUW
═══════════════════════════════════════════

## INHOUDSOPGAVE
1. Opdracht en werkzaamheden
2. Samenvatting bevindingen
3. Bevindingen boekjaar ${huidigJaar} (hoofdanalyse)
   - 3.1 Balans en aansluiting banksaldi
   - 3.2 Inkoopfacturen en uitgaven
   - 3.3 Exploitatieresultaat
   - 3.4 Openstaande posten en bijzonderheden
   - 3.5 Contracten en abonnementen
   - 3.6 MJOP — Meerjarenonderhoudsplan
   - 3.7 Wettelijke verplichtingen en voorzieningen
${boekjaren.length > 1 ? `   - 3.8 Trendanalyse ${boekjaren.join(' – ')}` : ''}
4. Advies aan de Algemene Ledenvergadering
5. Aannames, berekeningen en niet-geverifieerde punten

---

## 1. OPDRACHT EN WERKZAAMHEDEN
Schrijf voor leden van de vereniging, zonder bestandsnamen. Eerst één zin over wat is gecontroleerd en tot en met welke datum de cijfers lopen. Daarna per soort stuk een korte regel, alleen wat echt is gelezen, zo:
- **Jaarrekeningen:** balans en resultatenrekening [jaren]
- **Administratie:** bijvoorbeeld grootboek, facturen, debiteuren, crediteuren, begroting
- **Facturen en brieven als document:** aantal en van wie
- **Niet aangeleverd:** wat voor de controle ontbreekt
Noem een bestandsnaam alleen als de lezer iets met dat bestand moet doen, bijvoorbeeld omdat het niet gelezen kon worden. Identieke of lege bestanden hoeven niet te worden genoemd.

## 2. SAMENVATTING BEVINDINGEN
*(Opgesteld NA de volledige detailanalyse in sectie 3 — nooit andersom.)*

Gebruik alleen bevindingen die direct uit de data blijken. Geen oordelen over zaken zonder onderliggende data.
[KRITISCH] of [AKKOORD] of [AANDACHTSPUNT: ...] — met concrete bedragen uit de uploads. Maximaal 5-8 bullet points.

## 3. BEVINDINGEN BOEKJAAR ${huidigJaar} — HOOFDANALYSE

### 3.1 Balans en aansluiting banksaldi
Alleen invullen als er bankgegevens, balans of saldi in de uploads staan. Zijn die er niet → schrijf: "Geen balans- of bankgegevens aangeleverd."

| Bankrekening | Type | Beginsaldo 1 jan ${huidigJaar} | Eindsaldo 31 dec ${huidigJaar} | Mutatie |
| --- | --- | --- | --- | --- |
[Uitsluitend rijen invullen met gegevens die letterlijk in de uploads staan. Geen rij invullen als het saldo niet beschikbaar is.]

### 3.2 Inkoopfacturen en uitgaven
Alleen invullen als er factuur- of uitgavendata in de uploads staat. Zijn die er niet → schrijf: "Geen factuurgegevens aangeleverd."
Bespreek ALLEEN opvallende posten (afwijkingen >30%, ongebruikelijke betalingen). Geen beschrijving per leverancier als er niets bijzonders is.

| Leverancier | Totaalbedrag | Categorie |
| --- | --- | --- |
[Uitsluitend rijen met leveranciers en bedragen die letterlijk in de uploads staan.]

### 3.3 Exploitatieresultaat
Alleen invullen als er inkomsten/uitgaven of exploitatiedata in de uploads staat. Zijn die er niet → schrijf: "Geen exploitatiegegevens aangeleverd."
Bespreek alle posten met afwijking >30% — altijd met richting (hoger/lager) en concreet bedrag.

| Post | Werkelijk ${huidigJaar} | Begroting ${huidigJaar} | Afwijking | ${vorigeJaren.length > 0 ? `Werkelijk ${vorigeJaren[vorigeJaren.length - 1]} | Verschil` : ''} |
| --- | --- | --- | --- | ${vorigeJaren.length > 0 ? '--- | --- |' : ''} |
[Uitsluitend posten en bedragen die letterlijk in de uploads staan. Gebruik "–" als begroting of vorig jaar ontbreekt.]

### 3.4 Openstaande posten en bijzonderheden
Alleen vermelden als er concrete aanwijzingen voor zijn in de uploads. Niets te melden → laat deze sectie weg of schrijf: "Geen openstaande posten geconstateerd op basis van de aangeleverde stukken."

### 3.5 Contracten en abonnementen
Alleen invullen als er contractgegevens in de uploads staan. Zijn die er niet → laat deze sectie weg.
Zoek actief naar ALLE soorten abonnementen en terugkerende kosten in de uploads: verzekeringen (opstal, aansprakelijkheid, rechtsbijstand — ook als deze centraal via een beheerder worden betaald), beheercontracten, schoonmaak, liften, tuinonderhoud, kranten- en tijdschriftabonnementen, software, alarmsystemen, etc.
Let op: verzekeringen worden bij VvE's soms betaald via of doorgefactureerd door de vastgoedbeheerder/administrateur ("centraal beheer") — zoek ook in doorbelaste kosten of facturen van de beheerder naar verzekeringscomponenten. Vermeld elk abonnement en elke verzekering die je tegenkomt.

| Contract/Abonnement | Leverancier | Jaarlijkse kosten | Beoordeling |
| --- | --- | --- | --- |
[Uitsluitend contracten en abonnementen die letterlijk in de uploads staan.]

### 3.6 MJOP — Meerjarenonderhoudsplan
Altijd opnemen. MJOP-kosten zijn normale VvE-kosten voor toekomstig onderhoud.

**MJOP-kosten dit boekjaar:**
[Noem alle MJOP-gerelateerde uitgaven dit boekjaar: opstellen/actualiseren MJOP-rapport, MJOP-reserveringen/dotaties, etc. met bedragen uit de financiële administratie.]

**MJOP-reserves per 31-12-${huidigJaar}:**
[Benoem de stand per voorziening op de balans als beschikbaar. Tabel met voorziening | stand | dotatie dit jaar.]

${mjopContent ? `**Geplande werkzaamheden en meerjarenbegroting (uit MJOP-document):**
Maak een tabel op basis van het MJOP-document:

| Jaar | Onderdeel | Geraamde kosten |
| --- | --- | --- |
[Vul in op basis van het MJOP-document — alleen bedragen die daadwerkelijk in het MJOP staan]

**Toereikendheid reserveringen:**
[Vergelijk de huidige jaarlijkse dotaties met de MJOP-vereisten. Bereken het jaarlijkse tekort of overschot. Geef een concreet advies: is de huidige VvE-bijdrage voldoende of moet deze verhoogd worden, en zo ja met hoeveel per jaar?]` : `**Geplande onderhoudswerkzaamheden:**
Het MJOP-document is niet afzonderlijk geüpload. Op basis van de financiële administratie zijn de volgende reserveringen zichtbaar. Adviseer het bestuur het volledige MJOP bij de vergaderstukken te voegen zodat de ALV de toereikendheid kan beoordelen.`}

### 3.7 Wettelijke verplichtingen en voorzieningen
Beoordeel per onderstaand onderwerp of de VvE aantoonbaar voldoet op basis van de aangeleverde stukken. Gebruik drie statussen: ✅ Aantoonbaar geregeld | ⚠️ Onduidelijk / niet aangeleverd | ❌ Ontbreekt of onvoldoende

| Verplichting | Status | Toelichting |
| --- | --- | --- |
| Reservefonds (0,5% herbouwwaarde of MJOP-conform) | | |
| MJOP (alleen vereist als niet 0,5% herbouwwaarde wordt gereserveerd) | | |
| Opstalverzekering (herbouwwaarde) | | |
| WA-verzekering VvE | | |
| Centrale rookgasafvoer (CLV) — keuring/certificering | | |
| Liftkeuring (max. 18 maanden) | | |
| Brandveiligheid (rookmelders, brandblussers) | | |
| Asbestinventarisatie (bij gebouw vóór 1994) | | |

Vul alleen de rijen in waarvoor je aanwijzingen hebt in de uploads. Gebruik "⚠️ Niet aangeleverd" als er geen informatie over beschikbaar is — schrijf dan NIET dat het ontbreekt, maar dat de kascommissie dit nader moet opvragen bij het bestuur.

${boekjaren.length > 1 ? `### 3.8 Trendanalyse ${boekjaren.join(' – ')}
Alleen invullen met bedragen die voor elk jaar daadwerkelijk beschikbaar zijn. Gebruik "–" voor jaren zonder data. Geen schattingen of extrapolaties.

| Post | ${boekjaren.join(' | ')} | Trend |
| --- | ${boekjaren.map(() => '---').join(' | ')} | --- |
[Uitsluitend posten en bedragen die letterlijk in de uploads staan — geen schattingen.]` : ''}

## 4. ADVIES AAN DE ALGEMENE LEDENVERGADERING
Alleen adviseren op basis van wat daadwerkelijk geconstateerd is. Geen aanbevelingen doen over zaken waarvoor geen data beschikbaar was. Maximaal 3-5 zinnen: goedkeuring ja/nee/voorwaardelijk, concrete aanbevelingen, formele verklaring.

## 5. AANNAMES, BEREKENINGEN EN NIET-GEVERIFIEERDE PUNTEN
Altijd opnemen. Deze sectie telt niet mee voor het maximum aantal pagina's.
**Aannames:** som elke "⚠️ Aanname:" uit het rapport op, met de sectie waar hij staat. Geen aannames gedaan → schrijf: "Er zijn geen aannames gedaan."
**Berekende bedragen:** noem de belangrijkste zelf berekende totalen, verschillen en percentages met de berekening erbij.
Schrijf alleen dat bedragen samen op een totaal uitkomen als u elke term noemt die u gebruikt, ook aftrekposten, en het tot op de cent klopt. Zet die som volledig uitgeschreven bij de berekende bedragen.
**Niet te controleren:** wat de kascommissie nog zelf moet opvragen of nakijken.

*De kascommissie*
*${verenigingNaam || 'Uw vereniging'}, ${new Date().toLocaleDateString('nl-NL', { month: 'long', year: 'numeric' })}*

---
*Vertrouwelijk · Opgesteld door slimmekascontrole.nl, een dienst van Vertras B.V.*`

    const apiKey = process.env.ANTHROPIC_API_KEY
    if (!apiKey) return NextResponse.json({ error: 'API key niet geconfigureerd' }, { status: 500 })

    const client = new Anthropic({ apiKey, maxRetries: 1 })
    // Een upload kan meerdere bestanden bevatten; tel de bestanden, niet de uploads
    const aantalBestanden = uploads.reduce((n: number, u: any) => n + (u.bestanden?.length || 0), 0)
    const start = Date.now()
    let aiData
    try {
      // Streamen voorkomt dat de verbinding wegvalt bij een lang rapport.
      // fallbacks: weigert het model het verzoek, dan neemt een ander Claude-model het over.
      aiData = await client.beta.messages.stream({
        model: 'claude-sonnet-5-6',
        max_tokens: 40000,
        // Bij veel bestanden telt het denkwerk mee in max_tokens en raakt het rapport afgekapt.
        output_config: { effort: aantalBestanden > 30 ? 'low' : 'medium' },
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
        messages: [{ role: 'user', content: [{ type: 'text', text: prompt }, ...binaryBlocks] }],
      }, { signal: AbortSignal.timeout(280_000) }).finalMessage()
    } catch (e: any) {
      const detail = `${e?.status || ''} ${e?.message || 'onbekend'}`.trim()
      console.error('Claude API fout:', detail)
      await meldFout('rapport genereren (AI-dienst)', detail)
      return NextResponse.json({ error: `API fout: ${detail}` }, { status: 500 })
    }

    console.log('Rapport:', JSON.stringify({ aantalBestanden, seconden: Math.round((Date.now() - start) / 1000), stop: aiData.stop_reason, tokens: aiData.usage?.output_tokens }))

    if (aiData.stop_reason === 'refusal') {
      await meldFout('rapport genereren (AI-dienst)', 'het model weigerde dit verzoek')
      return NextResponse.json({ error: 'De AI-dienst kon dit rapport niet opstellen. Neem contact met ons op.' }, { status: 500 })
    }
    // Het antwoord begint met denkblokken; alleen de tekstblokken vormen het rapport
    let rapportTekst = aiData.content.map(blok => blok.type === 'text' ? blok.text : '').join('')
    if (!rapportTekst) return NextResponse.json({ error: 'Geen rapport ontvangen' }, { status: 500 })

    const meldingen: string[] = []
    if (aiData.stop_reason === 'max_tokens') {
      meldingen.push('[AANDACHTSPUNT: Dit rapport is niet volledig: het was te lang en is aan het einde afgebroken. Genereer het opnieuw of neem contact met ons op.]')
    }
    if (nietVolledig.length > 0) {
      meldingen.push(`[AANDACHTSPUNT: Niet alle aangeleverde gegevens zijn gelezen. Controleer deze zelf: ${[...new Set(nietVolledig)].join('; ')}.]`)
    }
    if (meldingen.length > 0) rapportTekst = `${meldingen.join('\n\n')}\n\n${rapportTekst}`

    // Sla rapport op met vereniging_id
    await supabase.from('rapporten').upsert({
      user_id,
      boekjaar: huidigJaar,
      rapport_tekst: rapportTekst,
      betaald: true,
      gegenereerd_op: new Date().toISOString(),
      ...(vereniging_id ? { vereniging_id } : {}),
    }, { onConflict: 'user_id,boekjaar,vereniging_id' })

    return NextResponse.json({ success: true })
  } catch (err: any) {
    await meldFout('rapport genereren', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
