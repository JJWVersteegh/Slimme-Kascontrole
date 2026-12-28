import type { Metadata } from 'next'
import InfoPagina from '@/components/InfoPagina'

export const metadata: Metadata = {
  title: 'Controle Jaarrekening VvE – Professioneel en volledig',
  description: 'Laat de jaarrekening van uw VvE professioneel controleren. Volledig rapport in minuten. Eenmalig €59 incl. btw — geen abonnement. Klaar voor de ALV.',
  alternates: { canonical: '/bronnen/controle-jaarrekening-vve' },
  openGraph: { title: 'Controle Jaarrekening VvE – Professioneel en volledig | Slimme Kascontrole', description: 'Laat de jaarrekening van uw VvE professioneel controleren. Volledig rapport in minuten. Eenmalig €59.', url: 'https://www.slimmekascontrole.nl/bronnen/controle-jaarrekening-vve', images: [{ url: '/og-image.jpg', width: 1200, height: 630 }] },
  twitter: { card: 'summary_large_image', title: 'Controle Jaarrekening VvE – Professioneel en volledig | Slimme Kascontrole', images: ['/og-image.jpg'] },
}

export default function ControleJaarrekeningVve() {
  return <InfoPagina html={html} />
}

const html = `
<section class="hero">
  <div class="hero-content">
    <div class="breadcrumb"><a href="/">Home</a> › Controle Jaarrekening VvE</div>
    <div class="hero-eyebrow">Wettelijk verplicht voor elke VvE</div>
    <h1>Controle jaarrekening VvE — <em>volledig en professioneel</em> voor €59</h1>
    <p class="hero-sub">De jaarrekening van uw VvE moet jaarlijks worden gecontroleerd. Met Slimme Kascontrole uploadt u de financiële stukken en ontvangt u direct een volledig gecontroleerd rapport — klaar voor de ALV. Eenmalig €59 incl. btw.</p>
    <a href="/registreer" class="btn-primary">Direct starten voor €59</a>
    <a href="#wat-is" class="btn-ghost">Meer informatie →</a>
  </div>
</section>

<!-- WAT IS CONTROLE JAARREKENING VVE -->
<section id="wat-is">
  <div class="container two-col">
    <div class="text-body">
      <p class="section-label">Wat is de controle jaarrekening VvE?</p>
      <h2>Waarom de jaarrekening van uw VvE <em>gecontroleerd moet worden</em></h2>
      <p>Elke VvE is verplicht jaarlijks een jaarrekening op te stellen en deze te laten controleren door een kascommissie. Dit is vastgelegd in artikel 2:48 van het Burgerlijk Wetboek. De kascommissie controleert of de jaarrekening een juist beeld geeft van de financiële situatie van de VvE.</p>
      <p>De jaarrekening bestaat uit twee delen: de <strong>balans</strong> (bezittingen en schulden) en de <strong>resultatenrekening</strong> (inkomsten en uitgaven). Van elke post op beide overzichten moet worden nagegaan of deze correct is.</p>
      <div class="callout">
        <strong>Let op:</strong> Het vaststellen van de jaarrekening is nog geen decharge: daarover beslist de vergadering apart. Is er geen kascommissie benoemd, dan kan het besluit over de jaarrekening worden vernietigd.
      </div>
      <p>Slimme Kascontrole loopt de stukken na die u aanlevert: saldi, posten, contracten en abonnementen. Hoe completer uw stukken, hoe vollediger de controle.</p>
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

<!-- WAT WORDT GECONTROLEERD -->
<section style="background:#F6F9FF">
  <div class="container">
    <div style="text-align:center;margin-bottom:48px">
      <p class="section-label">De controle</p>
      <h2>Wat wordt er gecontroleerd in de <em>jaarrekening van uw VvE</em>?</h2>
      <p class="section-sub" style="margin:0 auto">Een volledige controle van de VvE jaarrekening omvat al deze onderdelen.</p>
    </div>
    <div class="onderdelen-grid">
      <div class="onderdeel">
        <div>
          <h3>Balanscontrole</h3>
          <p>Aansluiting van alle bankrekeningen en balansposten. Klopt het eindsaldo met de bankafschriften? Zijn alle bezittingen en schulden correct opgenomen?</p>
        </div>
      </div>
      <div class="onderdeel">
        <div>
          <h3>Resultatenrekening</h3>
          <p>Zijn alle inkomsten volledig verantwoord? Kloppen alle uitgaven? Vergelijking van werkelijke cijfers met de begroting.</p>
        </div>
      </div>
      <div class="onderdeel">
        <div>
          <h3>Reservefonds</h3>
          <p>Is het reservefonds conform de wettelijke vereisten en het MJOP opgebouwd? Hebben onttrekkingen plaatsgevonden conform vergaderbesluiten?</p>
        </div>
      </div>
      <div class="onderdeel">
        <div>
          <h3>Factuurcontrole</h3>
          <p>De betaalde kosten in uw stukken worden nagelopen. Zijn de kosten inderdaad voor rekening van de VvE?</p>
        </div>
      </div>
      <div class="onderdeel">
        <div>
          <h3>Eigenaarssaldi</h3>
          <p>Overzicht van alle openstaande vorderingen op eigenaars. Wie heeft zijn bijdrage nog niet betaald? Zijn er meerjarige achterstanden?</p>
        </div>
      </div>
      <div class="onderdeel">
        <div>
          <h3>Contracten & abonnementen</h3>
          <p>Zijn alle lopende contracten nog actueel? Verlopen verzekeringen binnenkort? Worden alle abonnementen nog gebruikt?</p>
        </div>
      </div>
    </div>
  </div>
</section>

<!-- HOE HET WERKT -->
<section>
  <div class="container" style="text-align:center">
    <p class="section-label">Hoe het werkt</p>
    <h2>Controle jaarrekening VvE in <em>vier stappen</em></h2>
    <p class="section-sub" style="margin:0 auto 48px">Geen boekhoudkundige kennis vereist.</p>
    <div class="stappenplan" style="text-align:left">
      <div class="stap">
        <div class="stap-lijn"></div>
        <div class="stap-num">1</div>
        <div class="stap-content">
          <h3>Account aanmaken en VvE kiezen</h3>
          <p>Maak gratis een account aan, voeg uw VvE toe en selecteer het boekjaar waarover u een kascontrolerapport wilt ontvangen.</p>
        </div>
      </div>
      <div class="stap">
        <div class="stap-lijn"></div>
        <div class="stap-num">2</div>
        <div class="stap-content">
          <h3>Download de jaarrekening van uw VvE</h3>
          <p>Download de financiële stukken van uw VvE via uw beheerder of boekhoudprogramma — jaarrekening, bankafschriften en contracten als PDF, Excel of CSV.</p>
        </div>
      </div>
      <div class="stap">
        <div class="stap-lijn"></div>
        <div class="stap-num">3</div>
        <div class="stap-content">
          <h3>Upload uw bestanden</h3>
          <p>Upload uw bestanden veilig via onze SSL-versleutelde omgeving. U kunt meerdere bestanden tegelijk selecteren. Uw gegevens worden opgeslagen binnen de EU.</p>
        </div>
      </div>
      <div class="stap">
        <div class="stap-lijn"></div>
        <div class="stap-num">4</div>
        <div class="stap-content">
          <h3>Betaal en ontvang uw rapport</h3>
          <p>Betaal eenmalig €59 via iDEAL en ontvang direct uw professionele kascontrolerapport — inclusief controle van de jaarrekening, balans, resultatenrekening en advies aan de ALV.</p>
        </div>
      </div>
    </div>
  </div>
</section>

<!-- FAQ -->
<section style="background:#F6F9FF">
  <div class="container" style="text-align:center">
    <p class="section-label">Veelgestelde vragen</p>
    <h2>Vragen over de controle van de <em>jaarrekening van uw VvE</em></h2>
    <div class="faq-list">
      <div class="faq-item" style="text-align:left">
        <h3>Wie mag de jaarrekening van een VvE controleren?</h3>
        <p>De kascommissie van de VvE is verantwoordelijk voor de controle van de jaarrekening. De kascommissie mag hiervoor externe hulp inschakelen. Slimme Kascontrole ondersteunt de kascommissie bij het opstellen van het rapport — de kascommissie blijft verantwoordelijk voor de inhoud.</p>
      </div>
      <div class="faq-item" style="text-align:left">
        <h3>Wat is het verschil tussen een kascontrole en een accountantscontrole?</h3>
        <p>Een accountantscontrole is verplicht voor grotere organisaties en geeft een wettelijk oordeel over de jaarrekening. Een kascontrole door de kascommissie is een interne controle die verplicht is voor VvE's. Slimme Kascontrole ondersteunt de kascommissie bij deze interne controle.</p>
      </div>
      <div class="faq-item" style="text-align:left">
        <h3>Wat als de jaarrekening fouten bevat?</h3>
        <p>Slimme Kascontrole signaleert afwijkingen, fouten en onregelmatigheden in het rapport. Het advies aan de ALV vermeldt duidelijk welke punten aandacht vereisen en wat de kascommissie aanbeveelt.</p>
      </div>
      <div class="faq-item" style="text-align:left">
        <h3>Hoe lang is het rapport geldig?</h3>
        <p>Het rapport heeft betrekking op één boekjaar. Elk jaar dient een nieuwe kascontrole te worden uitgevoerd. Met Slimme Kascontrole betaalt u eenmalig €59 per boekjaar.</p>
      </div>
      <div class="faq-item" style="text-align:left">
        <h3>Kan ik het rapport gebruiken op de ALV?</h3>
        <p>Ja. Het rapport is specifiek opgesteld voor gebruik op de Algemene Ledenvergadering. Het bevat een duidelijk advies over goedkeuring of aanhouding van de jaarrekening.</p>
      </div>
    </div>
  </div>
</section>

<section class="cta-section">
  <div class="container">
    <h2 style="color:white;text-align:center;margin-bottom:16px">Klaar om de jaarrekening te controleren?</h2>
    <p class="section-sub" style="color:rgba(255,255,255,0.75);text-align:center;margin:0 auto 32px">Upload de jaarrekening van uw VvE en ontvang direct uw professionele kascontrolerapport voor €59.</p>
    <div style="display:flex;gap:16px;justify-content:center;flex-wrap:wrap">
      <a href="/registreer" class="btn-primary">Gratis account aanmaken</a>
      <a href="/vve-kascontrole-checklist" style="color:rgba(255,255,255,0.8);font-size:0.9rem;font-weight:500;text-decoration:none;display:flex;align-items:center">Bekijk de checklist →</a>
    </div>
  </div>
</section>
`
