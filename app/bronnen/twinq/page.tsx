import type { Metadata } from 'next'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'

export const metadata: Metadata = {
  title: 'Twinq exporteren voor kascontrole',
  description: 'Exporteer uw Twinq-bestanden en upload ze voor uw kascontrolerapport. Stap-voor-stap uitleg.',
  alternates: { canonical: '/bronnen/twinq' },
}

export default function TwinqBron() {
  return (
    <main style={{ minHeight: '100vh', paddingTop: '72px', background: '#F6F9FF', fontFamily: 'Outfit, sans-serif' }}>
      <style>{`
        .site-nav { box-sizing: border-box; width: 100%; }
        @media (max-width: 900px) {
          .site-nav { padding: 0 20px !important; }
        }
        @media (max-width: 500px) {
          .site-nav { padding: 0 16px !important; }
        }
      `}</style>

      {/* Nav */}
      <Navbar links={[{ href: '/', label: '← Terug naar home' }]} />

      <div style={{ maxWidth: '860px', margin: '0 auto', padding: '64px 24px' }}>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '12px' }}>
          <img src="/twinq-logo.jpg" alt="Twinq" style={{ height: '40px', objectFit: 'contain' }}/>
        </div>
        <h1 style={{ fontFamily: 'Outfit, sans-serif', fontSize: '2.2rem', fontWeight: '700', color: '#10204D', marginBottom: '12px' }}>Bestanden exporteren uit Twinq</h1>
        <p style={{ color: '#475578', fontSize: '1rem', lineHeight: 1.7, marginBottom: '48px', maxWidth: '640px' }}>
          Twinq bevat alle financiële informatie die nodig is voor een volledige kascontrole. Hieronder leggen we stap voor stap uit welke bestanden u moet downloaden en hoe.
        </p>

        {/* Wat heeft u nodig */}
        <div style={{ background: '#EAF1FF', borderRadius: '16px', padding: '28px', marginBottom: '40px', border: '1px solid #C7D6FF' }}>
          <h2 style={{ fontWeight: '700', color: '#1B2F6E', fontSize: '1rem', marginBottom: '16px' }}>Wat heeft u nodig uit Twinq?</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            {[
              '✓ Winst- en verliesrekening (P&L)',
              '✓ Balans',
              '✓ Bankmutaties / bankafschriften',
              '✓ Inkoopfacturen',
              '✓ Verkoopfacturen',
              '✓ Debiteuren overzicht',
              '✓ Crediteuren overzicht',
              '✓ Werkelijk vs. begroot',
            ].map((item, i) => (
              <div key={i} style={{ fontSize: '0.88rem', color: '#1B2F6E', fontWeight: '500' }}>{item}</div>
            ))}
          </div>
          <div style={{ marginTop: '16px', borderTop: '1px solid #C7D6FF', paddingTop: '14px', display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
            <div>
              <div style={{ fontSize: '0.88rem', color: '#1B2F6E', fontWeight: '700', marginBottom: '4px' }}>Optioneel: MJOP (Meerjarenonderhoudsplan)</div>
              <div style={{ fontSize: '0.83rem', color: '#3b5a9a', lineHeight: 1.6 }}>
                Heeft uw VvE een MJOP? Upload dit als PDF via de aparte MJOP-sectie in uw omgeving. Wij analyseren dan de geplande onderhoudskosten per jaar, vergelijken deze met de huidige reserveringen en geven een concreet advies: is de VvE-bijdrage toereikend, en zo niet — met hoeveel per jaar moet deze omhoog?
              </div>
            </div>
          </div>
        </div>

        {/* Screenshot Twinq menu */}
        <div style={{ marginBottom: '40px' }}>
          <p style={{ fontSize: '0.82rem', fontWeight: '600', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '10px' }}>Zo ziet het Financiën-menu eruit in Twinq</p>
          <img
            src="/twinq-financien-menu.png"
            alt="Twinq Financiën menu met exportmogelijkheden"
            style={{ width: '100%', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}
          />
          <p style={{ fontSize: '0.82rem', color: '#94a3b8', marginTop: '8px' }}>Via het menu <strong style={{ color: '#475578' }}>Financiën</strong> in Twinq vindt u alle benodigde exports voor de kascontrole.</p>
          <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '10px', padding: '16px 20px', marginTop: '16px' }}>
            <p style={{ fontSize: '0.88rem', color: '#166534', margin: '0 0 8px', fontWeight: '700' }}>Zo werkt het:</p>
            <ol style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <li style={{ fontSize: '0.88rem', color: '#166534', lineHeight: 1.6 }}>Stel bovenaan de periode in op het juiste boekjaar (bijv. <strong>jan-2025 – dec-2025</strong>)</li>
              <li style={{ fontSize: '0.88rem', color: '#166534', lineHeight: 1.6 }}>Klik op <strong>Gegevens Downloaden</strong> om het bestand op te slaan</li>
              <li style={{ fontSize: '0.88rem', color: '#166534', lineHeight: 1.6 }}>Sla elk bestand op in een aparte map per boekjaar op uw computer (bijv. <strong>Kascontrole 2025</strong>)</li>
              <li style={{ fontSize: '0.88rem', color: '#166534', lineHeight: 1.6 }}>Herhaal dit voor elk bestand uit het lijstje hieronder</li>
            </ol>
            <p style={{ fontSize: '0.88rem', color: '#166534', margin: '12px 0 0', lineHeight: 1.6, borderTop: '1px solid #bbf7d0', paddingTop: '12px' }}>
              <strong>Tip: lever zo veel mogelijk bestanden aan.</strong> Hoe meer u aanlevert, hoe vollediger en beter uw kascontrolerapport wordt. Denk naast de exports ook aan relevante documenten zoals PDF's van grote facturen, e-mails over betalingen, contracten, offertes of screenshots — alles wat context geeft bij de financiën van uw vereniging.
            </p>
          </div>
        </div>

        {/* Stappen */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

          {[
            {
              num: '1',
              titel: 'Winst- en verliesrekening (P&L)',
              uitleg: 'De P&L geeft een overzicht van alle inkomsten en uitgaven over het boekjaar. Dit is het belangrijkste document voor de kascontrole.',
              stappen: [
                'Log in op uw Twinq dashboard',
                'Ga naar Financiën → Balans en resultaten',
                'Stel de periode in op het volledige boekjaar (1 jan – 31 dec)',
                'Klik op Exporteren → Excel of PDF',
                'Sla het bestand op als "PL_[jaar].xlsx"',
              ]
            },
            {
              num: '2',
              titel: 'Balans',
              uitleg: 'De balans toont de financiële positie op de laatste dag van het boekjaar: wat heeft de vereniging, en wat is ze verschuldigd.',
              stappen: [
                'Ga naar Financiën → Balans en resultaten',
                'Stel de peildatum in op 31 december van het boekjaar',
                'Klik op Exporteren → Excel of PDF',
                'Sla op als "Balans_[jaar].xlsx"',
              ]
            },
            {
              num: '3',
              titel: 'Bankmutaties',
              uitleg: 'Een volledig overzicht van alle bij- en afschrijvingen op de bankrekening. Hiermee controleren we of de saldi kloppen.',
              stappen: [
                'Ga naar Financiën → Geldstroom via de bank',
                'Selecteer alle bankrekeningen',
                'Stel de periode in op het volledige boekjaar',
                'Exporteer als Excel of CSV',
                'Sla op als "Bank_[jaar].xlsx"',
              ]
            },
            {
              num: '4',
              titel: 'Inkoopfacturen',
              uitleg: 'Alle facturen die de vereniging heeft ontvangen en betaald. Dit zijn de kosten van de vereniging.',
              stappen: [
                'Ga naar Financiën → Inkoopfacturen',
                'Filter op het boekjaar',
                'Exporteer het overzicht als Excel',
                'Tip: exporteer ook de PDF\'s van grote facturen (>€500) als bijlage',
              ]
            },
            {
              num: '5',
              titel: 'Verkoopfacturen',
              uitleg: 'Alle facturen die de vereniging heeft gestuurd (bijv. contributie, huur). Dit zijn de inkomsten.',
              stappen: [
                'Ga naar Financiën → Verkoopfacturen',
                'Filter op het boekjaar',
                'Exporteer als Excel',
              ]
            },
            {
              num: '6',
              titel: 'Debiteuren overzicht',
              uitleg: 'Wie moet de vereniging nog geld betalen? Dit overzicht toont openstaande vorderingen.',
              stappen: [
                'Ga naar Financiën → Debiteuren',
                'Exporteer het overzicht als Excel',
                'Sla op als "Debiteuren_[jaar].xlsx"',
              ]
            },
            {
              num: '7',
              titel: 'Crediteuren overzicht',
              uitleg: 'Aan wie moet de vereniging nog geld betalen? Dit overzicht toont openstaande schulden.',
              stappen: [
                'Ga naar Financiën → Crediteuren',
                'Exporteer als Excel',
                'Sla op als "Crediteuren_[jaar].xlsx"',
              ]
            },
            {
              num: '8',
              titel: 'Werkelijk vs. begroot',
              uitleg: 'Vergelijking van de werkelijke cijfers met de begroting. Hiermee zien we waar grote afwijkingen zijn.',
              stappen: [
                'Ga naar Financiën → Werkelijk t.o.v. begroting',
                'Selecteer het boekjaar',
                'Exporteer als Excel of PDF',
                'Sla op als "Begroting_vs_Werkelijk_[jaar].xlsx"',
              ]
            },
            {
              num: '9',
              titel: 'Grootboekkaarten (losse boekingen)',
              uitleg: 'Hiermee zien we waaruit een bedrag bestaat, bijvoorbeeld wat er van het reservefonds is afgeboekt. Zonder deze bestanden kan het rapport dat niet specificeren.',
              stappen: [
                'Ga naar Financiën → Grootboekrekeningen en kies het boekjaar',
                'Klik op de rekening van het reservefonds en klik op Gegevens downloaden',
                'Doe hetzelfde voor rekeningen met bedragen bij zowel Debet als Credit die u niet kunt verklaren, zoals algemene kosten',
              ]
            },
          ].map((item) => (
            <div key={item.num} style={{ background: 'white', borderRadius: '16px', padding: '28px', border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                <div style={{ width: '36px', height: '36px', background: '#2F5BFF', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: '700', fontSize: '0.9rem', flexShrink: 0 }}>{item.num}</div>
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontWeight: '700', color: '#10204D', fontSize: '1rem', marginBottom: '6px' }}>{item.titel}</h3>
                  <p style={{ color: '#475578', fontSize: '0.88rem', lineHeight: 1.6, marginBottom: '14px' }}>{item.uitleg}</p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {item.stappen.map((stap, i) => (
                      <div key={i} style={{ display: 'flex', gap: '10px', fontSize: '0.85rem', color: '#10204D' }}>
                        <span style={{ color: '#2F5BFF', fontWeight: '700', flexShrink: 0 }}>{i + 1}.</span>
                        <span>{stap}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>


        {/* MJOP tip */}
        <div style={{ background: '#EAF1FF', borderRadius: '16px', padding: '28px', border: '1px solid #C7D6FF', marginTop: '24px' }}>
          <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
            <div>
              <h3 style={{ fontWeight: '700', color: '#1B2F6E', fontSize: '1rem', marginBottom: '6px' }}>Optioneel: MJOP uploaden voor meerjarenanalyse</h3>
              <p style={{ color: '#1e40af', fontSize: '0.88rem', lineHeight: 1.6, marginBottom: '14px' }}>
                Heeft uw VvE een Meerjarenonderhoudsplan? Upload dit als PDF via de aparte <strong>MJOP-sectie</strong> in uw omgeving (los van de reguliere bestanden). Wij analyseren dan automatisch:
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '14px' }}>
                {[
                  'Welke onderhoudskosten staan gepland (dak, lift, gevel, etc.) en in welke jaren',
                  'Wat de totale benodigde jaarlijkse reservering is conform het MJOP',
                  'Of de huidige dotaties toereikend zijn',
                  'Met hoeveel de VvE-bijdrage per jaar omhoog moet als er een tekort is',
                ].map((punt, i) => (
                  <div key={i} style={{ display: 'flex', gap: '10px', fontSize: '0.85rem', color: '#1B2F6E' }}>
                    <span style={{ color: '#2F5BFF', fontWeight: '700', flexShrink: 0 }}>✓</span>
                    <span>{punt}</span>
                  </div>
                ))}
              </div>
              <p style={{ fontSize: '0.83rem', color: '#3b5a9a', lineHeight: 1.5 }}>
                Het MJOP wordt apart verwerkt en staat los van de financiële exports. U vindt de uploadoptie in stap 3 van uw Slimme Kascontrole omgeving.
              </p>
            </div>
          </div>
        </div>

        {/* Mappen tip */}
        <div style={{ background: '#fefce8', borderRadius: '12px', padding: '20px', margin: '32px 0', border: '1px solid #fde68a' }}>
          <p style={{ fontSize: '0.88rem', color: '#78350f', margin: '0 0 10px', lineHeight: 1.6 }}>
            <strong>Tip: organiseer uw bestanden per boekjaar</strong>
          </p>
          <p style={{ fontSize: '0.88rem', color: '#78350f', margin: '0 0 10px', lineHeight: 1.6 }}>
            Maak op uw computer een aparte map per boekjaar en sla alle gedownloade bestanden daarin op. Zo weet u precies welke bestanden bij welk jaar horen bij het uploaden.
          </p>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            {['2023', '2024', '2025'].map((map, i) => (
              <div key={i} style={{ background: '#fef9c3', border: '1px solid #fde68a', borderRadius: '6px', padding: '6px 14px', fontSize: '0.83rem', fontFamily: 'monospace', color: '#78350f' }}>{map}</div>
            ))}
          </div>
          <p style={{ fontSize: '0.83rem', color: '#92400e', margin: '10px 0 0', lineHeight: 1.5 }}>
            In onze tool selecteert u per upload het bijbehorende boekjaar — zo koppelt het systeem automatisch de juiste bestanden aan het juiste jaar.
          </p>
        </div>
        {/* CTA */}
        <div style={{ background: '#1B2F6E', borderRadius: '16px', padding: '32px', marginTop: '48px', textAlign: 'center' }}>
          <h2 style={{ color: 'white', fontSize: '1.3rem', fontWeight: '700', marginBottom: '10px' }}>Klaar met downloaden?</h2>
          <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.9rem', marginBottom: '24px' }}>Upload uw bestanden in uw Slimme Kascontrole omgeving en genereer uw rapport.</p>
          <a href="/mijn-omgeving" style={{ background: '#2F5BFF', color: 'white', padding: '13px 28px', borderRadius: '8px', textDecoration: 'none', fontWeight: '700', fontSize: '0.95rem' }}>Ga naar mijn omgeving →</a>
        </div>

      </div>

      <Footer />

    </main>
  )
}
