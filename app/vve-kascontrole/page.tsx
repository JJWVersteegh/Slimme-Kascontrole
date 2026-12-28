import type { Metadata } from 'next'
import InfoPagina from '@/components/InfoPagina'

export const metadata: Metadata = {
  title: 'VvE Kascontrole – Professioneel kascontrolerapport voor uw VvE | €59',
  description: 'Laat uw VvE kascontrole uitvoeren door Slimme Kascontrole. Volledig gecontroleerd rapport in minuten. Wettelijk verplicht, eenmalig €59 incl. btw. Geen abonnement.',
  alternates: { canonical: '/vve-kascontrole' },
  openGraph: { title: 'VvE Kascontrole – Professioneel kascontrolerapport voor uw VvE | €59', description: 'Volledig gecontroleerd kascontrolerapport voor uw VvE. Wettelijk verplicht. Eenmalig €59 incl. btw.', url: 'https://www.slimmekascontrole.nl/vve-kascontrole', images: [{ url: '/og-image.jpg', width: 1200, height: 630 }] },
  twitter: { card: 'summary_large_image', title: 'VvE Kascontrole – Professioneel kascontrolerapport voor uw VvE | €59', images: ['/og-image.jpg'] },
}

export default function VveKascontrole() {
  return <InfoPagina html={html} />
}

