'use client'
import React from 'react'

function formatInline(text: string): string {
  return text
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
}

function formatCell(text: string): string {
  const formatted = formatInline(text.trim())
  if (text.includes('✓') && !text.includes('✗')) return `<span style="color:#16a34a;font-weight:600">${formatted}</span>`
  if (text.includes('✗')) return `<span style="color:#dc2626;font-weight:600">${formatted}</span>`
  if (/^[−\-]\s*€/.test(text.trim())) return `<span style="color:#dc2626">${formatted}</span>`
  if (/^\+\s*€/.test(text.trim())) return `<span style="color:#16a34a">${formatted}</span>`
  return formatted
}

function isNumericCell(text: string): boolean {
  const t = text.replace(/\*\*/g, '').trim()
  // Bedragen met €, percentages, of puur numerieke waarden (met punt/komma)
  // De hele cel moet een getal zijn: een berekening of een sectienummer (3.1) blijft links
  if (/^\d{1,2}\.\d$/.test(t)) return false
  return /^[+\-−]?\s*(€\s*)?[+\-−]?\d[\d.,]*\s*%?$/.test(t) || t === '–' || t === '-'
}

// Tekst voor een Kritisch- of Akkoordblok: zonder opsommingsteken, label en losse sterretjes
function bloktekst(regel: string, label: RegExp): string {
  let t = regel.replace(/^[-•*]\s+/, '').replace(label, '').replace(/\*{4}/g, '').trim()
  if ((t.match(/\*\*/g)?.length ?? 0) % 2 === 1) t = t.replace('**', '')
  return t.trim()
}

function parseTableRow(line: string): string[] {
  return line.split('|').filter((_, idx, arr) => idx > 0 && idx < arr.length - 1)
}

function isSeparatorRow(line: string): boolean {
  return /^\s*\|[-\s:|]+\|\s*$/.test(line)
}

