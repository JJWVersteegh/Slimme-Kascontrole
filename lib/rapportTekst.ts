// Gedeelde hulpfuncties voor het rapport op het scherm en in de PDF

// Het model zet soms alleen het label op een regel ("[KRITISCH]") en de tekst eronder.
// Dan voegen we die twee samen, anders blijft het gekleurde blok leeg.
export function voegLabelsSamen(tekst: string): string[] {
  const regels = tekst.split('\n')
  const uit: string[] = []
  const alleenLabel = /^[-•*\s]*(\[(?:KRITISCH|AKKOORD|AANDACHTSPUNT:[^\]]*)\])[\s*:]*$/i
  for (let i = 0; i < regels.length; i++) {
    const m = regels[i].trim().match(alleenLabel)
    if (!m) { uit.push(regels[i]); continue }
    let j = i + 1
    while (j < regels.length && !regels[j].trim()) j++
    const volgende = (regels[j] || '').trim()
    if (volgende && !/^(#|\||---|[-•*\s]*\[)/.test(volgende)) {
      uit.push(`${m[1]} ${volgende}`)
      i = j
    } else uit.push(m[1])
  }
  return uit
}

// Tekst voor een Kritisch- of Akkoordblok: zonder opsommingsteken, label en losse sterretjes
export function bloktekst(regel: string, label: RegExp): string {
  let t = regel.replace(/^[-•*]\s+/, '').replace(label, '').replace(/\*{4}/g, '').trim()
  if ((t.match(/\*\*/g)?.length ?? 0) % 2 === 1) t = t.replace('**', '')
  return t.trim()
}

// "[AANDACHTSPUNT: kopje] toelichting": kopje vet, toelichting erachter
export function aandachtstekst(regel: string): string | null {
  const zonderTeken = regel.replace(/^[-•*]\s+/, '').replace(/^\*\*(?=\[AANDACHT)/i, '')
  if (!zonderTeken.startsWith('[AANDACHTSPUNT:') && !regel.includes('[AANDACHT]')) return null
  const delen = zonderTeken.match(/^\[AANDACHTSPUNT:\s*([^\]]*)\]\s*(.*)$/i)
  if (!delen) return bloktekst(zonderTeken, /\[AANDACHT\]/gi)
  const kop = delen[1].replace(/\*\*/g, '')
  const rest = delen[2].replace(/^\*\*\s*/, '')
  return rest ? `**${kop.charAt(0).toUpperCase()}${kop.slice(1)}** — ${rest}` : kop
}

export function isNumericCell(text: string): boolean {
  const t = text.replace(/\*\*/g, '').trim()
  // De hele cel moet een getal zijn: een berekening of een sectienummer (3.1) blijft links
  if (/^\d{1,2}\.\d$/.test(t)) return false
  return /^[+\-−]?\s*(€\s*)?[+\-−]?\d[\d.,]*\s*%?$/.test(t) || t === '–' || t === '-'
}
