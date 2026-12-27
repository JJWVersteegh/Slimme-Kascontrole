'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { RapportRenderer } from '@/components/RapportRenderer'
import Navbar from '@/components/Navbar'
import { standaardControlejaar } from '@/lib/boekjaar'
import { User } from '@supabase/supabase-js'
import { zoekAdresViaPostcode } from '@/lib/pdok'
import { ADMIN_EMAIL } from '@/lib/constants'

interface Upload {
  id: string
  user_id?: string
  boekjaar: string
  status: string
  upload_datum: string
  toelichting: string
  bestanden: string[]
  mjop_bestanden?: string[]
  vereniging_id?: string
}

interface Klant {
  id: string
  email: string
  naam?: string
  telefoon?: string
  adres?: string
  postcode?: string
  plaats?: string
}

interface Vereniging {
  id: string
  user_id: string
  naam: string
  kvk?: string
  adres?: string
  postcode?: string
  plaats?: string
}

interface Rapport {
  user_id?: string
  boekjaar: string
  betaald: boolean
  rapport_tekst?: string
  gegenereerd_op?: string
  vereniging_id?: string
}

export default function MijnOmgeving() {
  const [user, setUser] = useState<User | null>(null)
  const [klant, setKlant] = useState<Klant | null>(null)
  const [verenigingen, setVerenigingen] = useState<Vereniging[]>([])
  const [geselecteerdeVereniging, setGeselecteerdeVereniging] = useState<Vereniging | null>(null)
  const [uploads, setUploads] = useState<Upload[]>([])
  const [rapporten, setRapporten] = useState<Rapport[]>([])
  const [alleRapporten, setAlleRapporten] = useState<Rapport[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [betaalLoading, setBetaalLoading] = useState(false)
  const [kortingscode, setKortingscode] = useState('')
  const [kortingscodeError, setKortingscodeError] = useState('')
  const [factuurNaam, setFactuurNaam] = useState('')
  const [factuurPostcode, setFactuurPostcode] = useState('')
  const [factuurHuisnummer, setFactuurHuisnummer] = useState('')
  const [factuurError, setFactuurError] = useState('')
  const [rapportLoading, setRapportLoading] = useState(false)
  const [deleteLoading, setDeleteLoading] = useState<string | null>(null)
  const [files, setFiles] = useState<FileList | null>(null)
  const standaardBoekjaar = standaardControlejaar()
  const [boekjaar, setBoekjaar] = useState(standaardBoekjaar)
  const [toelichting, setToelichting] = useState('')
  const [uploadSuccess, setUploadSuccess] = useState(false)
  const [uploadWaarschuwingen, setUploadWaarschuwingen] = useState<{ bestand: string; melding: string }[]>([])
  const [error, setError] = useState('')
  const [uploadError, setUploadError] = useState('')
  const [mjopFiles, setMjopFiles] = useState<FileList | null>(null)
  const [mjopUploading, setMjopUploading] = useState(false)
  const [mjopUploadSuccess, setMjopUploadSuccess] = useState(false)
  const [mjopUploadError, setMjopUploadError] = useState('')
  const [rapportError, setRapportError] = useState('')
  const [toonRapport, setToonRapport] = useState(false)
  const [bevestigDelete, setBevestigDelete] = useState<string | null>(null)
  const [bevestigDeleteRapport, setBevestigDeleteRapport] = useState<{ boekjaar: string, vereniging_id: string | null } | null>(null)
  const [deleteRapportLoading, setDeleteRapportLoading] = useState(false)

  // Profiel bewerken (persoonlijk)
  const [toonProfiel, setToonProfiel] = useState(false)
  const [profielForm, setProfielForm] = useState({ naam: '', telefoon: '', adres: '', postcode: '', plaats: '' })
  const [profielSaving, setProfielSaving] = useState(false)
  const [profielSuccess, setProfielSuccess] = useState(false)
  const [profielAdresLaden, setProfielAdresLaden] = useState(false)
  const [profielHuisnummer, setProfielHuisnummer] = useState('')

  // Vereniging bewerken/toevoegen
  const [toonVerenigingForm, setToonVerenigingForm] = useState(false)
  const [bewerkVereniging, setBewerkVereniging] = useState<Vereniging | null>(null)
  const [verenigingForm, setVerenigingForm] = useState({ naam: '', kvk: '', adres: '', postcode: '', plaats: '' })
  const [verenigingHuisnummer, setVerenigingHuisnummer] = useState('')
  const [verenigingSaving, setVerenigingSaving] = useState(false)
  const [adresLaden, setAdresLaden] = useState(false)

  const router = useRouter()
  const currentYear = new Date().getFullYear()

  function haalHuisnummerUitAdres(adres?: string) {
    const match = (adres || '').match(/\b(\d+[A-Za-z0-9\-]*)\b\s*$/)
    return match ? match[1] : ''
  }
  const [rapportBoekjaar, setRapportBoekjaar] = useState(standaardBoekjaar)
  const rapportJaren = [currentYear - 2, currentYear - 1, currentYear]  // 2024, 2025, 2026
  const uploadJaren = [currentYear - 3, currentYear - 2, currentYear - 1, currentYear]  // 2023, 2024, 2025, 2026
  const jaren = rapportJaren  // alias voor bestaande code


  useEffect(() => {
    if (toonRapport) window.scrollTo(0, 0)
  }, [toonRapport])

  const [pdfBezig, setPdfBezig] = useState(false)

  async function downloadPdf() {
    if (!rapportTekstVoorWeergave || pdfBezig) return
    setPdfBezig(true)
    try {
      const moment = huidigRapport?.gegenereerd_op ? new Date(huidigRapport.gegenereerd_op) : null
      const { downloadRapportPdf } = await import('@/lib/rapportPdf')
      await downloadRapportPdf(rapportTekstVoorWeergave, {
        vereniging: geselecteerdeVereniging?.naam || '',
        boekjaar: rapportBoekjaar,
        gegenereerd: moment ? `Gegenereerd op ${moment.toLocaleDateString('nl-NL')} om ${moment.toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' })}` : undefined,
      })
    } catch (e) {
      console.error(e)
      alert('PDF maken mislukt')
    } finally {
      setPdfBezig(false)
    }
  }

  async function downloadWord() {
    const { data: { session } } = await supabase.auth.getSession()
    const params = new URLSearchParams({ boekjaar: rapportBoekjaar })
    if (geselecteerdeVereniging?.id) params.set('vereniging_id', geselecteerdeVereniging.id)
    const res = await fetch(`/api/download-rapport-word?${params}`, {
      headers: { Authorization: `Bearer ${session?.access_token || ''}` }
    })
    if (!res.ok) { alert('Downloaden mislukt'); return }
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `Kascontrolerapport-${rapportBoekjaar}.docx`
    a.click()
    URL.revokeObjectURL(url)
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get('betaald') === 'true' && !loading) {
      setTimeout(() => {
        document.getElementById('stap4')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 300)
    }
  }, [loading])

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) { router.push('/registreer'); return }
      if (session.user.email === ADMIN_EMAIL) { router.push('/admin'); return }
      setUser(session.user)
      loadData(session.user.id, session.user.email!)
    })
  }, [])

  async function loadData(userId: string, email: string) {
    // Klant ophalen
    let { data: klantData } = await supabase.from('klanten').select('*').eq('user_id', userId).single()
    if (!klantData) {
      const { data: newKlant, error: insertError } = await supabase.from('klanten').insert({ user_id: userId, email, rapport_beschikbaar: false }).select().single()
      if (insertError) { setError('Fout bij laden account'); setLoading(false); return }
      klantData = newKlant
    }
    setKlant(klantData)
    setProfielForm({ naam: klantData?.naam || '', telefoon: klantData?.telefoon || '', adres: klantData?.adres || '', postcode: klantData?.postcode || '', plaats: klantData?.plaats || '' })

    // Verenigingen ophalen
    const { data: verenigingenData } = await supabase.from('verenigingen').select('*').eq('user_id', userId).order('naam')
    const vList = verenigingenData || []
    setVerenigingen(vList)

    if (vList.length > 0) {
      // Laad alle rapporten over alle VvE's om de meest urgente te selecteren
      const { data: alleRapportenData } = await supabase.from('rapporten').select('*').eq('user_id', userId)
      setAlleRapporten(alleRapportenData || [])

      // Selecteer de VvE die het meest aandacht nodig heeft:
      // Prioriteit: betaald maar geen rapport > geen klaar rapport > klaar
      const huidigBoekjaar = standaardControlejaar()
      let priorityVve = vList[0]
      let bestPriority = 99

      for (const v of vList) {
        const vRaps = (alleRapportenData || []).filter(r => r.vereniging_id === v.id)
        const heeftGenereren = vRaps.some(r => r.betaald && !r.rapport_tekst)
        const heeftKlaar = vRaps.some(r => r.betaald && r.rapport_tekst && r.boekjaar === huidigBoekjaar)

        let priority: number
        if (heeftGenereren) priority = 1       // betaald maar rapport nog niet gegenereerd
        else if (!heeftKlaar) priority = 2     // nieuw of nog niet klaar
        else priority = 3                      // volledig klaar

        if (priority < bestPriority) {
          bestPriority = priority
          priorityVve = v
        }
      }

      setGeselecteerdeVereniging(priorityVve)
      await loadUploadsEnRapporten(userId, priorityVve.id)
    }

    setLoading(false)
  }

  async function loadUploadsEnRapporten(userId: string, verenigingId: string) {
    const { data: uploadsData } = await supabase.from('uploads').select('*').eq('user_id', userId).eq('vereniging_id', verenigingId).order('boekjaar', { ascending: false })
    const { data: rapportenData } = await supabase.from('rapporten').select('*').eq('user_id', userId).eq('vereniging_id', verenigingId).order('boekjaar', { ascending: false })

    setUploads(uploadsData || [])
    const rapportenLijst = rapportenData || []
    setRapporten(rapportenLijst)

    // Werk alleRapporten bij zodat de dropdown-labels actueel blijven
    setAlleRapporten(prev => {
      const zonder = prev.filter(r => r.vereniging_id !== verenigingId)
      return [...zonder, ...rapportenLijst]
    })

    const betaaldeZonderRapport = rapportenLijst.filter(r => r.betaald && !r.rapport_tekst).sort((a, b) => b.boekjaar.localeCompare(a.boekjaar))
    const betaaldeMetRapport = rapportenLijst.filter(r => r.betaald && r.rapport_tekst).sort((a, b) => b.boekjaar.localeCompare(a.boekjaar))
    if (betaaldeZonderRapport.length > 0) { setRapportBoekjaar(betaaldeZonderRapport[0].boekjaar); setBoekjaar(betaaldeZonderRapport[0].boekjaar) }
    else if (betaaldeMetRapport.length > 0) { setRapportBoekjaar(betaaldeMetRapport[0].boekjaar); setBoekjaar(betaaldeMetRapport[0].boekjaar) }
  }

  async function handleWisselVereniging(v: Vereniging) {
    setGeselecteerdeVereniging(v)
    setUploads([])
    setRapporten([])
    setRapportBoekjaar(standaardBoekjaar)
    setBoekjaar(standaardBoekjaar)
    await loadUploadsEnRapporten(user.id, v.id)
  }

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault()
    if (!files || files.length === 0) { setUploadError('Selecteer minimaal één bestand'); return }
    if (!geselecteerdeVereniging) { setUploadError('Selecteer eerst een vereniging'); return }
    setUploading(true); setUploadError('')

    const fileArray = Array.from(files)
    const { data: { session } } = await supabase.auth.getSession()
    let alleWaarschuwingen: { bestand: string; melding: string }[] = []

    try {
      // Upload bestanden één voor één om Vercel's 4.5MB body-limiet te omzeilen
      for (let i = 0; i < fileArray.length; i++) {
        const formData = new FormData()
        formData.append('boekjaar', boekjaar)
        formData.append('toelichting', toelichting)
        formData.append('vereniging_id', geselecteerdeVereniging.id)
        formData.append('files', fileArray[i])
        formData.append('batch_index', i.toString())

        const res = await fetch('/api/upload-direct', {
          method: 'POST',
          headers: { Authorization: `Bearer ${session?.access_token || ''}` },
          body: formData
        })
        const data = await res.json()
        if (!data.success) {
          setUploadError(data.error || 'Er ging iets mis')
          await loadUploadsEnRapporten(user.id, geselecteerdeVereniging.id)
          setUploading(false)
          return
        }
        alleWaarschuwingen = [...alleWaarschuwingen, ...(data.waarschuwingen || [])]
      }

      setUploadSuccess(true)
      setUploadWaarschuwingen(alleWaarschuwingen)
      setFiles(null)
      setToelichting('')
      const fileInput = document.getElementById('fileInput') as HTMLInputElement
      if (fileInput) fileInput.value = ''
      await loadUploadsEnRapporten(user.id, geselecteerdeVereniging.id)
      if (!alleWaarschuwingen.length) setTimeout(() => setUploadSuccess(false), 4000)
    } catch { setUploadError('Er ging iets mis') }
    setUploading(false)
  }

  async function handleMjopUpload(e: React.FormEvent) {
    e.preventDefault()
    if (!mjopFiles || mjopFiles.length === 0) { setMjopUploadError('Selecteer een MJOP-bestand'); return }
    if (!geselecteerdeVereniging) return
    setMjopUploading(true); setMjopUploadError(''); setMjopUploadSuccess(false)
    const { data: { session } } = await supabase.auth.getSession()
    try {
      const formData = new FormData()
      formData.append('boekjaar', rapportBoekjaar)
      formData.append('vereniging_id', geselecteerdeVereniging.id)
      formData.append('files', mjopFiles[0])
      formData.append('is_mjop', 'true')
      const res = await fetch('/api/upload-direct', {
        method: 'POST',
        headers: { Authorization: `Bearer ${session?.access_token || ''}` },
        body: formData
      })
      const data = await res.json()
      if (data.success) {
        setMjopUploadSuccess(true)
        setMjopFiles(null)
        const inp = document.getElementById('mjopFileInput') as HTMLInputElement
        if (inp) inp.value = ''
        await loadUploadsEnRapporten(user.id, geselecteerdeVereniging.id)
      } else { setMjopUploadError(data.error || 'Er ging iets mis') }
    } catch { setMjopUploadError('Er ging iets mis') }
    setMjopUploading(false)
  }

  // Naam en adres worden pas bij het betalen gevraagd, omdat ze op de factuur komen.
  async function bewaarFactuurgegevens() {
    if (!geselecteerdeVereniging) return false
    const v = geselecteerdeVereniging
    const naamOntbreekt = !klant?.naam?.trim()
    const adresOntbreekt = !(v.adres && v.postcode && v.plaats)
    if (naamOntbreekt && !factuurNaam.trim()) { setFactuurError('Vul uw naam in.'); return false }

    let adresData: { adres: string; plaats: string; postcode: string } | null = null
    if (adresOntbreekt) {
      const pc = factuurPostcode.replace(/\s/g, '').toUpperCase()
      if (pc.length < 6 || !factuurHuisnummer.trim()) { setFactuurError('Vul de postcode en het huisnummer van de vereniging in.'); return false }
      const gevonden = await zoekAdresViaPostcode(pc, factuurHuisnummer.trim())
      if (!gevonden) { setFactuurError('Adres niet gevonden. Controleer de invoer, of vul het adres in via de knop Bewerken bovenaan.'); return false }
      adresData = { adres: gevonden.adres, plaats: gevonden.plaats, postcode: pc }
    }

    if (naamOntbreekt) {
      const { error } = await supabase.from('klanten').update({ naam: factuurNaam.trim() }).eq('user_id', user.id)
      if (error) { setFactuurError(`Opslaan mislukt: ${error.message}`); return false }
      setKlant((k: any) => ({ ...k, naam: factuurNaam.trim() }))
      setProfielForm(p => ({ ...p, naam: factuurNaam.trim() }))
    }
    if (adresData) {
      const { data, error } = await supabase.from('verenigingen').update(adresData).eq('id', v.id).select().single()
      if (error || !data) { setFactuurError(`Opslaan mislukt: ${error?.message || 'onbekende fout'}`); return false }
      setVerenigingen(prev => prev.map(x => x.id === data.id ? data : x))
      setGeselecteerdeVereniging(data)
    }
    return true
  }

  async function handleBetaal() {
    if (!geselecteerdeVereniging) return
    setFactuurError('')
    setBetaalLoading(true)
    if (!(await bewaarFactuurgegevens())) { setBetaalLoading(false); return }
    setKortingscodeError('')
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${session?.access_token}` },
        body: JSON.stringify({ email: user.email, user_id: user.id, boekjaar: rapportBoekjaar, vereniging_id: geselecteerdeVereniging.id, kortingscode: kortingscode.trim().toUpperCase() || undefined }),
      })
      const data = await res.json()
      if (data.url) window.location.href = data.url
      else if (data.kortingscodeError) setKortingscodeError(data.kortingscodeError)
      else setError(data.error || 'Betalen mislukt')
    } catch { setError('Betalen mislukt') }
    setBetaalLoading(false)
  }

  async function handleGenereerRapport() {
    if (!geselecteerdeVereniging) return
    setRapportLoading(true)
    setRapportError('')
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const token = session?.access_token || ''
      const res = await fetch('/api/genereer-rapport-totaal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ rapport_boekjaar: rapportBoekjaar, vereniging_id: geselecteerdeVereniging.id }),
      })
      const data = await res.json()
      if (data.success) {
        await loadUploadsEnRapporten(user.id, geselecteerdeVereniging.id)
        setToonRapport(true); window.scrollTo(0, 0)
      } else {
        const msg = data.error || ''
        if (msg.includes('429') || msg.includes('rate limit')) {
          setRapportError('Te veel verzoeken tegelijk. Wacht 1-2 minuten en probeer opnieuw.')
        } else if (msg.includes('503') || msg.includes('529') || msg.includes('overload')) {
          setRapportError('De AI-dienst is momenteel druk bezet. Probeer het over een minuut opnieuw.')
        } else {
          setRapportError(`Rapport genereren mislukt: ${msg || 'onbekende fout'}`)
        }
      }
    } catch { setRapportError('Er ging iets mis. Controleer uw internetverbinding en probeer opnieuw.') }
    setRapportLoading(false)
  }

  async function handleDelete(uploadId: string) {
    setDeleteLoading(uploadId)
    try {
      const upload = uploads.find(u => u.id === uploadId)
      if (upload?.bestanden?.length) await supabase.storage.from('kascontrole-bestanden').remove(upload.bestanden)
      if (upload?.mjop_bestanden?.length) await supabase.storage.from('kascontrole-bestanden').remove(upload.mjop_bestanden)
      const { error: delError } = await supabase.from('uploads').delete().eq('id', uploadId)
      if (delError) throw delError
      setUploads(prev => prev.filter(u => u.id !== uploadId))
      setBevestigDelete(null)
    } catch { setError('Verwijderen mislukt') }
    setDeleteLoading(null)
  }

  async function handleDeleteRapport(info: { boekjaar: string, vereniging_id: string | null }) {
    const { boekjaar, vereniging_id } = info
    setDeleteRapportLoading(true)

    try {
      let rapportQuery = supabase
        .from('rapporten')
        .delete()
        .eq('user_id', user?.id)
        .eq('boekjaar', boekjaar)

      if (vereniging_id) rapportQuery = rapportQuery.eq('vereniging_id', vereniging_id)

      const { error: rapportError } = await rapportQuery

      if (rapportError) {
        console.error('Delete rapport error:', rapportError)
        setDeleteRapportLoading(false)
        alert(`Verwijderen mislukt: ${rapportError.message} (code: ${rapportError.code})`)
        return
      }

      // Haal uploads op om storage bestanden te verwijderen
      let uploadsSelectQuery = supabase
        .from('uploads')
        .select('bestanden')
        .eq('user_id', user?.id)
        .eq('boekjaar', boekjaar)

      if (vereniging_id) uploadsSelectQuery = uploadsSelectQuery.eq('vereniging_id', vereniging_id)

      const { data: teVerwijderenUploads } = await uploadsSelectQuery
      if (teVerwijderenUploads?.length) {
        const alleBestanden = teVerwijderenUploads.flatMap(u => u.bestanden || [])
        if (alleBestanden.length) {
          await supabase.storage.from('kascontrole-bestanden').remove(alleBestanden)
        }
      }

      // Verwijder upload DB-rijen
      let uploadsQuery = supabase
        .from('uploads')
        .delete()
        .eq('user_id', user?.id)
        .eq('boekjaar', boekjaar)

      if (vereniging_id) uploadsQuery = uploadsQuery.eq('vereniging_id', vereniging_id)

      await uploadsQuery

      setRapporten(prev => prev.filter(r => !(r.user_id === user?.id && r.boekjaar === boekjaar)))
      setUploads(prev => prev.filter(u => !(u.user_id === user?.id && u.boekjaar === boekjaar)))
      setBevestigDeleteRapport(null)
      if (user?.id && user?.email) await loadData(user.id, user.email)
    } catch (err) {
      console.error(err)
      alert('Verwijderen mislukt')
    } finally {
      setDeleteRapportLoading(false)
    }
  }

async function zoekAdres(pc: string, hn: string) {
    if (pc.replace(' ', '').length < 6 || !hn) return
    setVerenigingHuisnummer(hn)
    setAdresLaden(true)
    setVerenigingForm(p => ({ ...p, adres: '', plaats: '' }))
    const result = await zoekAdresViaPostcode(pc, hn)
    if (result) {
      setVerenigingForm(p => ({ ...p, adres: result.adres, plaats: result.plaats }))
    } else {
      setVerenigingForm(p => ({ ...p, adres: 'niet gevonden', plaats: '' }))
    }
    setAdresLaden(false)
  }

  async function zoekAdresProfiel(pc: string, hn: string) {
    if (pc.replace(' ', '').length < 6 || !hn) return
    setProfielHuisnummer(hn)
    setProfielAdresLaden(true)
    setProfielForm(p => ({ ...p, adres: '', plaats: '' }))
    const result = await zoekAdresViaPostcode(pc, hn)
    if (result) {
      setProfielForm(p => ({ ...p, postcode: pc, adres: result.adres, plaats: result.plaats }))
    } else {
      setProfielForm(p => ({ ...p, adres: 'niet gevonden', plaats: '' }))
    }
    setProfielAdresLaden(false)
  }

  async function handleProfielSave(e: React.FormEvent) {
    e.preventDefault()
    setProfielSaving(true)

    try {
      let updateData = {
        naam: profielForm.naam,
        telefoon: profielForm.telefoon,
        adres: profielForm.adres === 'niet gevonden' ? '' : profielForm.adres,
        postcode: profielForm.postcode,
        plaats: profielForm.plaats,
      }

      // Als de gebruiker direct na postcode/huisnummer op Opslaan klikt,
      // kan de onBlur-adrescheck nog bezig zijn. Daarom checken we hier nogmaals.
      if (profielForm.postcode && profielHuisnummer) {
        const pdok = await zoekAdresViaPostcode(profielForm.postcode, profielHuisnummer)
        if (pdok) {
          updateData = {
            ...updateData,
            postcode: profielForm.postcode,
            adres: pdok.adres,
            plaats: pdok.plaats,
          }
        }
      }

      const { data, error } = await supabase
        .from('klanten')
        .update(updateData)
        .eq('user_id', user.id)
        .select()
        .single()

      if (error) {
        setError('Opslaan mislukt: ' + error.message)
        setProfielSaving(false)
        return
      }

      const opgeslagenKlant = data || { ...klant, ...updateData }

      setKlant(opgeslagenKlant)
      setProfielForm({
        naam: opgeslagenKlant?.naam || '',
        telefoon: opgeslagenKlant?.telefoon || '',
        adres: opgeslagenKlant?.adres || '',
        postcode: opgeslagenKlant?.postcode || '',
        plaats: opgeslagenKlant?.plaats || '',
      })
      setProfielHuisnummer('')
      setProfielSuccess(true)
      setTimeout(() => { setProfielSuccess(false); setToonProfiel(false) }, 1500)
    } catch {
      setError('Opslaan mislukt')
    }

    setProfielSaving(false)
  }

  function openVerenigingForm(v?: Vereniging) {
    if (v) {
      setBewerkVereniging(v)
      setVerenigingForm({ naam: v.naam, kvk: v.kvk || '', adres: v.adres || '', postcode: v.postcode || '', plaats: v.plaats || '' })
      setVerenigingHuisnummer(haalHuisnummerUitAdres(v.adres))
    } else {
      setBewerkVereniging(null)
      setVerenigingForm({ naam: '', kvk: '', adres: '', postcode: '', plaats: '' })
      setVerenigingHuisnummer('')
    }
    setToonVerenigingForm(true)
  }

  async function handleVerenigingSave(e: React.FormEvent) {
    e.preventDefault()
    if (!verenigingForm.naam) return
    setVerenigingSaving(true)
    try {
      let saveData = { ...verenigingForm, adres: verenigingForm.adres === 'niet gevonden' ? '' : verenigingForm.adres }

      // Ook bij direct opslaan na postcode/huisnummer nogmaals ophalen,
      // zodat het echte adresveld inclusief huisnummer wordt opgeslagen.
      if (verenigingForm.postcode && verenigingHuisnummer) {
        const pdok = await zoekAdresViaPostcode(verenigingForm.postcode, verenigingHuisnummer)
        if (pdok) {
          saveData = {
            ...saveData,
            postcode: verenigingForm.postcode,
            adres: pdok.adres,
            plaats: pdok.plaats,
          }
          setVerenigingForm(saveData)
        }
      }

      if (bewerkVereniging) {
        const { data } = await supabase.from('verenigingen').update(saveData).eq('id', bewerkVereniging.id).select().single()
        if (data) {
          setVerenigingen(prev => prev.map(v => v.id === data.id ? data : v))
          if (geselecteerdeVereniging?.id === data.id) setGeselecteerdeVereniging(data)
        }
      } else {
        if (verenigingen.length >= 10) { setError('Maximum van 10 verenigingen bereikt'); setVerenigingSaving(false); return }
        const { data } = await supabase.from('verenigingen').insert({ ...saveData, user_id: user.id }).select().single()
        if (data) {
          setVerenigingen(prev => [...prev, data])
          setGeselecteerdeVereniging(data)
          await loadUploadsEnRapporten(user.id, data.id)
        }
      }
      setToonVerenigingForm(false)
    } catch { setError('Opslaan mislukt') }
    setVerenigingSaving(false)
  }

  async function handleDeleteVereniging(v: Vereniging) {
    if (!user) return
    if (!window.confirm(`Vereniging ${v.naam} verwijderen?`)) return
    setError('')

    try {
      const { error: uploadsError } = await supabase
        .from('uploads')
        .update({ vereniging_id: null })
        .eq('user_id', user.id)
        .eq('vereniging_id', v.id)

      if (uploadsError) {
        setError(`Vereniging verwijderen mislukt: uploads konden niet worden losgekoppeld. ${uploadsError.message}`)
        return
      }

      const { error: rapportenError } = await supabase
        .from('rapporten')
        .update({ vereniging_id: null })
        .eq('user_id', user.id)
        .eq('vereniging_id', v.id)

      if (rapportenError) {
        setError(`Vereniging verwijderen mislukt: rapporten konden niet worden losgekoppeld. ${rapportenError.message}`)
        return
      }

      const { data: verwijderd, error: deleteError } = await supabase
        .from('verenigingen')
        .delete()
        .eq('id', v.id)
        .eq('user_id', user.id)
        .select('id')

      if (deleteError) {
        setError(`Vereniging verwijderen mislukt. ${deleteError.message}`)
        return
      }

      if (!verwijderd || verwijderd.length === 0) {
        setError('Vereniging verwijderen mislukt. Controleer of de delete-policy in Supabase goed staat ingesteld.')
        return
      }

      const newList = verenigingen.filter(x => x.id !== v.id)
      setVerenigingen(newList)

      if (newList.length > 0) {
        setGeselecteerdeVereniging(newList[0])
        await loadUploadsEnRapporten(user.id, newList[0].id)
      } else {
        setGeselecteerdeVereniging(null)
        setUploads([])
        setRapporten([])
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Vereniging verwijderen mislukt')
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/registreer')
  }

  const inp: any = { width: '100%', padding: '11px 14px', borderRadius: '12px', border: '1.5px solid #C7D6FF', fontSize: '0.84rem', background: 'white', outline: 'none', fontFamily: 'Outfit, sans-serif' }
  const boekjaren = [...new Set(uploads.map(u => u.boekjaar))].sort().reverse()
  const rapportJaarNum = parseInt(rapportBoekjaar)
  const huidigRapport = rapporten.find(r => r.boekjaar === rapportBoekjaar)
  const huidigJaarBetaald = huidigRapport?.betaald || false
  const huidigJaarGegenereerd = !!huidigRapport?.rapport_tekst
  const rapportTekstVoorWeergave = huidigRapport?.rapport_tekst
  const uploadsVoorRapportjaar = uploads.filter(u => u.boekjaar === rapportBoekjaar)
  const heeftUploadsVoorRapportjaar = uploadsVoorRapportjaar.length > 0
  const mjopVoorRapportjaar = uploadsVoorRapportjaar.flatMap(u => u.mjop_bestanden || [])
  const heeftMjop = mjopVoorRapportjaar.length > 0
  const huidigeStap = !geselecteerdeVereniging
    ? 1
    : !rapportBoekjaar
      ? 2
      : !heeftUploadsVoorRapportjaar
        ? 3
        : huidigJaarBetaald
          ? 4
          : 3
  const workflowStappen = [
    { nr: 1, titel: 'Kies VvE', tekst: geselecteerdeVereniging?.naam || 'Selecteer vereniging' },
    { nr: 2, titel: 'Kies controlejaar', tekst: `Controlejaar ${rapportBoekjaar}` },
    { nr: 3, titel: 'Upload bestanden', tekst: heeftUploadsVoorRapportjaar ? `${uploadsVoorRapportjaar.length} upload(s)` : 'Nog te uploaden' },
    { nr: 4, titel: huidigJaarGegenereerd ? 'Rapport beschikbaar' : huidigJaarBetaald ? 'Genereer uw rapport' : 'Rapport ontvangen', tekst: huidigJaarGegenereerd ? 'Download gereed' : huidigJaarBetaald ? 'Klik op Genereer rapport' : 'Na betaling' },
  ]

  if (loading) return (
    <main style={{ minHeight: '100vh', paddingTop: '72px', background: '#EAF1FF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Outfit, sans-serif' }}>
      <p style={{ color: '#475578' }}>Laden...</p>
    </main>
  )

  if (toonRapport && rapportTekstVoorWeergave) return (
    <main style={{ minHeight: '100vh', paddingTop: '72px', background: '#EAF1FF', fontFamily: 'Outfit, sans-serif' }}>
      <style>{`@media print { .no-print { display: none !important; } @page { size: A4 portrait; margin: 10mm; } html, body { background: white !important; overflow: visible !important; } main { background: white !important; overflow: visible !important; padding-top: 0 !important; min-height: 0 !important; } .rapport-outer { padding: 0 !important; margin: 0 !important; max-width: 100% !important; } .rapport-wrapper { box-shadow: none !important; border: none !important; border-radius: 0 !important; padding: 0 !important; margin: 0 !important; max-width: 100% !important; } }`}</style>
      <Navbar
        className="no-print"
        links={[{ href: '/', label: '← Terug naar home' }]}
        rightContent={(
          <div style={{ display: 'flex', gap: '8px' }}>
            <button onClick={() => window.print()} style={{ background: '#2F5BFF', color: 'white', padding: '10px 20px', borderRadius: '12px', border: 'none', cursor: 'pointer', fontWeight: '600', fontSize: '0.84rem', fontFamily: 'Outfit, sans-serif' }}>Afdrukken</button>
            <button onClick={downloadPdf} disabled={pdfBezig} style={{ background: 'white', color: '#2F5BFF', padding: '10px 20px', borderRadius: '12px', border: '1.5px solid #2F5BFF', cursor: 'pointer', fontWeight: '600', fontSize: '0.84rem', fontFamily: 'Outfit, sans-serif' }}>{pdfBezig ? 'PDF maken...' : 'Download PDF'}</button>
            <button onClick={downloadWord} style={{ background: 'white', color: '#2F5BFF', padding: '10px 20px', borderRadius: '12px', border: '1.5px solid #2F5BFF', cursor: 'pointer', fontWeight: '600', fontSize: '0.84rem', fontFamily: 'Outfit, sans-serif' }}>Download Word</button>
            <button onClick={() => setToonRapport(false)} style={{ background: 'white', color: '#1B2F6E', padding: '10px 20px', borderRadius: '12px', border: '1.5px solid #C7D6FF', cursor: 'pointer', fontWeight: '600', fontSize: '0.84rem', fontFamily: 'Outfit, sans-serif' }}>← Terug</button>
          </div>
        )}
        mobileExtra={(
          <div style={{ borderTop: '1px solid #e2e8f0', marginTop: '8px', paddingTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <button onClick={() => window.print()} style={{ background: '#2F5BFF', color: 'white', padding: '12px 16px', borderRadius: '12px', border: 'none', cursor: 'pointer', fontWeight: '700', fontSize: '0.84rem', fontFamily: 'Outfit, sans-serif' }}>Afdrukken</button>
            <button onClick={downloadPdf} disabled={pdfBezig} style={{ background: 'white', color: '#2F5BFF', padding: '12px 16px', borderRadius: '12px', border: '1.5px solid #2F5BFF', cursor: 'pointer', fontWeight: '700', fontSize: '0.84rem', fontFamily: 'Outfit, sans-serif' }}>{pdfBezig ? 'PDF maken...' : 'Download PDF'}</button>
            <button onClick={downloadWord} style={{ background: 'white', color: '#2F5BFF', padding: '12px 16px', borderRadius: '12px', border: '1.5px solid #2F5BFF', cursor: 'pointer', fontWeight: '700', fontSize: '0.84rem', fontFamily: 'Outfit, sans-serif' }}>Download Word</button>
            <button onClick={() => setToonRapport(false)} style={{ background: 'white', color: '#1B2F6E', padding: '12px 16px', borderRadius: '12px', border: '1.5px solid #C7D6FF', cursor: 'pointer', fontWeight: '600', fontSize: '0.84rem', fontFamily: 'Outfit, sans-serif' }}>← Terug</button>
          </div>
        )}
      />
      <div className="rapport-outer" style={{ maxWidth: '860px', margin: '0 auto', padding: '48px 24px' }}>
        <div className="rapport-wrapper" style={{ background: 'white', borderRadius: '16px', padding: '56px', border: '1px solid #e2e8f0', boxShadow: '0 4px 24px rgba(0,0,0,0.06)' }}>
          <div style={{ textAlign: 'center', borderBottom: '3px solid #2F5BFF', paddingBottom: '28px', marginBottom: '36px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', marginBottom: '16px' }}>
              <div style={{ background: '#2F5BFF', width: '44px', height: '44px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="24" height="24" viewBox="0 0 22 22" fill="none"><polyline points="3,12 9,18 19,6" stroke="white" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" /><circle cx="18.5" cy="17" r="2.4" fill="#5EEAD4"/></svg>
              </div>
              <span style={{ fontWeight: '700', color: '#10204D', fontSize: '1.1rem', fontFamily: 'Outfit, sans-serif' }}>slimme<span style={{ color: '#2F5BFF' }}>kascontrole.nl</span></span>
            </div>
            <h1 style={{ fontFamily: 'Outfit, sans-serif', fontSize: '1.6rem', fontWeight: '600', color: '#10204D', margin: '0 0 8px' }}>KASCOMMISSIE RAPPORT</h1>
            <p style={{ color: '#475578', margin: 0, fontSize: '0.84rem' }}>{geselecteerdeVereniging?.naam} · Controlejaar {rapportBoekjaar}</p>
            {huidigRapport?.gegenereerd_op && (
              <p style={{ color: '#94a3b8', margin: '4px 0 0', fontSize: '0.78rem' }}>
                Gegenereerd op {new Date(huidigRapport.gegenereerd_op).toLocaleDateString('nl-NL')} om {new Date(huidigRapport.gegenereerd_op).toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' })}
              </p>
            )}
          </div>
          <RapportRenderer tekst={rapportTekstVoorWeergave!} />
        </div>
      </div>
    </main>
  )

  return (
    <main style={{ minHeight: '100vh', paddingTop: '72px', background: '#EAF1FF', fontFamily: 'Outfit, sans-serif' }}>

      {/* Delete rapport modal */}
      {bevestigDeleteRapport && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div style={{ background: 'white', borderRadius: '16px', padding: '32px', maxWidth: '400px', width: '100%' }}>
            <h3 style={{ fontWeight: '600', color: '#10204D', marginBottom: '8px' }}>Boekjaar verwijderen?</h3>
            <p style={{ color: '#475578', fontSize: '0.84rem', marginBottom: '24px', lineHeight: 1.6 }}>De rapport-/betaalregel voor boekjaar {bevestigDeleteRapport.boekjaar} wordt permanent verwijderd. Eventuele uploads kunt u apart verwijderen bij de uploads.</p>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button onClick={() => setBevestigDeleteRapport(null)} style={{ flex: 1, padding: '12px', background: 'white', border: '1.5px solid #e2e8f0', borderRadius: '12px', cursor: 'pointer', fontWeight: '600', fontFamily: 'Outfit, sans-serif' }}>Annuleren</button>
              <button onClick={() => handleDeleteRapport(bevestigDeleteRapport)} disabled={deleteRapportLoading} style={{ flex: 1, padding: '12px', background: '#ef4444', color: 'white', border: 'none', borderRadius: '12px', cursor: 'pointer', fontWeight: '600', fontFamily: 'Outfit, sans-serif' }}>
                {deleteRapportLoading ? 'Bezig...' : 'Ja, verwijder'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete upload modal */}
      {bevestigDelete && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div style={{ background: 'white', borderRadius: '16px', padding: '32px', maxWidth: '400px', width: '100%' }}>
            <h3 style={{ fontWeight: '600', color: '#10204D', marginBottom: '8px' }}>Upload permanent verwijderen?</h3>
            <p style={{ color: '#475578', fontSize: '0.84rem', marginBottom: '24px', lineHeight: 1.6 }}>De bestanden worden <strong>permanent</strong> verwijderd en kunnen niet worden hersteld.</p>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button onClick={() => setBevestigDelete(null)} style={{ flex: 1, padding: '12px', background: 'white', border: '1.5px solid #e2e8f0', borderRadius: '12px', cursor: 'pointer', fontWeight: '600', fontFamily: 'Outfit, sans-serif' }}>Annuleren</button>
              <button onClick={() => handleDelete(bevestigDelete)} disabled={!!deleteLoading} style={{ flex: 1, padding: '12px', background: '#ef4444', color: 'white', border: 'none', borderRadius: '12px', cursor: 'pointer', fontWeight: '600', fontFamily: 'Outfit, sans-serif' }}>
                {deleteLoading ? 'Bezig...' : 'Ja, verwijder'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Profiel modal */}
      {toonProfiel && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', overflowY: 'auto' }}>
          <div style={{ background: 'white', borderRadius: '16px', padding: '32px', maxWidth: '480px', width: '100%', margin: 'auto' }}>
            <h3 style={{ fontWeight: '600', color: '#10204D', marginBottom: '20px' }}>Persoonlijke gegevens</h3>
            <form onSubmit={handleProfielSave}>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontWeight: '600', color: '#10204D', marginBottom: '5px', fontSize: '0.84rem' }}>Uw naam <span style={{ fontWeight: '400', color: '#94a3b8', fontSize: '0.78rem' }}>(kascommissielid)</span></label>
                <input value={profielForm.naam} onChange={e => setProfielForm(p => ({ ...p, naam: e.target.value }))} placeholder="Volledige naam" style={inp} />
              </div>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontWeight: '600', color: '#10204D', marginBottom: '5px', fontSize: '0.84rem' }}>Postcode + huisnummer <span style={{ fontWeight: '400', color: '#94a3b8', fontSize: '0.78rem' }}>(adres wordt automatisch ingevuld)</span></label>
                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(90px, 1fr)', gap: '8px', marginBottom: '6px', width: '100%', maxWidth: '100%', overflow: 'hidden' }}>
                  <input value={profielForm.postcode} onChange={e => setProfielForm(p => ({ ...p, postcode: e.target.value }))} onKeyDown={e => e.key === 'Enter' && e.preventDefault()} placeholder="1234 AB" style={inp} />
                  <input value={profielHuisnummer} onChange={e => setProfielHuisnummer(e.target.value)} onBlur={e => zoekAdresProfiel(profielForm.postcode, e.target.value)} onKeyDown={e => e.key === 'Enter' && e.preventDefault()} placeholder="Nr" style={inp} />
                </div>
                <button type="button" onClick={() => zoekAdresProfiel(profielForm.postcode, profielHuisnummer)} style={{ background: 'none', border: 'none', color: '#2F5BFF', fontSize: '0.78rem', cursor: 'pointer', padding: '0 0 6px', fontFamily: 'Outfit, sans-serif' }}>
                  {profielAdresLaden ? 'Adres opzoeken...' : 'Adres opzoeken'}
                </button>
                {!profielAdresLaden && profielForm.adres === 'niet gevonden' && (
                  <p style={{ fontSize: '0.78rem', color: '#ef4444', margin: '0 0 6px' }}>Adres niet gevonden — vul straat en plaats handmatig in.</p>
                )}
                {profielForm.adres && profielForm.adres !== 'niet gevonden' && profielForm.plaats && (
                  <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '12px', padding: '8px 12px', fontSize: '0.83rem', color: '#166534', marginBottom: '6px' }}>
                    ✓ {profielForm.adres}, {profielForm.postcode} {profielForm.plaats}
                  </div>
                )}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <input value={profielForm.adres} onChange={e => setProfielForm(p => ({ ...p, adres: e.target.value }))} placeholder="Straat + huisnummer" style={{ ...inp, fontSize: '0.85rem' }} />
                  <input value={profielForm.plaats} onChange={e => setProfielForm(p => ({ ...p, plaats: e.target.value }))} placeholder="Plaats" style={{ ...inp, fontSize: '0.85rem' }} />
                </div>
              </div>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontWeight: '600', color: '#10204D', marginBottom: '5px', fontSize: '0.84rem' }}>Telefoonnummer <span style={{ fontWeight: '400', color: '#94a3b8' }}>(optioneel)</span></label>
                <input value={profielForm.telefoon} onChange={e => setProfielForm(p => ({ ...p, telefoon: e.target.value }))} placeholder="06-12345678" style={inp} />
              </div>
              {profielSuccess && <p style={{ color: '#16a34a', fontSize: '0.85rem', marginBottom: '12px' }}>✓ Opgeslagen!</p>}
              <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
                <button type="button" onClick={() => setToonProfiel(false)} style={{ flex: 1, padding: '12px', background: 'white', border: '1.5px solid #e2e8f0', borderRadius: '12px', cursor: 'pointer', fontWeight: '600', fontFamily: 'Outfit, sans-serif' }}>Annuleren</button>
                <button type="submit" disabled={profielSaving} style={{ flex: 1, padding: '12px', background: '#2F5BFF', color: 'white', border: 'none', borderRadius: '12px', cursor: 'pointer', fontWeight: '700', fontFamily: 'Outfit, sans-serif' }}>
                  {profielSaving ? 'Opslaan...' : 'Opslaan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Vereniging toevoegen/bewerken modal */}
      {toonVerenigingForm && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', overflowY: 'auto' }}>
          <div style={{ background: 'white', borderRadius: '16px', padding: '32px', maxWidth: '480px', width: '100%', margin: 'auto' }}>
            <h3 style={{ fontWeight: '600', color: '#10204D', marginBottom: '20px' }}>
              {bewerkVereniging ? 'Vereniging bewerken' : 'Nieuwe vereniging toevoegen'}
            </h3>
            <form onSubmit={handleVerenigingSave}>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontWeight: '600', color: '#10204D', marginBottom: '5px', fontSize: '0.84rem' }}>Naam vereniging / VvE *</label>
                <input value={verenigingForm.naam} onChange={e => setVerenigingForm(p => ({ ...p, naam: e.target.value }))} placeholder="bijv. VvE Bergschenhoek" required style={inp} />
              </div>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontWeight: '600', color: '#10204D', marginBottom: '5px', fontSize: '0.84rem' }}>KvK-nummer <span style={{ fontWeight: '400', color: '#94a3b8' }}>(optioneel)</span></label>
                <input value={verenigingForm.kvk} onChange={e => setVerenigingForm(p => ({ ...p, kvk: e.target.value }))} placeholder="12345678" style={inp} />
              </div>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontWeight: '600', color: '#10204D', marginBottom: '5px', fontSize: '0.84rem' }}>Postcode + huisnummer <span style={{ fontWeight: '400', color: '#94a3b8', fontSize: '0.78rem' }}>(mag later; adres wordt automatisch ingevuld)</span></label>
                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(90px, 1fr)', gap: '8px', marginBottom: '6px', width: '100%', maxWidth: '100%', overflow: 'hidden' }}>
                  <input value={verenigingForm.postcode} onChange={e => setVerenigingForm(p => ({ ...p, postcode: e.target.value }))} onKeyDown={e => e.key === 'Enter' && e.preventDefault()} placeholder="1234 AB" style={inp} />
                  <input value={verenigingHuisnummer} onChange={e => setVerenigingHuisnummer(e.target.value)} onBlur={e => zoekAdres(verenigingForm.postcode, e.target.value)} onKeyDown={e => e.key === 'Enter' && e.preventDefault()} placeholder="Nr" style={inp} />
                </div>
                <button type="button" onClick={() => zoekAdres(verenigingForm.postcode, verenigingHuisnummer)} style={{ background: 'none', border: 'none', color: '#2F5BFF', fontSize: '0.78rem', cursor: 'pointer', padding: '0 0 6px', fontFamily: 'Outfit, sans-serif' }}>
                  {adresLaden ? 'Adres opzoeken...' : 'Adres opzoeken'}
                </button>
                {!adresLaden && verenigingForm.adres === 'niet gevonden' && (
                  <p style={{ fontSize: '0.78rem', color: '#ef4444', margin: '0 0 6px' }}>Adres niet gevonden — vul straat en plaats handmatig in.</p>
                )}
                {verenigingForm.adres && verenigingForm.adres !== 'niet gevonden' && verenigingForm.plaats && (
                  <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '12px', padding: '8px 12px', fontSize: '0.83rem', color: '#166534', marginBottom: '6px' }}>
                    ✓ {verenigingForm.adres}, {verenigingForm.postcode} {verenigingForm.plaats}
                  </div>
                )}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <input value={verenigingForm.adres} onChange={e => setVerenigingForm(p => ({ ...p, adres: e.target.value }))} placeholder="Straat + huisnummer" style={{ ...inp, fontSize: '0.85rem' }} />
                  <input value={verenigingForm.plaats} onChange={e => setVerenigingForm(p => ({ ...p, plaats: e.target.value }))} placeholder="Plaats" style={{ ...inp, fontSize: '0.85rem' }} />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
                <button type="button" onClick={() => setToonVerenigingForm(false)} style={{ flex: 1, padding: '12px', background: 'white', border: '1.5px solid #e2e8f0', borderRadius: '12px', cursor: 'pointer', fontWeight: '600', fontFamily: 'Outfit, sans-serif' }}>Annuleren</button>
                <button type="submit" disabled={verenigingSaving} style={{ flex: 1, padding: '12px', background: '#2F5BFF', color: 'white', border: 'none', borderRadius: '12px', cursor: 'pointer', fontWeight: '700', fontFamily: 'Outfit, sans-serif' }}>
                  {verenigingSaving ? 'Opslaan...' : 'Opslaan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .nav-links-desktop { display: none !important; }
          .nav-hamburger { display: flex !important; }
          .nav-padding { padding: 0 20px !important; }
        }
        .nav-mobile-menu a { display: block; padding: 12px 16px; color: #10204D; text-decoration: none; font-weight: 500; border-radius: 8px; font-size: 0.95rem; }
        .nav-mobile-menu a:hover { background: #F6F9FF; }
        .ver-tab { padding: 8px 16px; border-radius: 8px; border: 1.5px solid #e2e8f0; background: white; cursor: pointer; font-family: Outfit, sans-serif; font-size: 0.85rem; font-weight: 500; color: #475578; transition: all 0.15s; white-space: nowrap; }
        .ver-tab.actief { background: #2F5BFF; border-color: #2F5BFF; color: white; }
        @media (max-width: 768px) {
          .workflow-grid { grid-template-columns: 1fr !important; }
          .step-grid { grid-template-columns: 1fr !important; }
          .upload-grid { grid-template-columns: 1fr !important; }
          .card-actions { flex-direction: column !important; align-items: stretch !important; }
          .stap-badge-row { flex-wrap: wrap !important; row-gap: 6px !important; }
          .stap-done-row { flex-wrap: wrap !important; row-gap: 4px !important; }
          .stap-value-chip { max-width: 200px !important; overflow: hidden !important; text-overflow: ellipsis !important; white-space: nowrap !important; }
        }
      `}</style>

      <Navbar
        links={[
          { href: '/#hoe-het-werkt', label: 'Hoe het werkt' },
          { href: '/#waarom', label: 'Waarom' },
          { href: '/#handleidingen', label: 'Handleidingen' },
          { href: '/#over-ons', label: 'Over ons' },
          { href: '/#contact', label: 'Contact' },
        ]}
        rightContent={(
          <>
            <ul className="skc-nav-links" style={{ display: 'flex', gap: '22px', listStyle: 'none', alignItems: 'center', margin: 0, padding: 0 }}>
              <li><a href="/#hoe-het-werkt">Hoe het werkt</a></li>
              <li><a href="/#waarom">Waarom</a></li>
              <li><a href="/#handleidingen">Handleidingen</a></li>
              <li><a href="/#over-ons">Over ons</a></li>
              <li><a href="/#contact">Contact</a></li>
            </ul>
            <span style={{ fontSize: '0.78rem', color: '#475578', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', lineHeight: 1.3 }}>
              <span style={{ fontWeight: '600', color: '#10204D' }}>{klant?.naam || ''}</span>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{user?.email}</span>
            </span>
            <button onClick={() => { setProfielHuisnummer(haalHuisnummerUitAdres(profielForm.adres)); setToonProfiel(true) }} style={{ background: 'none', border: '1.5px solid #C7D6FF', color: '#1B2F6E', padding: '7px 12px', borderRadius: '12px', cursor: 'pointer', fontSize: '0.8rem', fontFamily: 'Outfit, sans-serif', fontWeight: '500' }}>Gegevens</button>
            <button onClick={handleLogout} style={{ background: '#2F5BFF', color: 'white', border: 'none', padding: '9px 20px', borderRadius: '12px', cursor: 'pointer', fontSize: '0.84rem', fontFamily: 'Outfit, sans-serif', fontWeight: '600' }}>Uitloggen</button>
          </>
        )}
        mobileExtra={(
          <div style={{ borderTop: '1px solid #e2e8f0', marginTop: '8px', paddingTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span style={{ fontSize: '0.78rem', color: '#475578', padding: '0 16px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <span style={{ fontWeight: '600', color: '#10204D' }}>{klant?.naam || ''}</span>
              <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{user?.email}</span>
            </span>
            <button onClick={() => { setProfielHuisnummer(haalHuisnummerUitAdres(profielForm.adres)); setToonProfiel(true) }} style={{ background: 'none', border: '1.5px solid #C7D6FF', color: '#1B2F6E', padding: '12px 16px', borderRadius: '12px', cursor: 'pointer', fontSize: '0.84rem', fontWeight: '600', textAlign: 'left', fontFamily: 'Outfit, sans-serif' }}>Gegevens bewerken</button>
            <button onClick={handleLogout} style={{ background: '#2F5BFF', color: 'white', border: 'none', padding: '12px 16px', borderRadius: '12px', cursor: 'pointer', fontSize: '0.84rem', fontWeight: '700', textAlign: 'center', fontFamily: 'Outfit, sans-serif' }}>Uitloggen</button>
          </div>
        )}
      />

      <div style={{ maxWidth: '1040px', margin: '0 auto', padding: '48px 24px' }}>
        <div style={{ marginBottom: '26px', display: 'flex', justifyContent: 'space-between', gap: '20px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div>
            <p style={{ fontSize: '0.7rem', fontWeight: '700', letterSpacing: '0.15em', textTransform: 'uppercase', color: '#2F5BFF', margin: '0 0 10px' }}>Mijn omgeving</p>
            <h1 style={{ fontSize: '2rem', fontWeight: 600, color: '#10204D', margin: '0 0 6px', letterSpacing: '-0.025em' }}>Uw kascontrole dashboard</h1>
            <p style={{ color: '#475578', fontSize: '0.92rem', margin: 0 }}>Volg 4 eenvoudige stappen en ontvang uw professioneel kascontrolerapport.</p>
          </div>
          {geselecteerdeVereniging && (
            <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '14px 16px', minWidth: '220px', boxShadow: '0 1px 2px rgba(15,23,42,0.04)' }}>
              <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '4px' }}>Geselecteerd</div>
              <div style={{ color: '#10204D', fontWeight: '700' }}>{geselecteerdeVereniging.naam}</div>
              <div style={{ color: '#64748b', fontSize: '0.85rem', marginTop: '2px' }}>Controlejaar {rapportBoekjaar}</div>
              <button onClick={() => openVerenigingForm(geselecteerdeVereniging)} style={{ marginTop: '10px', background: '#EAF1FF', border: '1px solid #C7D6FF', color: '#2F5BFF', cursor: 'pointer', fontSize: '0.75rem', padding: '5px 10px', borderRadius: '12px', fontWeight: '700', fontFamily: 'Outfit, sans-serif' }}>Bewerken</button>
            </div>
          )}
        </div>

        {!klant?.naam?.trim() && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap', background: 'white', border: '1px solid #C7D6FF', borderRadius: '14px', padding: '12px 16px', marginBottom: '18px' }}>
            <span style={{ color: '#10204D', fontSize: '0.88rem' }}>Vul uw naam in als kascommissielid.</span>
            <button type="button" onClick={() => { setProfielHuisnummer(haalHuisnummerUitAdres(profielForm.adres)); setToonProfiel(true) }} style={{ background: '#EAF1FF', border: '1px solid #C7D6FF', color: '#2F5BFF', padding: '9px 16px', borderRadius: '12px', cursor: 'pointer', fontSize: '0.84rem', fontWeight: 700, fontFamily: 'Outfit, sans-serif' }}>Naam invullen</button>
          </div>
        )}

        <p style={{ color: '#64748b', fontSize: '0.88rem', margin: '0 0 18px', lineHeight: 1.6 }}>Doorloop onderstaande stappen om uw kascontrolerapport te ontvangen. De actieve stap is blauw gemarkeerd.</p>

        <div style={{ background: 'white', border: `2px solid ${geselecteerdeVereniging ? 'transparent' : '#2F5BFF'}`, borderRadius: '16px', padding: '22px', marginBottom: '22px', boxShadow: geselecteerdeVereniging ? 'none' : '0 2px 12px rgba(47,91,255,0.08)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', marginBottom: '18px', flexWrap: 'wrap' }}>
            <div>
              {geselecteerdeVereniging ? (
                <div className="stap-done-row" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                  <div style={{ width: '22px', height: '22px', borderRadius: '999px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#dcfce7', color: '#166534', fontWeight: '700', fontSize: '0.75rem', flexShrink: 0 }}>✓</div>
                  <span style={{ color: '#166534', fontSize: '0.82rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.08em', whiteSpace: 'nowrap' }}>Stap 1 — Gereed</span>
                  <span className="stap-value-chip" style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', color: '#166534', fontSize: '0.72rem', fontWeight: '600', padding: '2px 8px', borderRadius: '999px' }}>{geselecteerdeVereniging.naam}</span>
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '999px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#2F5BFF', color: 'white', fontWeight: '700', fontSize: '0.95rem', flexShrink: 0 }}>1</div>
                  <span style={{ color: '#2F5BFF', fontSize: '0.82rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.08em', whiteSpace: 'nowrap' }}>Stap 1</span>
                  <span style={{ background: '#DBE6FF', color: '#2448D8', fontSize: '0.72rem', fontWeight: '700', padding: '3px 10px', borderRadius: '999px', whiteSpace: 'nowrap' }}>Aan de beurt</span>
                </div>
              )}
              <h2 style={{ fontSize: '1.15rem', fontWeight: '700', color: '#10204D', margin: 0 }}>Kies de vereniging</h2>
              <p style={{ color: '#475578', margin: '6px 0 0', fontSize: '0.84rem' }}>Selecteer voor welke vereniging u wilt uploaden of rapporteren.</p>
            </div>
            {verenigingen.length < 10 && (
              <button onClick={() => openVerenigingForm()} style={{ background: '#2F5BFF', color: 'white', border: 'none', padding: '11px 18px', borderRadius: '12px', cursor: 'pointer', fontSize: '0.84rem', fontWeight: '700', fontFamily: 'Outfit, sans-serif', boxShadow: 'none' }}>
                + Vereniging toevoegen
              </button>
            )}
          </div>

          {verenigingen.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '34px', color: '#64748b', background: 'white', border: '1px dashed #C7D6FF', borderRadius: '18px' }}>
              <p style={{ marginTop: 0 }}>Voeg uw vereniging toe om te beginnen. Alleen de naam is nodig.</p>
              <button onClick={() => openVerenigingForm()} style={{ background: '#2F5BFF', color: 'white', border: 'none', padding: '12px 22px', borderRadius: '12px', cursor: 'pointer', fontWeight: '700', fontFamily: 'Outfit, sans-serif', marginTop: '8px' }}>
                + Vereniging toevoegen
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
              <select
                value={geselecteerdeVereniging?.id || ''}
                onChange={e => {
                  const v = verenigingen.find(v => v.id === e.target.value)
                  if (v) handleWisselVereniging(v)
                }}
                style={{ ...inp, minHeight: '54px', fontSize: '0.84rem', fontWeight: '700', borderRadius: '14px', borderColor: '#9DB6FF', flex: '1', minWidth: '220px', maxWidth: '400px' }}
              >
                <option value="" disabled>Selecteer een vereniging...</option>
                {verenigingen.map(v => {
                  const huidigBoekjaar = standaardControlejaar()
                  const vRaps = alleRapporten.filter(r => r.vereniging_id === v.id)
                  const heeftGenereren = vRaps.some(r => r.betaald && !r.rapport_tekst)
                  const heeftKlaar = vRaps.some(r => r.betaald && r.rapport_tekst && r.boekjaar === huidigBoekjaar)
                  const status = heeftGenereren ? ' Genereren' : heeftKlaar ? ' ✓ Klaar' : ' ◦ Nieuw'
                  return <option key={v.id} value={v.id}>{v.naam}{status}</option>
                })}
              </select>
              {geselecteerdeVereniging && verenigingen.length > 1 && (
                <button onClick={() => handleDeleteVereniging(geselecteerdeVereniging)} style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#ef4444', cursor: 'pointer', fontSize: '0.84rem', padding: '12px 16px', borderRadius: '12px', fontWeight: '700', fontFamily: 'Outfit, sans-serif', whiteSpace: 'nowrap' }}>Verwijderen</button>
              )}
            </div>
          )}
        </div>

        {geselecteerdeVereniging && (
          <>
            <div style={{ background: 'white', borderRadius: '16px', padding: '22px', border: '2px solid transparent', marginBottom: '26px', boxShadow: 'none' }}>
              <div className="stap-done-row" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                <div style={{ width: '22px', height: '22px', borderRadius: '999px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#dcfce7', color: '#166534', fontWeight: '700', fontSize: '0.75rem', flexShrink: 0 }}>✓</div>
                <span style={{ color: '#166534', fontSize: '0.82rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.08em', whiteSpace: 'nowrap' }}>Stap 2 — Gereed</span>
                <span className="stap-value-chip" style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', color: '#166534', fontSize: '0.72rem', fontWeight: '600', padding: '2px 8px', borderRadius: '999px' }}>Controlejaar {rapportBoekjaar}</span>
              </div>
              <h2 style={{ fontWeight: '700', color: '#10204D', fontSize: '1.15rem', marginBottom: '6px' }}>Welk jaar controleert u?</h2>
              <p style={{ color: '#475578', fontSize: '0.84rem', marginBottom: '18px' }}>Over welk jaar gaat het kascontrolerapport voor <strong>{geselecteerdeVereniging.naam}</strong>?</p>
              <div className="upload-grid" style={{ display: 'grid', gridTemplateColumns: 'minmax(180px, 260px) 1fr', gap: '16px', alignItems: 'stretch' }}>
                <select value={rapportBoekjaar} onChange={e => { setRapportBoekjaar(e.target.value); setBoekjaar(e.target.value) }} style={{ ...inp, minHeight: '54px', fontSize: '0.84rem', fontWeight: '700', borderRadius: '14px', borderColor: '#9DB6FF' }}>
                  {jaren.map(j => <option key={j} value={j}>Controlejaar {j}</option>)}
                </select>
                <div style={{ background: '#F6F9FF', border: '1px solid #e2e8f0', borderRadius: '16px', padding: '14px 16px', color: '#475578', fontSize: '0.84rem', lineHeight: 1.6 }}>
                  Dit is het jaar waarover u het rapport ontvangt. Bestanden van eerdere jaren kunt u bij stap 3 toevoegen ter vergelijking.
                </div>
              </div>
            </div>

            <div style={{ background: 'white', borderRadius: '16px', padding: '22px', border: `2px solid ${heeftUploadsVoorRapportjaar ? 'transparent' : '#2F5BFF'}`, marginBottom: '26px', boxShadow: heeftUploadsVoorRapportjaar ? 'none' : '0 2px 12px rgba(47,91,255,0.08)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '16px', alignItems: 'flex-start', flexWrap: 'wrap', marginBottom: '18px' }}>
                <div>
                  {heeftUploadsVoorRapportjaar ? (
                    <div className="stap-done-row" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                      <div style={{ width: '22px', height: '22px', borderRadius: '999px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#dcfce7', color: '#166534', fontWeight: '700', fontSize: '0.75rem', flexShrink: 0 }}>✓</div>
                      <span style={{ color: '#166534', fontSize: '0.82rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.08em', whiteSpace: 'nowrap' }}>Stap 3 — Gereed</span>
                      <span className="stap-value-chip" style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', color: '#166534', fontSize: '0.72rem', fontWeight: '600', padding: '2px 8px', borderRadius: '999px' }}>{uploadsVoorRapportjaar.length} bestand(en) geüpload</span>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                      <div style={{ width: '32px', height: '32px', borderRadius: '999px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#2F5BFF', color: 'white', fontWeight: '700', fontSize: '0.95rem', flexShrink: 0 }}>3</div>
                      <span style={{ color: '#2F5BFF', fontSize: '0.82rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.08em', whiteSpace: 'nowrap' }}>Stap 3</span>
                      <span style={{ background: '#DBE6FF', color: '#2448D8', fontSize: '0.72rem', fontWeight: '700', padding: '3px 10px', borderRadius: '999px', whiteSpace: 'nowrap' }}>Aan de beurt</span>
                    </div>
                  )}
                  <h2 style={{ fontSize: '1.15rem', fontWeight: '700', color: '#10204D', margin: 0 }}>Upload uw bestanden</h2>
                  <p style={{ color: '#475578', margin: '6px 0 0', fontSize: '0.84rem' }}>Voeg de financiële documenten toe voor {geselecteerdeVereniging.naam}.</p>
                </div>
                <div style={{ background: heeftUploadsVoorRapportjaar ? '#f0fdf4' : '#fffbeb', border: `1px solid ${heeftUploadsVoorRapportjaar ? '#bbf7d0' : '#fde68a'}`, color: heeftUploadsVoorRapportjaar ? '#166534' : '#92400e', padding: '9px 12px', borderRadius: '999px', fontSize: '0.78rem', fontWeight: '700' }}>
                  {heeftUploadsVoorRapportjaar ? `✓ ${uploadsVoorRapportjaar.length} upload(s) voor ${rapportBoekjaar}` : `Nog geen uploads voor ${rapportBoekjaar}`}
                </div>
              </div>

              <div style={{ background: '#EAF1FF', borderRadius: '16px', padding: '14px 16px', marginBottom: '18px', fontSize: '0.84rem', color: '#1B2F6E', lineHeight: 1.65 }}>
                Upload in elk geval de bestanden van het controlejaar <strong>{rapportBoekjaar}</strong>. U kunt <strong>meerdere bestanden tegelijk selecteren</strong> — houd Ctrl (Windows) of ⌘ (Mac) ingedrukt bij het selecteren. Wilt u ook vergelijken met andere jaren? Upload die dan per jaar, bijvoorbeeld {rapportJaarNum - 1} en {rapportJaarNum - 2}, en druk elke keer op de uploadknop.<br />
                Weet u niet hoe u exporteert? Zie de handleiding voor <a href="/bronnen/twinq" target="_blank">Twinq</a>, <a href="/bronnen/isabel-yuki" target="_blank">Isabel of Yuki</a> of <a href="/bronnen/eigen-excel" target="_blank">eigen Excel</a>.<br />
                <strong>Let op:</strong> selecteer alle bestanden van een jaar in één keer. Een nieuwe upload voor hetzelfde jaar vervangt de vorige.<br />
                <strong>Lever zo veel mogelijk aan:</strong> hoe meer informatie u uploadt, hoe vollediger het rapport. Denk naast de jaarrekening ook aan het jaarverslag, begroting, grootboekkaarten (zeker van het reservefonds), debiteuren­overzicht, facturen van grote uitgaven, contracten, correspondentie met de beheerder of leveranciers, ALV-notulen en andere relevante documenten.<br />
                <span style={{ color: '#64748b', fontSize: '0.88em' }}>Ondersteunde typen: PDF, Excel, CSV, Word, PNG, JPG, HEIC · Max 10MB per bestand</span>
              </div>

              <form onSubmit={handleUpload}>
                <div className="upload-grid" style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: '16px', marginBottom: '16px', alignItems: 'stretch' }}>
                  <div>
                    <label style={{ display: 'block', fontWeight: '600', color: '#10204D', marginBottom: '7px', fontSize: '0.84rem' }}>Jaar van de bestanden</label>
                    <select value={boekjaar} onChange={e => setBoekjaar(e.target.value)} style={{ ...inp, height: '56px', borderRadius: '16px' }}>
                      {uploadJaren.map(j => <option key={j} value={j}>{j} {String(j) === rapportBoekjaar ? '(controlejaar)' : Number(j) < rapportJaarNum ? '(ter vergelijking)' : '(na het controlejaar)'}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={{ display: 'block', fontWeight: '600', color: '#10204D', marginBottom: '7px', fontSize: '0.84rem' }}>Bestanden</label>
                    <div onClick={() => document.getElementById('fileInput')?.click()} style={{ border: '2px dashed #60a5fa', borderRadius: '16px', padding: '8px 20px', minHeight: '56px', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', background: files ? '#f0fdf4' : '#F6F9FF', fontSize: '0.84rem', color: files ? '#166534' : '#475578', fontWeight: '700' }}>
                      {files ? `✓ ${files.length} bestand(en) geselecteerd` : 'Klik om bestanden te selecteren (meerdere tegelijk mogelijk)'}
                    </div>
                    <input id="fileInput" type="file" multiple accept=".pdf,.xlsx,.xls,.csv,.txt,.ods,.docx,.doc,.png,.jpg,.jpeg,.heic" style={{ display: 'none' }} onChange={e => { setFiles(e.target.files); setUploadError(''); setUploadSuccess(false) }} />
                  </div>
                </div>
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', fontWeight: '600', color: '#10204D', marginBottom: '7px', fontSize: '0.84rem' }}>Toelichting <span style={{ fontWeight: '400', color: '#94a3b8' }}>(optioneel — wordt meegenomen in het rapport)</span></label>
                  <textarea value={toelichting} onChange={e => setToelichting(e.target.value)} placeholder="Bijzonderheden over deze bestanden, aandachtspunten of context die relevant is voor de kascontrole..." rows={2} style={{ ...inp, resize: 'vertical', borderRadius: '14px' }} />
                </div>
                {uploadSuccess && <p style={{ color: '#16a34a', fontSize: '0.84rem', marginBottom: '12px', fontWeight: '700' }}>✓ Bestanden geüpload!</p>}
                {uploadWaarschuwingen.length > 0 && (
                  <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '12px', padding: '14px 16px', marginBottom: '12px' }}>
                    <div style={{ fontWeight: '700', color: '#92400e', fontSize: '0.84rem', marginBottom: '8px' }}>Let op: mogelijke problemen met uw bestanden</div>
                    {uploadWaarschuwingen.map((w, i) => (
                      <div key={i} style={{ fontSize: '0.82rem', color: '#78350f', marginBottom: '4px' }}>
                        <strong>{w.bestand}:</strong> {w.melding}
                      </div>
                    ))}
                    <div style={{ fontSize: '0.78rem', color: '#92400e', marginTop: '10px', lineHeight: 1.5 }}>
                      Controleer dit voordat u gaat betalen. Wilt u een bestand vervangen, selecteer dan alle bestanden van dat jaar opnieuw: een nieuwe upload vervangt de vorige.
                    </div>
                  </div>
                )}
                {uploadError && <p style={{ color: '#ef4444', fontSize: '0.84rem', marginBottom: '12px', fontWeight: '700' }}>{uploadError}</p>}
                <button type="submit" disabled={uploading || !files?.length} style={{ background: '#2F5BFF', opacity: uploading || !files?.length ? 0.45 : 1, color: 'white', padding: '14px 26px', borderRadius: '14px', border: 'none', fontSize: '0.84rem', fontWeight: '700', cursor: uploading || !files?.length ? 'not-allowed' : 'pointer', fontFamily: 'Outfit, sans-serif', boxShadow: '0 12px 24px rgba(15,23,42,0.18)' }}>
                  {uploading ? 'Uploaden...' : 'Upload bestanden'}
                </button>
              </form>

              {/* MJOP upload sectie */}
              <div style={{ borderTop: '1px solid #e2e8f0', marginTop: '24px', paddingTop: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                  <h2 style={{ fontSize: '0.95rem', fontWeight: '700', color: '#10204D', margin: 0 }}>MJOP uploaden <span style={{ fontWeight: '400', color: '#64748b', fontSize: '0.82rem' }}>(optioneel — voor meerjarenanalyse)</span></h2>
                  {heeftMjop && <span style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', color: '#166534', fontSize: '0.72rem', fontWeight: '700', padding: '2px 8px', borderRadius: '999px' }}>✓ MJOP aanwezig</span>}
                </div>
                <p style={{ color: '#475578', fontSize: '0.82rem', marginBottom: '14px', lineHeight: 1.55 }}>
                  Upload het Meerjarenonderhoudsplan (PDF of Excel). Wij analyseren de geplande kosten per jaar en vergelijken deze met de huidige reserveringen — inclusief advies of de VvE-bijdrage toereikend is.
                </p>
                <form onSubmit={handleMjopUpload} style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                  <div
                    onClick={() => document.getElementById('mjopFileInput')?.click()}
                    style={{ border: `2px dashed ${heeftMjop ? '#86efac' : '#9DB6FF'}`, borderRadius: '12px', padding: '12px 18px', cursor: 'pointer', background: mjopFiles ? '#f0fdf4' : '#F6F9FF', fontSize: '0.82rem', color: mjopFiles ? '#166534' : '#475578', fontWeight: '600', minWidth: '220px' }}
                  >
                    {mjopFiles ? `✓ ${mjopFiles[0].name}` : heeftMjop ? 'Vervang MJOP' : 'Selecteer MJOP (PDF of Excel)'}
                  </div>
                  <input id="mjopFileInput" type="file" accept=".pdf,.xlsx,.xls,.ods,.csv" style={{ display: 'none' }} onChange={e => setMjopFiles(e.target.files)} />
                  <button type="submit" disabled={mjopUploading || !mjopFiles} style={{ background: mjopFiles ? '#2F5BFF' : '#e2e8f0', color: mjopFiles ? 'white' : '#94a3b8', padding: '11px 20px', borderRadius: '12px', border: 'none', fontSize: '0.82rem', fontWeight: '700', cursor: mjopFiles && !mjopUploading ? 'pointer' : 'not-allowed', fontFamily: 'Outfit, sans-serif' }}>
                    {mjopUploading ? 'Uploaden...' : 'Upload MJOP'}
                  </button>
                </form>
                {mjopUploadSuccess && <p style={{ color: '#16a34a', fontSize: '0.82rem', marginTop: '10px', fontWeight: '700' }}>✓ MJOP geüpload!</p>}
                {mjopUploadError && <p style={{ color: '#ef4444', fontSize: '0.82rem', marginTop: '10px', fontWeight: '700' }}>{mjopUploadError}</p>}
              </div>

              <div style={{ borderTop: '1px solid #e2e8f0', marginTop: '20px', paddingTop: '18px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap', marginBottom: '12px' }}>
                  <div>
                    <h2 style={{ fontSize: '0.84rem', fontWeight: '600', color: '#10204D', margin: 0 }}>Geüploade bestanden</h2>
                    <p style={{ color: '#64748b', fontSize: '0.84rem', margin: '4px 0 0' }}>Controleer welke boekjaren al zijn aangeleverd.</p>
                  </div>
                  {boekjaren.length > 0 && <span style={{ fontSize: '0.78rem', color: '#475578', background: '#F6F9FF', padding: '7px 10px', borderRadius: '999px', fontWeight: '700', border: '1px solid #e2e8f0' }}>{uploads.length} upload(s) · {boekjaren.join(', ')}</span>}
                </div>
                <div style={{ borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                  {uploads.length === 0 ? (
                    <div style={{ padding: '24px', textAlign: 'center' }}>
                      <p style={{ color: '#475578', fontSize: '0.84rem', margin: 0 }}>Nog geen uploads voor {geselecteerdeVereniging.naam}.</p>
                    </div>
                  ) : (
                    <div>
                      {uploads.map(upload => (
                        <div key={upload.id} style={{ padding: '14px 18px', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '2px', flexWrap: 'wrap' }}>
                              <span style={{ fontWeight: '600', color: '#10204D' }}>Bestanden uit {upload.boekjaar}{upload.boekjaar === rapportBoekjaar ? ' (controlejaar)' : ''}</span>
                              <span style={{ background: upload.boekjaar === rapportBoekjaar ? '#DBE6FF' : '#f1f5f9', color: upload.boekjaar === rapportBoekjaar ? '#2F5BFF' : '#64748b', padding: '3px 9px', borderRadius: '20px', fontSize: '0.72rem', fontWeight: '700' }}>{upload.bestanden?.length || 0} bestand(en)</span>
                            </div>
                            <p style={{ fontSize: '0.8rem', color: '#94a3b8', margin: 0 }}>
                              {new Date(upload.upload_datum).toLocaleDateString('nl-NL')}
                              {upload.toelichting && ` · ${upload.toelichting.substring(0, 50)}`}
                            </p>
                          </div>
                          <button onClick={() => setBevestigDelete(upload.id)} style={{ background: 'none', border: '1.5px solid #fecaca', color: '#ef4444', padding: '8px 12px', borderRadius: '10px', cursor: 'pointer', fontSize: '0.85rem' }}>Verwijderen</button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {rapporten.filter(r => r.rapport_tekst && r.boekjaar !== rapportBoekjaar).length > 0 && (
              <div style={{ background: 'white', borderRadius: '20px', border: '1px solid #e2e8f0', overflow: 'hidden', marginBottom: '26px', boxShadow: '0 12px 32px rgba(15,23,42,0.04)' }}>
                <div style={{ padding: '18px 24px', borderBottom: '1px solid #e2e8f0' }}>
                  <h2 style={{ fontSize: '0.84rem', fontWeight: '600', color: '#10204D', margin: 0 }}>Eerdere rapporten</h2>
                </div>
                {rapporten.filter(r => r.rapport_tekst && r.boekjaar !== rapportBoekjaar).map(r => (
                  <div key={r.boekjaar} style={{ padding: '16px 24px', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
                    <div>
                      <span style={{ fontWeight: '600', color: '#10204D' }}>Boekjaar {r.boekjaar}</span>
                      {r.gegenereerd_op && <span style={{ fontSize: '0.8rem', color: '#94a3b8', marginLeft: '12px' }}>Gegenereerd op {new Date(r.gegenereerd_op).toLocaleDateString('nl-NL')} om {new Date(r.gegenereerd_op).toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' })}</span>}
                    </div>
                    <button onClick={() => { setRapportBoekjaar(r.boekjaar); setToonRapport(true); window.scrollTo(0, 0) }} style={{ background: 'white', color: '#2F5BFF', padding: '9px 16px', borderRadius: '10px', border: '1.5px solid #2F5BFF', fontSize: '0.85rem', fontWeight: '700', cursor: 'pointer', fontFamily: 'Outfit, sans-serif' }}>
                      Bekijk
                    </button>
                  </div>
                ))}
              </div>
            )}

            {!huidigJaarBetaald ? (
              <div id="stap4" style={{ background: 'white', borderRadius: '16px', padding: '22px', border: `2px solid ${heeftUploadsVoorRapportjaar ? '#2F5BFF' : 'transparent'}`, marginBottom: '22px', boxShadow: heeftUploadsVoorRapportjaar ? '0 2px 12px rgba(47,91,255,0.08)' : 'none' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                  <div style={{ width: heeftUploadsVoorRapportjaar ? '32px' : '26px', height: heeftUploadsVoorRapportjaar ? '32px' : '26px', borderRadius: '999px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: heeftUploadsVoorRapportjaar ? '#2F5BFF' : '#f1f5f9', color: heeftUploadsVoorRapportjaar ? 'white' : '#94a3b8', fontWeight: '700', fontSize: heeftUploadsVoorRapportjaar ? '0.95rem' : '0.84rem', flexShrink: 0 }}>4</div>
                  <span style={{ color: heeftUploadsVoorRapportjaar ? '#2F5BFF' : '#94a3b8', fontSize: '0.82rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Stap 4</span>
                  {heeftUploadsVoorRapportjaar && <span style={{ background: '#DBE6FF', color: '#2448D8', fontSize: '0.72rem', fontWeight: '700', padding: '3px 10px', borderRadius: '999px' }}>Aan de beurt</span>}
                </div>
                <h2 style={{ fontWeight: '700', color: '#10204D', fontSize: '1.15rem', marginBottom: '6px' }}>Betaal en ontvang het rapport</h2>
                <p style={{ color: '#475578', fontSize: '0.84rem', marginBottom: '16px', lineHeight: 1.6 }}>
                  Betaal éénmalig €59 via iDEAL voor <strong>{geselecteerdeVereniging.naam}</strong>, controlejaar <strong>{rapportBoekjaar}</strong>. Daarna kunt u het rapport genereren.
                </p>
                {heeftUploadsVoorRapportjaar && (
                  <details style={{ marginBottom: '14px' }}>
                    <summary style={{ color: '#475578', fontSize: '0.82rem', cursor: 'pointer' }}>Heeft u een actiecode?</summary>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginTop: '8px' }}>
                      <input
                        type="text"
                        aria-label="Actiecode"
                        value={kortingscode}
                        onChange={e => { setKortingscode(e.target.value.toUpperCase()); setKortingscodeError('') }}
                        placeholder="Actiecode"
                        style={{ padding: '10px 14px', borderRadius: '12px', border: kortingscodeError ? '1.5px solid #ef4444' : '1.5px solid #C7D6FF', fontSize: '0.88rem', fontFamily: 'Outfit, sans-serif', width: '220px', outline: 'none', background: 'white' }}
                      />
                    </div>
                    {kortingscodeError && <p style={{ color: '#ef4444', fontSize: '0.78rem', marginTop: '4px' }}>{kortingscodeError}</p>}
                  </details>
                )}
                {heeftUploadsVoorRapportjaar && (!klant?.naam?.trim() || !(geselecteerdeVereniging.adres && geselecteerdeVereniging.postcode && geselecteerdeVereniging.plaats)) && (
                  <div style={{ marginBottom: '14px', padding: '16px', background: '#F6F9FF', border: '1px solid #dbe3f5', borderRadius: '14px', maxWidth: '420px' }}>
                    <p style={{ margin: '0 0 10px', fontWeight: 700, color: '#10204D', fontSize: '0.88rem' }}>Nog nodig voor uw factuur</p>
                    {!klant?.naam?.trim() && (
                      <input value={factuurNaam} onChange={e => { setFactuurNaam(e.target.value); setFactuurError('') }} placeholder="Uw voor- en achternaam" autoComplete="name" style={{ ...inp, marginBottom: '8px' }} />
                    )}
                    {!(geselecteerdeVereniging.adres && geselecteerdeVereniging.postcode && geselecteerdeVereniging.plaats) && (
                      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 1fr)', gap: '8px' }}>
                        <input value={factuurPostcode} onChange={e => { setFactuurPostcode(e.target.value); setFactuurError('') }} placeholder="Postcode vereniging" maxLength={7} style={inp} />
                        <input value={factuurHuisnummer} onChange={e => { setFactuurHuisnummer(e.target.value); setFactuurError('') }} placeholder="Nr" style={inp} />
                      </div>
                    )}
                  </div>
                )}
                {factuurError && <p style={{ color: '#ef4444', fontSize: '0.84rem', marginBottom: '12px', fontWeight: 700 }}>{factuurError}</p>}
                <button onClick={handleBetaal} disabled={betaalLoading || !heeftUploadsVoorRapportjaar} style={{ background: !heeftUploadsVoorRapportjaar ? '#94a3b8' : '#2F5BFF', color: 'white', padding: '15px 30px', borderRadius: '14px', border: 'none', fontSize: '0.84rem', fontWeight: '700', cursor: !heeftUploadsVoorRapportjaar ? 'not-allowed' : 'pointer', fontFamily: 'Outfit, sans-serif', boxShadow: !heeftUploadsVoorRapportjaar ? 'none' : '0 12px 24px rgba(47,91,255,0.2)' }}>
                  {betaalLoading ? 'Laden...' : !heeftUploadsVoorRapportjaar ? `Upload eerst bestanden voor ${rapportBoekjaar}` : 'Betaal €59 via iDEAL'}
                </button>
              </div>
            ) : (
              <div id="stap4" style={{ background: 'white', borderRadius: '16px', padding: '22px', border: `2px solid ${huidigJaarGegenereerd ? 'transparent' : '#2F5BFF'}`, marginBottom: '22px', boxShadow: huidigJaarGegenereerd ? 'none' : '0 2px 12px rgba(47,91,255,0.08)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                      <div style={{ width: '32px', height: '32px', borderRadius: '999px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: huidigJaarGegenereerd ? '#16a34a' : '#2F5BFF', color: 'white', fontWeight: '700', fontSize: '0.95rem', flexShrink: 0 }}>
                        {huidigJaarGegenereerd ? '✓' : '4'}
                      </div>
                      <div>
                        <span style={{ color: huidigJaarGegenereerd ? '#166534' : '#2F5BFF', fontSize: '0.82rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Stap 4</span>
                        {!huidigJaarGegenereerd && <span style={{ background: '#DBE6FF', color: '#2448D8', fontSize: '0.72rem', fontWeight: '700', padding: '3px 10px', borderRadius: '999px', marginLeft: '8px' }}>Aan de beurt</span>}
                        {huidigJaarGegenereerd && <span style={{ background: '#dcfce7', color: '#166534', fontSize: '0.72rem', fontWeight: '700', padding: '3px 10px', borderRadius: '999px', marginLeft: '8px' }}>Rapport klaar!</span>}
                      </div>
                    </div>
                    <h2 style={{ fontWeight: '700', color: '#10204D', fontSize: '1.15rem', margin: 0 }}>{huidigJaarGegenereerd ? 'Rapport beschikbaar' : 'Genereer uw rapport'}</h2>
                    <p style={{ color: '#475578', margin: '6px 0 0', fontSize: '0.84rem' }}>{rapportLoading ? `Rapport wordt gegenereerd — dit duurt circa 3–5 minuten. Sluit dit venster niet.` : huidigJaarGegenereerd ? `Gegenereerd op ${new Date(huidigRapport!.gegenereerd_op!).toLocaleDateString('nl-NL')} om ${new Date(huidigRapport!.gegenereerd_op!).toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' })}` : `Uw bestanden staan klaar. Klik op "Genereer rapport" om te starten — dit duurt circa 3–5 minuten.`}</p>
                  </div>
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                    {huidigJaarGegenereerd && (
                      <button onClick={() => { setToonRapport(true); window.scrollTo(0, 0) }} style={{ background: 'white', color: '#166534', padding: '10px 18px', borderRadius: '10px', border: '1.5px solid #86efac', fontSize: '0.84rem', fontWeight: '700', cursor: 'pointer', fontFamily: 'Outfit, sans-serif' }}>Bekijk rapport</button>
                    )}
                    <button onClick={() => setBevestigDeleteRapport({ boekjaar: rapportBoekjaar, vereniging_id: geselecteerdeVereniging?.id || null })} style={{ background: 'white', border: '1.5px solid #fecaca', color: '#ef4444', padding: '10px 12px', borderRadius: '10px', cursor: 'pointer', fontSize: '0.85rem' }} title="Boekjaar verwijderen">Verwijderen</button>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                      <button onClick={handleGenereerRapport} disabled={rapportLoading} style={{ background: '#16a34a', color: 'white', padding: '10px 20px', borderRadius: '10px', border: 'none', fontSize: '0.84rem', fontWeight: '700', cursor: rapportLoading ? 'not-allowed' : 'pointer', fontFamily: 'Outfit, sans-serif' }}>
                        {rapportLoading ? 'Genereren...' : huidigJaarGegenereerd ? 'Vernieuwen' : 'Genereer rapport'}
                      </button>
                      {rapportLoading && (
                        <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Dit kan 1–3 minuten duren...</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {rapportError && <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '10px', padding: '12px 16px', marginBottom: '16px', fontSize: '0.84rem', color: '#92400e', fontWeight: '600' }}>{rapportError}</div>}
            {error && <p style={{ color: '#ef4444', marginBottom: '16px', fontSize: '0.84rem', fontWeight: '700' }}>{error}</p>}

            <div style={{ background: '#fffbeb', borderRadius: '16px', padding: '16px 20px', border: '1px solid #fde68a', marginTop: '8px' }}>
              <p style={{ margin: 0, fontSize: '0.78rem', color: '#92400e', lineHeight: 1.6 }}>
                <strong>Disclaimer:</strong> Het kascontrolerapport is een hulpmiddel voor de kascommissie en wordt opgesteld op basis van de door u aangeleverde documenten. Wij adviseren de kascontroleur om het rapport te gebruiken als ondersteuning bij zijn of haar eigen controle en de bevindingen zelf te verifiëren. Slimme Kascontrole is niet aansprakelijk voor eventuele fouten of beslissingen op basis van het rapport. De verantwoordelijkheid voor de kascontrole blijft bij de kascommissie. Zie ook onze <a href="/voorwaarden" style={{ color: '#92400e' }}>algemene voorwaarden</a>.
              </p>
            </div>
          </>
        )}
      </div>
    </main>
  )
}
