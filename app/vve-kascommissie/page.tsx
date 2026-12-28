import type { Metadata } from 'next'
import InfoPagina from '@/components/InfoPagina'

export const metadata: Metadata = {
  title: 'VvE Kascommissie – Wat doet de kascommissie?',
  description: 'Alles over de VvE kascommissie. Wat zijn de taken? Wie mag lid zijn? Hoe werkt de kascontrole? En hoe stelt Slimme Kascontrole uw rapport op voor €59.',
  alternates: { canonical: '/vve-kascommissie' },
  openGraph: { title: 'VvE Kascommissie – Wat doet de kascommissie? | Slimme Kascontrole', description: 'Alles over de VvE kascommissie. Taken, samenstelling en hoe Slimme Kascontrole uw rapport opstelt voor €59.', url: 'https://www.slimmekascontrole.nl/vve-kascommissie', images: [{ url: '/og-image.jpg', width: 1200, height: 630 }] },
  twitter: { card: 'summary_large_image', title: 'VvE Kascommissie – Wat doet de kascommissie? | Slimme Kascontrole', images: ['/og-image.jpg'] },
}

export default function VveKascommissie() {
  return <InfoPagina html={html} />
}

const html = `
<section class="hero">
  <div class="hero-content">
    <div class="breadcrumb"><a href="/">Home</a> › VvE Kascommissie</div>
    <div class="hero-eyebrow">Alles over de VvE kascommissie</div>
    <h1>De VvE kascommissie — <em>taken, rechten en plichten</em></h1>
    <p class="hero-sub">Wat doet de kascommissie van een VvE precies? Wie mag er lid van zijn? En hoe maakt u als kascommissielid een professioneel rapport voor de ALV? Alles wat u moet weten over de VvE kascommissie.</p>
    <a href="/registreer" class="btn-primary">Direct rapport aanvragen voor €59</a>
    <a href="#taken" class="btn-ghost">Lees meer →</a>
  </div>
</section>

<!-- WAT IS DE KASCOMMISSIE -->
<section id="taken">
  <div class="container two-col">
    <div class="text-body">
      <p class="section-label">Wat is de VvE kascommissie?</p>
      <h2>De kascommissie: <em>waakhond</em> van de VvE financiën</h2>
      <p>De kascommissie van een VvE is een groep van ten minste twee eigenaars die jaarlijks de financiën van de VvE controleert. De kascommissie wordt benoemd tijdens de Algemene Ledenvergadering (ALV) en brengt verslag uit aan diezelfde vergadering.</p>
      <p>De kascommissie heeft een controlerende en adviserende taak. Ze controleert of de penningmeester en beheerder alles correct hebben geboekt en adviseert de vergadering over het al dan niet verlenen van decharge aan het bestuur.</p>
      <div class="callout">
        <strong>Wettelijke basis:</strong> De verplichting staat in artikel 2:48 van het Burgerlijk Wetboek, dat via artikel 5:135 ook voor VvE's geldt. De commissie bestaat uit ten minste twee leden die niet in het bestuur zitten. Controleert een accountant de stukken of is er een raad van commissarissen, dan is de commissie niet verplicht. Ontbreekt de kascommissie, dan kan het besluit over de jaarrekening worden vernietigd.
      </div>
      <p>In de praktijk zijn kascommissieleden enthousiaste vrijwilligers zonder boekhoudkundige achtergrond. Ze missen vaak de kennis en tijd om een grondige controle uit te voeren. Slimme Kascontrole helpt de kascommissie door het volledige rapport te genereren — u uploadt de stukken, wij stellen het rapport op.</p>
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

<!-- TAKEN -->
<section style="background:#F6F9FF">
  <div class="container">
    <div style="text-align:center;margin-bottom:48px">
      <p class="section-label">Taken</p>
      <h2>Wat zijn de taken van de <em>VvE kascommissie</em>?</h2>
      <p class="section-sub" style="margin:0 auto">De kascommissie heeft een breed takenpakket dat verder gaat dan alleen de cijfers controleren.</p>
    </div>
    <div class="taken-grid">
      <div class="taak">
        <h3>Jaarrekening controleren</h3>
        <p>De kascommissie controleert of de jaarrekening een juist beeld geeft van de financiële situatie van de VvE — balans, resultatenrekening en toelichting.</p>
      </div>
      <div class="taak">
        <h3>Banksaldi controleren</h3>
        <p>Aansluiting van alle bankrekeningen met de boekhouding. Zijn er afwijkingen? Kloppen de beginbalans en eindbalans?</p>
      </div>
      <div class="taak">
        <h3>Facturen beoordelen</h3>
        <p>Zijn alle kosten inderdaad voor rekening van de VvE? Zijn facturen goedgekeurd door bevoegde personen? Zijn er dubbele betalingen?</p>
      </div>
      <div class="taak">
        <h3>Contracten & abonnementen</h3>
        <p>Zijn alle lopende contracten nog actueel? Verlopen verzekeringen of onderhoudscontracten binnenkort? Worden abonnementen nog gebruikt?</p>
      </div>
      <div class="taak">
        <h3>Reservefonds en MJOP bewaken</h3>
        <p>Is het reservefonds conform de wettelijke vereisten opgebouwd? Upload ook het MJOP — wij analyseren de geplande onderhoudskosten per jaar en beoordelen of de huidige VvE-bijdrage toereikend is voor het geplande groot onderhoud.</p>
      </div>
      <div class="taak">
        <h3>Verslag uitbrengen</h3>
        <p>De kascommissie brengt verslag uit aan de ALV en adviseert over het verlenen of weigeren van decharge aan het bestuur.</p>
      </div>
    </div>
  </div>
</section>

<!-- FAQ -->
<section>
  <div class="container" style="text-align:center">
    <p class="section-label">Veelgestelde vragen</p>
    <h2>Alles wat u moet weten over de <em>VvE kascommissie</em></h2>
    <div class="faq-list">
      <div class="faq-item" style="text-align:left">
        <h3>Wie mag lid zijn van de kascommissie?</h3>
        <p>Elk lid van de VvE mag lid zijn van de kascommissie, mits hij of zij geen bestuurslid is. De kascommissie moet onafhankelijk zijn van het bestuur dat ze controleert. Doorgaans bestaat de kascommissie uit twee of drie eigenaars.</p>
      </div>
      <div class="faq-item" style="text-align:left">
        <h3>Hoe lang zit iemand in de kascommissie?</h3>
        <p>De kascommissieleden worden jaarlijks benoemd op de ALV. In de praktijk worden leden vaak herbenoemd, maar voor de onafhankelijkheid is het gebruikelijk om maximaal twee à drie jaar in de kascommissie te zitten.</p>
      </div>
      <div class="faq-item" style="text-align:left">
        <h3>Wat als de kascommissie de jaarrekening afkeurt?</h3>
        <p>Als de kascommissie ernstige bezwaren heeft, kan zij de ALV adviseren de decharge te weigeren. Dit is een ingrijpende stap. Slimme Kascontrole helpt u de bevindingen helder en onderbouwd te presenteren.</p>
      </div>
      <div class="faq-item" style="text-align:left">
        <h3>Moet de kascommissie boekhoudkundige kennis hebben?</h3>
        <p>Nee — de kascommissie bestaat uit gewone eigenaars, geen accountants. Slimme Kascontrole is speciaal ontwikkeld voor kascommissieleden zonder boekhoudkundige achtergrond. U uploadt de stukken, wij genereren het professionele rapport.</p>
      </div>
      <div class="faq-item" style="text-align:left">
        <h3>Wat kost het rapport?</h3>
        <p>Eenmalig €59 incl. btw per boekjaar. Geen abonnement, geen verborgen kosten.</p>
      </div>
      <div class="faq-item" style="text-align:left">
        <h3>Kan ik ook het MJOP laten analyseren?</h3>
        <p>Ja. Upload het Meerjarenonderhoudsplan (PDF) als apart bestand. Wij analyseren welke werkzaamheden gepland staan, wat de geraamde kosten zijn per jaar, en of de huidige reserveringen en VvE-bijdrage toereikend zijn — of dat een verhoging nodig is.</p>
      </div>
      <div class="faq-item" style="text-align:left">
        <h3>Kan de kascommissie externe hulp inschakelen?</h3>
        <p>Ja. De kascommissie is verantwoordelijk voor de controle, maar mag daarvoor externe hulpmiddelen inzetten. Slimme Kascontrole ondersteunt de kascommissie bij het opstellen van het rapport.</p>
      </div>
    </div>
  </div>
</section>

<section class="cta-section">
  <div class="container">
    <h2 style="color:white;text-align:center;margin-bottom:16px">Klaar als kascommissielid?</h2>
    <p class="section-sub" style="color:rgba(255,255,255,0.75);text-align:center;margin:0 auto 32px">Maak gratis een account aan en ontvang direct uw professionele kascommissie rapport voor €59.</p>
    <div style="display:flex;gap:16px;justify-content:center;flex-wrap:wrap">
      <a href="/registreer" class="btn-primary">Gratis account aanmaken</a>
      <a href="/vve-kascontrole-checklist" style="color:rgba(255,255,255,0.8);font-size:0.9rem;font-weight:500;text-decoration:none;display:flex;align-items:center">Bekijk de checklist →</a>
    </div>
  </div>
</section>
`