const html = `
<!-- HERO -->
<section class="hero">
  <div class="hero-content">
    <div class="breadcrumb"><a href="/">Home</a> › VvE Kascontrole</div>
    <div class="hero-eyebrow">Wettelijk verplicht voor elke VvE</div>
    <h1>VvE Kascontrole — <em>volledig rapport</em> in minuten voor €59</h1>
    <p class="hero-sub">Elke VvE is verplicht jaarlijks kascontrole uit te laten voeren. Met Slimme Kascontrole uploadt u uw financiële stukken en ontvangt u direct een professioneel, volledig gecontroleerd kascontrolerapport. Eenmalig €59 incl. btw — geen abonnement, geen gedoe.</p>
    <a href="/registreer" class="btn-primary">Gratis account aanmaken</a>
    <a href="#hoe-het-werkt" class="btn-ghost">Bekijk hoe het werkt →</a>
  </div>
</section>

<!-- WAAROM VvE KASCONTROLE -->
<section>
  <div class="container two-col">
    <div class="text-body">
      <p class="section-label">Waarom VvE kascontrole?</p>
      <h2>De kascontrole is <em>wettelijk verplicht</em> voor uw VvE</h2>
      <p>Volgens artikel 2:48 van het Burgerlijk Wetboek (via artikel 5:135) benoemt een VvE jaarlijks een kascommissie van ten minste twee leden, tenzij een accountant de stukken controleert of er een raad van commissarissen is. Deze kascommissie brengt verslag uit op de Algemene Ledenvergadering (ALV).</p>
      <p>In de praktijk zijn kascommissieleden vrijwilligers zonder boekhoudkundige achtergrond. Zij missen vaak de kennis en tijd om een grondige controle uit te voeren. Slimme Kascontrole biedt uitkomst: upload uw bestanden en wij verzorgen het volledige rapport.</p>
      <div class="callout">
        <strong>Let op:</strong> Een globale of onvolledige kascontrole kan leiden tot een vertekend beeld van de financiën. Slimme Kascontrole loopt de aangeleverde stukken na en vermeldt wat niet gelezen kon worden, zodat u gericht kunt navragen.
      </div>
      <p>Heeft uw VvE een externe beheerder? Dan heeft u als lid het recht én de plicht te controleren of deze partij uw geld correct beheert. Ons rapport helpt u daarbij.</p>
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

<!-- HOE HET WERKT -->
<section id="hoe-het-werkt" style="background:#F6F9FF">
  <div class="container" style="text-align:center">
    <p class="section-label">Hoe het werkt</p>
    <h2>VvE kascontrole in <em>vier stappen</em></h2>
    <p class="section-sub" style="margin:0 auto 48px">Geen boekhoudkundige kennis vereist. Upload uw stukken en ontvang uw rapport.</p>
    <div class="steps-grid">
      <div class="step-card">
        <div class="step-num">01</div>
        <h3>Account aanmaken en VvE kiezen</h3>
        <p>Maak gratis een account aan, voeg uw VvE toe en selecteer het boekjaar waarover u een kascontrolerapport wilt ontvangen.</p>
      </div>
      <div class="step-card">
        <div class="step-num">02</div>
        <h3>Bestanden downloaden</h3>
        <p>Download de jaarrekening of het financiële overzicht van uw VvE via uw beheerder of boekhoudprogramma als PDF, Excel of CSV.</p>
      </div>
      <div class="step-card">
        <div class="step-num">03</div>
        <h3>Bestanden uploaden</h3>
        <p>Upload uw financiële bestanden veilig via onze omgeving. Heeft u ook een MJOP? Upload dat apart — wij analyseren dan ook de geplande onderhoudskosten en of de reserveringen toereikend zijn.</p>
      </div>
      <div class="step-card">
        <div class="step-num">04</div>
        <h3>Betaal en ontvang uw rapport</h3>
        <p>Betaal eenmalig €59 via iDEAL en ontvang direct uw professionele kascontrolerapport — klaar voor de ALV van uw VvE.</p>
      </div>
    </div>
  </div>
</section>

<!-- WAT ZIT ER IN HET RAPPORT -->
<section>
  <div class="container">
    <div style="text-align:center;margin-bottom:48px">
      <p class="section-label">Het rapport</p>
      <h2>Wat zit er in het <em>kascontrolerapport</em>?</h2>
      <p class="section-sub" style="margin:0 auto">Een volledig overzicht van de financiën van uw VvE — professioneel en ALV-klaar.</p>
    </div>
    <div class="features-grid">
      <div class="feature">
        <h3>Volledige factuurcontrole</h3>
        <p>De uitgaven in uw stukken worden nagelopen op juistheid en opvallende of dubbele posten.</p>
      </div>
      <div class="feature">
        <h3>Saldocontrole</h3>
        <p>Alle bankrekeningen en reservefondsen worden gecontroleerd. Afwijkingen worden direct gesignaleerd.</p>
      </div>
      <div class="feature">
        <h3>Trendanalyse meerdere jaren</h3>
        <p>Vergelijking met voorgaande boekjaren geeft inzicht in de financiële ontwikkeling van uw VvE.</p>
      </div>
      <div class="feature">
        <h3>ALV-klaar rapport</h3>
        <p>Het rapport is direct inzetbaar op uw ALV. Professionele opmaak, duidelijke conclusies en aanbevelingen.</p>
      </div>
      <div class="feature">
        <h3>Reservefonds check</h3>
        <p>Controle of het reservefonds conform de wettelijke vereisten en vergaderbesluiten is opgebouwd.</p>
      </div>
      <div class="feature">
        <h3>MJOP-analyse</h3>
        <p>Upload uw Meerjarenonderhoudsplan en ontvang een analyse van de geplande kosten per jaar. De AI beoordeelt of de huidige reserveringen en VvE-bijdrage toereikend zijn voor het geplande onderhoud.</p>
      </div>
      <div class="feature">
        <h3>Fraude signalering</h3>
        <p>Opvallende onttrekkingen en onregelmatigheden in de stukken worden gemeld, zodat u ze kunt navragen.</p>
      </div>
    </div>
  </div>
</section>

<!-- FAQ -->
<section style="background:#F6F9FF">
  <div class="container" style="text-align:center">
    <p class="section-label">Veelgestelde vragen</p>
    <h2>Alles over <em>VvE kascontrole</em></h2>
    <p class="section-sub" style="margin:0 auto 40px">De meest gestelde vragen over kascontrole voor VvE's.</p>
    <div class="faq-list">
      <div class="faq-item" style="text-align:left">
        <h3>Is kascontrole verplicht voor een VvE?</h3>
        <p>Ja. Volgens artikel 2:48 van het Burgerlijk Wetboek is elke VvE verplicht een kascommissie te hebben die jaarlijks de jaarrekening controleert. De kascommissie brengt verslag uit op de ALV. Ontbreekt de kascommissie, dan kan het besluit over de jaarrekening worden vernietigd.</p>
      </div>
      <div class="faq-item" style="text-align:left">
        <h3>Wat als onze VvE een externe beheerder heeft?</h3>
        <p>Ook dan bent u verplicht kascontrole uit te voeren. Als VvE-lid heeft u het recht te controleren of de beheerder uw geld correct beheert. Slimme Kascontrole werkt met de financiële exports van alle grote VvE-beheersoftware zoals Twinq, Isabel en andere pakketten.</p>
      </div>
      <div class="faq-item" style="text-align:left">
        <h3>Welke bestanden heb ik nodig?</h3>
        <p>U heeft de jaarrekening of het financiële overzicht van uw VvE nodig, inclusief bankafschriften. Dit kunt u downloaden via uw VvE-beheerder of boekhoudprogramma als PDF, Excel of CSV. Onze handleidingen leggen per programma precies uit hoe u dit doet.</p>
      </div>
      <div class="faq-item" style="text-align:left">
        <h3>Hoe snel ontvang ik het rapport?</h3>
        <p>Direct na betaling wordt uw rapport gegenereerd. U hoeft niet te wachten op een afspraak of handmatige verwerking. Het rapport is meteen beschikbaar in uw account.</p>
      </div>
      <div class="faq-item" style="text-align:left">
        <h3>Wat kost de kascontrole?</h3>
        <p>Eenmalig €59 incl. btw per boekjaar. Geen abonnement, geen jaarlijkse kosten, geen verborgen kosten. U betaalt alleen wanneer u een rapport aanvraagt.</p>
      </div>
      <div class="faq-item" style="text-align:left">
        <h3>Is mijn financiële data veilig?</h3>
        <p>Ja. Al uw bestanden worden versleuteld opgeslagen op servers binnen de Europese Unie. Wij verkopen geen gegevens. Voor de analyse verwerkt onze AI-leverancier Anthropic de bestanden, mogelijk buiten de EU.</p>
      </div>
    </div>
  </div>
</section>

<!-- CTA -->
<section class="cta-section">
  <div class="container">
    <h2 style="color:white;text-align:center;margin-bottom:16px">Klaar voor uw VvE kascontrole?</h2>
    <p class="section-sub" style="color:rgba(255,255,255,0.75);text-align:center;margin:0 auto 32px">Maak gratis een account aan, upload uw bestanden en ontvang direct uw professionele rapport.</p>
    <div style="display:flex;gap:16px;justify-content:center;flex-wrap:wrap">
      <a href="/registreer" class="btn-primary">Gratis account aanmaken</a>
      <a href="/" style="color:rgba(255,255,255,0.8);font-size:0.9rem;font-weight:500;text-decoration:none;display:flex;align-items:center">← Terug naar home</a>
    </div>
  </div>
</section>
`
