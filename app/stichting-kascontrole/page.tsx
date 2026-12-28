import type { Metadata } from 'next'
import InfoPagina from '@/components/InfoPagina'

export const metadata: Metadata = {
  title: 'Kascontrole Stichting – Professioneel rapport voor uw stichting | €59',
  description: 'Kascontrole voor uw stichting. Volledig gecontroleerd rapport in minuten. Eenmalig €59 incl. btw — geen abonnement. Klaar voor de bestuursvergadering.',
  alternates: { canonical: '/stichting-kascontrole' },
  openGraph: { title: 'Kascontrole Stichting – Professioneel rapport voor uw stichting | €59', description: 'Kascontrole voor uw stichting. Volledig gecontroleerd rapport in minuten. Eenmalig €59 incl. btw.', url: 'https://www.slimmekascontrole.nl/stichting-kascontrole', images: [{ url: '/og-image.jpg', width: 1200, height: 630 }] },
  twitter: { card: 'summary_large_image', title: 'Kascontrole Stichting – Professioneel rapport voor uw stichting | €59', images: ['/og-image.jpg'] },
}

export default function StichtingKascontrole() {
  return <InfoPagina html={html} />
}

const html = `
<section class="hero">
  <div class="hero-content">
    <div class="breadcrumb"><a href="/">Home</a> › Kascontrole Stichting</div>
    <div class="hero-eyebrow">Voor stichtingen in Nederland</div>
    <h1>Kascontrole voor uw stichting — <em>professioneel rapport</em> voor €59</h1>
    <p class="hero-sub">Als bestuur wilt u financiële verantwoording kunnen afleggen. Met Slimme Kascontrole uploadt u de financiële stukken en ontvangt u direct een volledig gecontroleerd kascontrolerapport. Eenmalig €59 incl. btw — geen abonnement.</p>
    <a href="/registreer" class="btn-primary">Gratis account aanmaken</a>
    <a href="#hoe-het-werkt" class="btn-ghost">Bekijk hoe het werkt →</a>
  </div>
</section>

<section>
  <div class="container two-col">
    <div class="text-body">
      <p class="section-label">Waarom kascontrole voor stichtingen?</p>
      <h2>Financiële transparantie is <em>cruciaal</em> voor uw stichting</h2>
      <p>Stichtingen hebben een bijzondere verantwoordingsplicht. Donateurs, subsidieverstrekkers en andere stakeholders willen zekerheid dat gelden correct worden besteed. Een professioneel kascontrolerapport geeft die zekerheid.</p>
      <p>Bovendien vragen statuten, donateurs of subsidieverstrekkers vaak om jaarlijkse verantwoording. Slimme Kascontrole helpt u daarbij.</p>
      <div class="callout">
        <strong>Subsidies en fondsen:</strong> Sommige subsidieverstrekkers en fondsen vragen om een controle of verklaring. Ga na wat zij precies eisen: ons rapport is geen accountantsverklaring.
      </div>
      <p>Of u nu een buurtfonds, culturele stichting, zorginstelling of een andere stichting heeft — Slimme Kascontrole werkt voor elke Nederlandse stichting.</p>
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
    <h2>Kascontrole stichting in <em>vier stappen</em></h2>
    <p class="section-sub" style="margin:0 auto 48px">Geen boekhoudkundige kennis vereist. Upload uw stukken en ontvang uw rapport.</p>
    <div class="steps-grid">
      <div class="step-card">
        <div class="step-num">01</div>
        <h3>Account aanmaken en stichting kiezen</h3>
        <p>Maak gratis een account aan, voeg uw stichting toe en selecteer het boekjaar.</p>
      </div>
      <div class="step-card">
        <div class="step-num">02</div>
        <h3>Bestanden downloaden</h3>
        <p>Download de financiële stukken van uw stichting via uw boekhoudprogramma als PDF, Excel of CSV.</p>
      </div>
      <div class="step-card">
        <div class="step-num">03</div>
        <h3>Bestanden uploaden</h3>
        <p>Upload uw bestanden veilig via onze SSL-versleutelde omgeving. Meerdere bestanden tegelijk mogelijk.</p>
      </div>
      <div class="step-card">
        <div class="step-num">04</div>
        <h3>Betaal en ontvang uw rapport</h3>
        <p>Betaal eenmalig €59 via iDEAL en ontvang direct uw rapport — klaar voor de bestuursvergadering of subsidieaanvraag.</p>
      </div>
    </div>
  </div>
</section>

<section>
  <div class="container">
    <div style="text-align:center;margin-bottom:48px">
      <p class="section-label">Het rapport</p>
      <h2>Wat controleert Slimme Kascontrole <em>voor uw stichting</em>?</h2>
    </div>
    <div class="features-grid">
      <div class="feature">
        <h3>Volledige factuurcontrole</h3>
        <p>De uitgaven in uw stukken worden nagelopen op juistheid en opvallende posten.</p>
      </div>
      <div class="feature">
        <h3>Doelbestedingscontrole</h3>
        <p>Zijn de bestede middelen in lijn met de doelstelling van de stichting? Subsidies correct verantwoord?</p>
      </div>
      <div class="feature">
        <h3>Contracten & abonnementen</h3>
        <p>Zijn alle lopende contracten en abonnementen nog actueel en noodzakelijk voor de stichting?</p>
      </div>
      <div class="feature">
        <h3>Saldocontrole</h3>
        <p>Alle bankrekeningen en fondsen worden gecontroleerd. Afwijkingen worden direct gesignaleerd.</p>
      </div>
      <div class="feature">
        <h3>Trendanalyse</h3>
        <p>Vergelijking met voorgaande boekjaren geeft inzicht in de financiële ontwikkeling van uw stichting.</p>
      </div>
      <div class="feature">
        <h3>Advies bestuur</h3>
        <p>Duidelijk advies over goedkeuring van de jaarrekening — klaar voor de bestuursvergadering.</p>
      </div>
    </div>
  </div>
</section>

<section style="background:#F6F9FF">
  <div class="container" style="text-align:center">
    <p class="section-label">Veelgestelde vragen</p>
    <h2>Vragen over kascontrole voor <em>stichtingen</em></h2>
    <div class="faq-list">
      <div class="faq-item" style="text-align:left">
        <h3>Is kascontrole verplicht voor een stichting?</h3>
        <p>Dit hangt af van de statuten en de omvang van de stichting. De wet verplicht een stichting niet tot een kascommissie. Grote stichtingen met een onderneming kunnen wel accountantsplichtig zijn. Verder volgt de plicht uit de statuten of uit voorwaarden van subsidieverstrekkers. Slimme Kascontrole is geschikt voor kleinere stichtingen die een professioneel rapport nodig hebben.</p>
      </div>
      <div class="faq-item" style="text-align:left">
        <h3>Kan ik het rapport gebruiken voor een subsidieaanvraag?</h3>
        <p>U kunt het meesturen als toelichting op uw financieel beheer. Of dat voldoende is, bepaalt de subsidieverstrekker: het is geen accountantsverklaring. Ons rapport geeft een volledig overzicht van de financiën van uw stichting.</p>
      </div>
      <div class="faq-item" style="text-align:left">
        <h3>Welke bestanden heb ik nodig?</h3>
        <p>U heeft de jaarrekening of het financiële overzicht van uw stichting nodig, inclusief bankafschriften. Dit kunt u aanleveren als PDF, Excel of CSV.</p>
      </div>
      <div class="faq-item" style="text-align:left">
        <h3>Hoe snel ontvang ik het rapport?</h3>
        <p>Direct na betaling wordt uw rapport gegenereerd. Het rapport is meteen beschikbaar in uw account.</p>
      </div>
      <div class="faq-item" style="text-align:left">
        <h3>Wat kost het?</h3>
        <p>Eenmalig €59 incl. btw per boekjaar. Geen abonnement, geen verborgen kosten.</p>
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