export function RapportRenderer({ tekst }: { tekst: string }) {
  const printStyles = `@media print {
    @page { size: A4 portrait; margin: 10mm; }
    body { font-size: 10pt; line-height: 1.6; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    p { margin-bottom: 5pt !important; }
    .rapport-li { margin: 4pt 0 !important; }
    .rapport-table-wrapper { overflow: visible !important; width: 100% !important; }
    .rapport-table { width: 100% !important; font-size: 8pt !important; table-layout: fixed !important; }
    .rapport-table th { white-space: normal !important; min-width: unset !important; word-break: break-word; padding: 4px 6px !important; font-size: 8pt !important; }
    .rapport-table td { white-space: normal !important; min-width: unset !important; word-break: break-word; padding: 4px 6px !important; font-size: 8pt !important; }
    h1, h2, h3 { page-break-after: avoid !important; break-after: avoid !important; }
    .rapport-kop { page-break-after: avoid !important; break-after: avoid !important; }
    hr { display: none !important; }
    h1 + *, h2 + *, h3 + * { page-break-before: avoid !important; break-before: avoid !important; }
    tr { page-break-inside: avoid; }
    .rapport-box { page-break-inside: avoid; }
  }`
  const lines = tekst.split('\n')
  const elements: React.ReactNode[] = []
  let tableRows: string[][] = []
  let inTable = false
  let keyCounter = 0
  const k = () => keyCounter++

  function flushTable() {
    if (tableRows.length < 1) { tableRows = []; inTable = false; return }
    const headers = tableRows[0]
    const dataRows = tableRows.slice(1)
    const colCount = headers.length

    // Bepaal uitlijning per kolom op basis van datawaarden (niet headers)
    const colAlign: ('left' | 'right')[] = Array.from({ length: colCount }, (_, ci) => {
      const dataCells = dataRows.map(r => (r[ci] || '').trim()).filter(Boolean)
      const numericCount = dataCells.filter(isNumericCell).length
      // Rechts uitlijnen als >50% van de datawaarden numeriek zijn
      return numericCount > 0 && numericCount >= dataCells.length * 0.5 ? 'right' : 'left'
    })

    // Bepaal min-breedte per kolom
    const colMinWidth = colAlign.map(a => a === 'right' ? '110px' : undefined)

    elements.push(
      <div key={k()} className='rapport-table-wrapper' style={{ overflowX: 'auto', margin: '16px 0' }}>
        <table className="rapport-table" style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem', borderRadius: '8px', overflow: 'hidden' }}>
          <thead>
            <tr style={{ background: '#1B2F6E' }}>
              {headers.map((h, j) => (
                <th key={j} style={{ padding: '10px 14px', textAlign: colAlign[j] ?? 'left', fontWeight: '600', color: 'white', whiteSpace: 'nowrap', minWidth: colMinWidth[j], fontFamily: 'Outfit, sans-serif' }}
                  dangerouslySetInnerHTML={{ __html: formatInline(h.trim()) }} />
              ))}
            </tr>
          </thead>
          <tbody>
            {dataRows.map((row, ri) => (
              <tr key={ri} style={{ background: ri % 2 === 0 ? 'white' : '#F6F9FF', borderBottom: '1px solid #e2e8f0' }}>
                {row.map((cell, ci) => {
                  const align = colAlign[ci] ?? 'left'
                  return (
                    <td key={ci} style={{ padding: '9px 14px', color: '#10204D', verticalAlign: 'top', textAlign: align, whiteSpace: align === 'right' ? 'nowrap' : 'normal', minWidth: colMinWidth[ci] }}
                      dangerouslySetInnerHTML={{ __html: formatCell(cell.trim()) }} />
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
    tableRows = []
    inTable = false
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const trimmed = line.trim()

    // Table
    if (trimmed.startsWith('|')) {
      inTable = true
      if (!isSeparatorRow(trimmed)) {
        tableRows.push(parseTableRow(trimmed))
      }
      continue
    } else if (inTable) {
      flushTable()
    }

    // Kritisch box
    if (trimmed.includes('[KRITISCH]') || (trimmed.toUpperCase().startsWith('KRITISCH') && trimmed.includes('—'))) {
      elements.push(
        <div key={k()} className='rapport-box' style={{ background: '#fef2f2', border: '1px solid #fca5a5', borderLeft: '4px solid #dc2626', borderRadius: '0 8px 8px 0', padding: '16px 20px', margin: '16px 0' }}>
          <div style={{ fontWeight: '700', color: '#dc2626', marginBottom: '6px', fontSize: '0.9rem' }}>Kritisch — vereist actie vóór goedkeuring</div>
          <div style={{ fontSize: '0.88rem', color: '#10204D' }} dangerouslySetInnerHTML={{ __html: formatInline(bloktekst(trimmed, /\[KRITISCH\]/gi)) }} />
        </div>
      )
      continue
    }

    // Aandachtspunt box
    const zonderTeken = trimmed.replace(/^[-•*]\s+/, '').replace(/^\*\*(?=\[AANDACHT)/i, '')
    if (zonderTeken.startsWith('[AANDACHTSPUNT:') || trimmed.includes('[AANDACHT]')) {
      // "[AANDACHTSPUNT: kopje] toelichting": kopje vet, toelichting erachter
      const delen = zonderTeken.match(/^\[AANDACHTSPUNT:\s*([^\]]*)\]\s*(.*)$/i)
      const text = !delen
        ? bloktekst(zonderTeken, /\[AANDACHT\]/gi)
        : delen[2].replace(/^\*\*\s*/, '') ? `**${delen[1].replace(/\*\*/g, '')}** — ${delen[2].replace(/^\*\*\s*/, '')}` : delen[1]
      elements.push(
        <div key={k()} className='rapport-box' style={{ background: '#fffbeb', border: '1px solid #fcd34d', borderLeft: '4px solid #f59e0b', borderRadius: '0 8px 8px 0', padding: '16px 20px', margin: '12px 0' }}>
          <div style={{ fontWeight: '700', color: '#92400e', marginBottom: '6px', fontSize: '0.9rem' }}>Aandachtspunt</div>
          <div style={{ fontSize: '0.88rem', color: '#10204D' }} dangerouslySetInnerHTML={{ __html: formatInline(text) }} />
        </div>
      )
      continue
    }

    // Akkoord box
    if (trimmed.includes('[AKKOORD]')) {
      elements.push(
        <div key={k()} className='rapport-box' style={{ background: '#f0fdf4', border: '1px solid #86efac', borderLeft: '4px solid #16a34a', borderRadius: '0 8px 8px 0', padding: '14px 18px', margin: '10px 0' }}>
          <div style={{ fontWeight: '700', color: '#166534', fontSize: '0.9rem' }}>✓ Akkoord</div>
          <div style={{ fontSize: '0.88rem', color: '#10204D', marginTop: '4px' }} dangerouslySetInnerHTML={{ __html: formatInline(bloktekst(trimmed, /\[AKKOORD\]/gi)) }} />
        </div>
      )
      continue
    }

    // Advies/voorwaardelijk box - alleen als de regel begint met het advies keyword
    if (trimmed.startsWith('📋') || trimmed.startsWith('[ADVIES]') || (trimmed.toUpperCase().startsWith('ADVIES') && trimmed.includes('KASCOMMISSIE'))) {
      elements.push(
        <div key={k()} className='rapport-box' style={{ background: '#EAF1FF', border: '2px solid #2F5BFF', borderRadius: '8px', padding: '18px 22px', margin: '20px 0' }}>
          <div style={{ fontWeight: '700', color: '#2448D8', fontSize: '0.95rem', marginBottom: '8px' }}>Advies kascommissie</div>
          <div style={{ fontSize: '0.9rem', color: '#10204D', lineHeight: 1.7 }} dangerouslySetInnerHTML={{ __html: formatInline(trimmed.replace(/^📋\s*/, '').replace(/^\[ADVIES\]\s*/i, '')) }} />
        </div>
      )
      continue
    }

    // H1
    if (trimmed.startsWith('# ')) {
      elements.push(<h1 key={k()} style={{ fontFamily: 'Outfit, sans-serif', fontSize: '1.25rem', fontWeight: '800', color: '#1B2F6E', marginTop: '32px', marginBottom: '12px', borderBottom: '2px solid #2F5BFF', paddingBottom: '8px' }}>{trimmed.slice(2)}</h1>)
      continue
    }

    // H2
    if (trimmed.startsWith('## ')) {
      elements.push(<h2 key={k()} style={{ fontFamily: 'Outfit, sans-serif', fontSize: '1.05rem', fontWeight: '700', color: '#1B2F6E', marginTop: '28px', marginBottom: '8px' }}>{trimmed.slice(3)}</h2>)
      continue
    }

    // H3
    if (trimmed.startsWith('### ')) {
      elements.push(<h3 key={k()} style={{ fontFamily: 'Outfit, sans-serif', fontSize: '0.95rem', fontWeight: '700', color: '#10204D', marginTop: '20px', marginBottom: '6px' }}>{trimmed.slice(4)}</h3>)
      continue
    }

    // HR
    if (trimmed === '---') {
      elements.push(<hr key={k()} style={{ border: 'none', borderTop: '1px solid #e2e8f0', margin: '24px 0' }} />)
      continue
    }

    // Bullet list
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      elements.push(
        <div key={k()} className="rapport-li" style={{ display: 'flex', gap: '8px', margin: '3px 0', paddingLeft: '8px' }}>
          <span style={{ color: '#2F5BFF', flexShrink: 0, fontWeight: '700' }}>•</span>
          <span dangerouslySetInnerHTML={{ __html: formatInline(trimmed.slice(2)) }} />
        </div>
      )
      continue
    }

    // Numbered list
    if (/^\d+\./.test(trimmed)) {
      const num = trimmed.match(/^\d+/)?.[0]
      elements.push(
        <div key={k()} className="rapport-li" style={{ display: 'flex', gap: '8px', margin: '3px 0', paddingLeft: '8px' }}>
          <span style={{ color: '#2F5BFF', fontWeight: '700', flexShrink: 0, minWidth: '20px' }}>{num}.</span>
          <span dangerouslySetInnerHTML={{ __html: formatInline(trimmed.replace(/^\d+\.\s/, '')) }} />
        </div>
      )
      continue
    }

    // Empty line
    if (trimmed === '') {
      elements.push(<div key={k()} style={{ height: '6px' }} />)
      continue
    }

    // Italic line
    if (trimmed.startsWith('*') && trimmed.endsWith('*') && !trimmed.startsWith('**')) {
      elements.push(<p key={k()} style={{ fontStyle: 'italic', color: '#475578', fontSize: '0.85rem', margin: '4px 0' }}>{trimmed.replace(/\*/g, '')}</p>)
      continue
    }

    // Normal paragraph; een regel die alleen uit vette tekst bestaat is een tussenkopje
    elements.push(<p key={k()} className={/^\*\*[^*]+\*\*:?$/.test(trimmed) ? 'rapport-kop' : undefined} style={{ margin: '4px 0', color: '#10204D', lineHeight: 1.7 }} dangerouslySetInnerHTML={{ __html: formatInline(trimmed) }} />)
  }

  if (inTable) flushTable()

  return <><style>{printStyles}</style>{elements}</>
}
