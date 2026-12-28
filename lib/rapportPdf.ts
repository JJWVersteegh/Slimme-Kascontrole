// Bouwt van de rapporttekst een echt PDF-bestand (pdfmake)
import { voegLabelsSamen, bloktekst, aandachtstekst, isNumericCell } from './rapportTekst'

export type PdfKop = { vereniging: string; boekjaar: string; gegenereerd?: string; voorbeeld?: boolean }

const DONKER = '#10204D', MARINE = '#1B2F6E', BLAUW = '#2F5BFF', GRIJS = '#64748b'

// Een statuscel met alleen een vinkje of kruisje zou leeg worden: dan schrijven we het woord uit
const STATUS: [RegExp, string][] = [[/^[✓✔✅]\uFE0F?(?=\s*(\(|$))/u, 'In orde'], [/^[✗✘❌]\uFE0F?(?=\s*(\(|$))/u, 'Niet in orde'], [/^⚠\uFE0F?(?=\s*(\(|$))/u, 'Let op']]
const status = (t: string) => STATUS.reduce((s, [teken, woord]) => s.replace(teken, woord), t.trim())

// Tekens die niet in het lettertype van de PDF zitten
const schoon = (t: string) => status(t).replace(/→/g, '->').replace(/[^\t\n\x20-\x7E\u00A0-\u024F\u2010-\u2027\u2030-\u203A\u20AC\u2122\u2212\u2264\u2265]/gu, '').replace(/ {2,}/g, ' ').trim()

// Hetzelfde logo als op het scherm (zie mijn-omgeving)
const LOGO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 44"><rect width="44" height="44" rx="10" fill="${BLAUW}"/><g transform="translate(10 10) scale(1.0909)"><polyline points="3,12 9,18 19,6" fill="none" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="18.5" cy="17" r="2.4" fill="#5EEAD4"/></g></svg>`

function inline(t: string): any[] {
  return schoon(t).split(/(\*\*[^*]+\*\*|\*[^*]+\*)/).filter(Boolean).map(d =>
    d.startsWith('**') ? { text: d.slice(2, -2), bold: true }
      : d.startsWith('*') && d.endsWith('*') && d.length > 1 ? { text: d.slice(1, -1), italics: true }
        : { text: d })
}

function blok(titel: string, tekst: string, rand: string, vlak: string): any {
  return {
    unbreakable: true,
    margin: [0, 4, 0, 8],
    table: { widths: ['*'], body: [[{ stack: [{ text: titel, bold: true, color: rand, margin: [0, 0, 0, 3] }, { text: inline(tekst) }], fillColor: vlak }]] },
    layout: {
      hLineWidth: () => 0,
      vLineWidth: (i: number) => (i === 0 ? 3 : 0),
      vLineColor: () => rand,
      paddingLeft: () => 10, paddingRight: () => 10, paddingTop: () => 7, paddingBottom: () => 7,
    },
  }
}

function tabel(rijen: string[][]): any {
  const [koppen, ...data] = rijen
  const kolommen = koppen.map((_, i) => data.map(r => schoon(r[i] || '').replace(/\*\*/g, '')))
  const rechts = kolommen.map(k => {
    const gevuld = k.filter(Boolean)
    const getallen = gevuld.filter(isNumericCell).length
    return getallen > 0 && getallen >= gevuld.length * 0.5
  })
  const smal = kolommen.map((k, i) => rechts[i] || k.every(c => c.length <= 12))
  if (smal.every(Boolean)) smal[0] = false
  const cel = (t: string, i: number, extra: object) => ({ text: inline(t), alignment: rechts[i] ? 'right' : 'left', noWrap: rechts[i] && koppen.length <= 4, ...extra })
  return {
    margin: [0, 4, 0, 10],
    fontSize: koppen.length > 4 ? 8 : 9,
    table: {
      headerRows: 1,
      dontBreakRows: true,
      keepWithHeaderRows: 1,
      widths: smal.map(s => (s ? 'auto' : '*')),
      body: [
        koppen.map((k, i) => cel(k, i, { bold: true, color: 'white', fillColor: MARINE })),
        ...data.map((r, n) => koppen.map((_, i) => cel(r[i] || '', i, { fillColor: n % 2 ? '#F6F9FF' : null }))),
      ],
    },
    layout: {
      hLineWidth: (i: number) => (i < 2 ? 0 : 0.5),
      vLineWidth: () => 0,
      hLineColor: () => '#e2e8f0',
      paddingTop: () => 4, paddingBottom: () => 4,
    },
  }
}

export function rapportDocument(tekst: string, kop: PdfKop): any {
  const inhoud: any[] = [
    {
      columns: [
        { width: '*', text: '' },
        { width: 30, svg: LOGO, fit: [30, 30] },
        { width: 'auto', text: [{ text: 'slimme' }, { text: 'kascontrole.nl', color: BLAUW }], bold: true, fontSize: 13, margin: [0, 7, 0, 0] },
        { width: '*', text: '' },
      ],
      columnGap: 8,
    },
    { text: 'KASCOMMISSIE RAPPORT', fontSize: 18, bold: true, alignment: 'center', margin: [0, 14, 0, 4] },
    { text: `${kop.vereniging} · Controlejaar ${kop.boekjaar}`, color: GRIJS, alignment: 'center' },
    ...(kop.gegenereerd ? [{ text: kop.gegenereerd, color: GRIJS, fontSize: 8, alignment: 'center', margin: [0, 2, 0, 0] }] : []),
    { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 515, y2: 0, lineWidth: 2, lineColor: BLAUW }], margin: [0, 12, 0, 14] },
  ]
  let rijen: string[][] = []
  const sluitTabel = () => { if (rijen.length) inhoud.push(tabel(rijen)); rijen = [] }
  const kopregel = (t: string, stijl: string) => ({ text: schoon(t.replace(/\*\*/g, '')), style: stijl, headlineLevel: 1 })

  for (const regel of voegLabelsSamen(tekst)) {
    const t = regel.trim()
    if (t.startsWith('|')) {
      if (!/^\|[-\s:|]+\|$/.test(t)) rijen.push(t.split('|').slice(1, -1).map(c => c.trim()))
      continue
    }
    sluitTabel()
    if (!t || t === '---') continue
    const aandacht = aandachtstekst(t)
    if (t.includes('[KRITISCH]')) inhoud.push(blok('Kritisch — vereist actie vóór goedkeuring', bloktekst(t, /\[KRITISCH\]/gi), '#dc2626', '#fef2f2'))
    else if (aandacht !== null) inhoud.push(blok('Aandachtspunt', aandacht, '#b45309', '#fffbeb'))
    else if (t.includes('[AKKOORD]')) inhoud.push(blok('Akkoord', bloktekst(t, /\[AKKOORD\]/gi), '#15803d', '#f0fdf4'))
    else if (t.startsWith('### ')) inhoud.push(kopregel(t.slice(4), 'h3'))
    else if (t.startsWith('## ')) inhoud.push(kopregel(t.slice(3), 'h2'))
    else if (t.startsWith('# ')) inhoud.push(kopregel(t.slice(2), 'h1'))
    else if (/^[-*] /.test(t)) inhoud.push({ columns: [{ width: 10, text: '•', color: BLAUW, bold: true }, { width: '*', text: inline(t.slice(2)) }], margin: [6, 1, 0, 1] })
    else if (/^\d+\. /.test(t)) inhoud.push({ columns: [{ width: 18, text: t.match(/^\d+\./)![0], color: BLAUW, bold: true }, { width: '*', text: inline(t.replace(/^\d+\. /, '')) }], margin: [6, 1, 0, 1] })
    else if (/^\*\*[^*]+\*\*:?$/.test(t)) inhoud.push(kopregel(t, 'h3'))
    else inhoud.push({ text: inline(t), margin: [0, 2, 0, 4] })
  }
  sluitTabel()

  return {
    pageSize: 'A4',
    pageMargins: [40, 40, 40, 50],
    info: { title: `Kascontrolerapport ${kop.boekjaar} - ${kop.vereniging}` },
    content: inhoud,
    defaultStyle: { fontSize: 10, lineHeight: 1.25, color: DONKER },
    styles: {
      h1: { fontSize: 14, bold: true, color: MARINE, margin: [0, 8, 0, 8] },
      h2: { fontSize: 12.5, bold: true, color: MARINE, margin: [0, 14, 0, 6] },
      h3: { fontSize: 11, bold: true, margin: [0, 8, 0, 4] },
    },
    // Een kopje nooit los onderaan een pagina
    pageBreakBefore: (node: any, hulp: any) => node.headlineLevel === 1 && node.startPosition.top > node.startPosition.pageInnerHeight * 0.85 && hulp.getFollowingNodesOnPage().length < 12,
    footer: (pagina: number, totaal: number) => ({
      columns: [{ text: kop.voorbeeld ? 'Voorbeeldrapport met fictieve gegevens · slimmekascontrole.nl' : 'Vertrouwelijk · slimmekascontrole.nl' }, { text: `Pagina ${pagina} van ${totaal}`, alignment: 'right' }],
      color: GRIJS, fontSize: 8, margin: [40, 18, 40, 0],
    }),
  }
}

export async function downloadRapportPdf(tekst: string, kop: PdfKop) {
  const pdfMake: any = (await import('pdfmake/build/pdfmake')).default
  const lettertypen: any = await import('pdfmake/build/vfs_fonts')
  pdfMake.addVirtualFileSystem(lettertypen.default ?? lettertypen)
  await pdfMake.createPdf(rapportDocument(tekst, kop)).download(`Kascontrolerapport-${kop.boekjaar}.pdf`)
}
