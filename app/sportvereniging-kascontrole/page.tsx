import type { Metadata } from 'next'
import InfoPagina from '@/components/InfoPagina'

export const metadata: Metadata = {
  title: 'Kascontrole Sportvereniging – Professioneel rapport voor uw club | €59',
  description: 'Kascontrole voor uw sportvereniging. Volledig gecontroleerd rapport in minuten. Eenmalig €59 incl. btw — geen abonnement. Klaar voor de ledenvergadering.',
  alternates: { canonical: '/sportvereniging-kascontrole' },
  openGraph: { title: 'Kascontrole Sportvereniging – Professioneel rapport voor uw club | €59', description: 'Kascontrole voor uw sportvereniging. Volledig gecontroleerd rapport in minuten. Eenmalig €59 incl. btw.', url: 'https://www.slimmekascontrole.nl/sportvereniging-kascontrole', images: [{ url: '/og-image.jpg', width: 1200, height: 630 }] },
  twitter: { card: 'summary_large_image', title: 'Kascontrole Sportvereniging – Professioneel rapport voor uw club | €59', images: ['/og-image.jpg'] },
}

export default function SportverenigingKascontrole() {
  return <InfoPagina html={html} />
}

const html = `
<section class="hero">
  <div class="hero-content">
    <div class="breadcrumb"><a href="/">Home</a> › Kascontrole Sportvereniging</div>
    <div class="hero-eyebrow">Voor elke sportvereniging in Nederland</div>
    <h1>Kascontrole voor uw sportvereniging — <em>in minuten klaar</em> voor €59</h1>
    <p class="hero-sub">Uw kascommissie heeft een professioneel rapport nodig voor de ledenvergadering. Met Slimme Kascontrole uploadt u de financiële stukken van uw club en ontvangt u direct een volledig gecontroleerd kascontrolerapport. Eenmalig €59 incl. btw — geen abonnement.</p>
    <a href="/registreer" class="btn-primary">Gratis account aanmaken</a>
    <a href="#hoe-het-werkt" class="btn-ghost">Bekijk hoe het werkt →</a>
  </div>
</section>

<section>
  <div class="container two-col">
    <div class="text-body">
      <p class="section-label">Waarom kascontrole?</p>
      <h2>Uw kascommissie verdient een <em>professioneel rapport</em></h2>
      <p>Bij de meeste sportverenigingen zijn de kascommissieleden enthousiaste vrijwilligers — geen accountants. Ze missen vaak de tijd en kennis om een grondige controle uit te voeren. Het resultaat: een globale check die meer vragen oproept dan antwoorden geeft op de ledenvergadering.</p>
      <p>Slimme Kascontrole loopt de inkomsten, uitgaven, contracten en abonnementen in uw stukken na. Het rapport is direct klaar voor de ledenvergadering.</p>
      <div class="callout">
        <strong>Tip voor sportverenigingen:</strong> Veel clubs hebben abonnementen en contracten (sporthal, materialen, verzekeringen) die al jaren doorlopen zonder dat iemand controleert of ze nog actueel en noodzakelijk zijn. Ons rapport signaleert dit automatisch.
      </div>
      <p>Of u nu een voetbalclub, tennisvereniging, zwemclub of een andere sportvereniging bent — Slimme Kascontrole werkt voor elke Nederlandse sportvereniging.</p>
    </div>
    <div>
      <div style="background:white;border:1px solid #dbe3f5;border-radius:16px;padding:28px;box-shadow:0 24px 60px rgba(47,91,255,.14);font-size:0.86rem;color:#475578;line-height:1.6">
          <div style="border-bottom:2px solid #10204D;padding-bottom:10px;margin-bottom:6px;color:#10204D"><strong style="display:block">Kascommissierapport</strong>VvE De Zonnehoek · Boekjaar 2026</div>
          <div style="display:flex;justify-content:space-between;gap:12px;padding:10px 0;border-bottom:1px solid #e2e8f0"><span>Banksaldi sluiten aan op de boekhouding</span><strong style="color:#166534">Akkoord</strong></div>
          <div style="display:flex;justify-content:space-between;gap:12px;padding:10px 0;border-bottom:1px solid #e2e8f0"><span>Klein onderhoud: € 7.410,60 tegen € 1.700,00 begroot</span><strong style="color:#92400e">Bespreken</strong></div>
          <div style="display:flex;justify-content:space-between;gap:12px;padding:10px 0"><span>Openstaande bijdragen: € 1.855,15</span><strong style="color:#92400e">Bespreken</strong></div>
          <div style="font-size:0.78rem;margin-top:10px">Uit het voorbeeldrapport, met fictieve gegevens</div>
        </div>
    </div>
  </div>
</section>

<section id="hoe-het-werkt" style="background:#F6F9FF">
  <div class="container" style="text-align:center">
    <p class="section-label">Hoe het werkt</p>
    <h2>Kascontrole in <em>vier stappen</em></h2>
    <p class="section-sub" style="margin:0 auto 48px">Geen boekhoudkundige kennis vereist. Upload uw stukken en ontvang uw rapport.</p>
    <div class="steps-grid">
      <div class="step-card">
        <div class="step-num">01</div>
        <h3>Account aanmaken en vereniging kiezen</h3>
        <p>Maak gratis een account aan, voeg uw sportvereniging toe en selecteer het boekjaar waarover u een kascontrolerapport wilt ontvangen.</p>
      </div>
      <div class="step-card">
        <div class="step-num">02</div>
        <h3>Bestanden downloaden</h3>
        <p>Download de jaarrekening of het financiële overzicht via uw penningmeester of boekhoudprogramma als PDF, Excel of CSV.</p>
      </div>
      <div class="step-card">
        <div class="step-num">03</div>
        <h3>Bestanden uploaden</h3>
        <p>Upload uw bestanden veilig via onze SSL-versleutelde omgeving. U kunt meerdere bestanden tegelijk selecteren.</p>
      </div>
      <div class="step-card">
        <div class="step-num">04</div>
        <h3>Betaal en ontvang uw rapport</h3>
        <p>Betaal eenmalig €59 via iDEAL en ontvang direct uw professionele kascontrolerapport — klaar voor de ledenvergadering van uw sportvereniging.</p>
      </div>
    </div>
  </div>
</section>

<section>
  <div class="container">
    <div style="text-align:center;margin-bottom:48px">
      <p class="section-label">Het rapport</p>
      <h2>Wat controleert Slimme Kascontrole <em>voor uw sportvereniging</em>?</h2>
    </div>
    <div class="features-grid">
      <div class="feature">
        <h3>Volledige factuurcontrole</h3>
        <p>De uitgaven in uw stukken worden nagelopen, van sportmateriaal tot accommodatiekosten.</p>
      </div>
      <div class="feature">
        <h3>Contracten & abonnementen</h3>
        <p>Zijn alle contracten (sporthal, materialen) nog actueel? Verlopen ze binnenkort? Worden alle abonnementen nog gebruikt?</p>
      </div>
      <div class="feature">
        <h3>Verzekeringen</h3>
        <p>Is de aansprakelijkheidsverzekering en wedstrijdverzekering nog actueel en voldoende gedekt?</p>
      </div>
      <div class="feature">
        <h3>Contributie-inkomsten</h3>
        <p>Zijn alle contributiebetalingen ontvangen? Wie heeft er nog niet betaald? Klopt het ledenbestand met de inkomsten?</p>
      </div>
      <div class="feature">
        <h3>Trendanalyse meerdere jaren</h3>
        <p>Vergelijking met voorgaande boekjaren geeft inzicht in de financiële ontwikkeling van uw club.</p>
      </div>
      <div class="feature">
        <h3>ALV-klaar rapport</h3>
        <p>Het rapport is direct inzetbaar op uw ledenvergadering. Professionele opmaak met duidelijke conclusies.</p>
      </div>
    </div>
  </div>
</section>

<section style="background:#F6F9FF">
  <div class="container" style="text-align:center">
    <p class="section-label">Veelgestelde vragen</p>
    <h2>Vragen over kascontrole voor <em>sportverenigingen</em></h2>
    <p class="section-sub" style="margin:0 auto 40px">De meest gestelde vragen van sportverenigingen over kascontrole.</p>
    <div class="faq-list">
      <div class="faq-item" style="text-align:left">
        <h3>Is kascontrole verplicht voor een sportvereniging?</h3>
        <p>Ja. Een vereniging moet volgens artikel 2:48 BW jaarlijks een kascommissie van ten minste twee leden benoemen, tenzij een accountant de stukken controleert of er een raad van commissarissen is. De kascommissie brengt verslag uit op de Algemene Ledenvergadering (ALV). Ontbreekt de kascommissie, dan kan het besluit over de jaarrekening worden vernietigd.</p>
      </div>
      <div class="faq-item" style="text-align:left">
        <h3>Welke bestanden heb ik nodig?</h3>
        <p>U heeft de jaarrekening of het financiële overzicht van uw sportvereniging nodig, inclusief bankafschriften. Dit kunt u downloaden via uw boekhoudprogramma of opvragen bij uw penningmeester als PDF, Excel of CSV.</p>
      </div>
      <div class="faq-item" style="text-align:left">
        <h3>Werkt het ook voor kleine sportverenigingen?</h3>
        <p>Ja, Slimme Kascontrole werkt voor verenigingen van elke omvang. Of u nu 50 of 500 leden heeft — het rapport past zich aan op de omvang van uw financiën.</p>
      </div>
      <div class="faq-item" style="text-align:left">
        <h3>Hoe snel ontvang ik het rapport?</h3>
        <p>Direct na betaling wordt uw rapport gegenereerd. U hoeft niet te wachten op een afspraak. Het rapport is meteen beschikbaar in uw account.</p>
      </div>
      <div class="faq-item" style="text-align:left">
        <h3>Wat kost de kascontrole?</h3>
        <p>Eenmalig €59 incl. btw per boekjaar. Geen abonnement, geen jaarlijkse kosten. U betaalt alleen wanneer u een rapport aanvraagt.</p>
      </div>
    </div>
  </div>
</section>

<section class="cta-section">
  <div class="container">
    <h2 style="color:white;text-align:center;margin-bottom:16px">Klaar voor uw kascontrole?</h2>
    <p class="section-sub" style="color:rgba(255,255,255,0.75);text-align:center;margin:0 auto 32px">Maak gratis een account aan en ontvang direct uw professionele kascontrolerapport.</p>
    <div style="display:flex;gap:16px;justify-content:center;flex-wrap:wrap">
      <a href="/registreer" class="btn-primary">Gratis account aanmaken</a>
      <a href="/" style="color:rgba(255,255,255,0.8);font-size:0.9rem;font-weight:500;text-decoration:none;display:flex;align-items:center">← Terug naar home</a>
    </div>
  </div>
</section>
`
