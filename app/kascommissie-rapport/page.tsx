import type { Metadata } from 'next'
import InfoPagina from '@/components/InfoPagina'

export const metadata: Metadata = {
  title: 'Kascommissie Rapport – Professioneel kascontrolerapport voor uw vereniging | €59',
  description: 'Professioneel kascommissie rapport voor uw vereniging of VvE. Volledig gecontroleerd in minuten. Eenmalig €59 incl. btw — klaar voor de ledenvergadering.',
  alternates: { canonical: '/kascommissie-rapport' },
  openGraph: { title: 'Kascommissie Rapport – Professioneel kascontrolerapport voor uw vereniging | €59', description: 'Professioneel kascommissie rapport voor uw vereniging of VvE. Volledig gecontroleerd in minuten. Eenmalig €59.', url: 'https://www.slimmekascontrole.nl/kascommissie-rapport', images: [{ url: '/og-image.jpg', width: 1200, height: 630 }] },
  twitter: { card: 'summary_large_image', title: 'Kascommissie Rapport – Professioneel kascontrolerapport voor uw vereniging | €59', images: ['/og-image.jpg'] },
}

export default function KascommissieRapport() {
  return <InfoPagina html={html} />
}

const html = `
<section class="hero">
  <div class="hero-content">
    <div class="breadcrumb"><a href="/">Home</a> › Kascommissie Rapport</div>
    <div class="hero-eyebrow">Voor elke kascommissie in Nederland</div>
    <h1>Een professioneel kascommissie rapport — <em>in minuten klaar</em> voor €59</h1>
    <p class="hero-sub">Als kascommissielid wilt u een grondig en professioneel rapport presenteren op de ledenvergadering. Met Slimme Kascontrole upload u de financiële stukken en ontvangt u direct een volledig kascommissie rapport. Eenmalig €59 incl. btw — geen abonnement.</p>
    <a href="/registreer" class="btn-primary">Gratis account aanmaken</a>
    <a href="#wat-zit-erin" class="btn-ghost">Bekijk wat er in zit →</a>
  </div>
</section>

<section>
  <div class="container two-col">
    <div class="text-body">
      <p class="section-label">Wat is een kascommissie rapport?</p>
      <h2>Het rapport dat uw kascommissie <em>sterk maakt</em> op de vergadering</h2>
      <p>Een kascommissie rapport is het officiële verslag van de kascommissie aan de ledenvergadering. Het beschrijft de bevindingen van de controle van de jaarrekening en geeft een advies over al dan niet verlenen van decharge aan het bestuur.</p>
      <p>In de praktijk worstelen veel kascommissieleden met dit rapport. Hoe ziet het eruit? Wat moet er allemaal in? Slimme Kascontrole neemt u dit werk uit handen — u uploadt de stukken, wij stellen het rapport op.</p>
      <div class="callout">
        <strong>Wist u dat?</strong> Goedkeuren van de jaarrekening is nog geen decharge van het bestuur: daarover beslist de vergadering apart, op basis van wat haar bekend is gemaakt. Leg uw bevindingen daarom duidelijk vast.
      </div>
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

<section id="wat-zit-erin" style="background:#F6F9FF">
  <div class="container">
    <div style="text-align:center;margin-bottom:48px">
      <p class="section-label">Inhoud rapport</p>
      <h2>Wat zit er in het <em>kascommissie rapport</em>?</h2>
      <p class="section-sub" style="margin:0 auto">Een volledig rapport met alle onderdelen die een professionele kascontrole vereist.</p>
    </div>
    <div class="rapport-onderdelen">
      <div class="onderdeel">
        <div>
          <h3>Opdracht en werkzaamheden</h3>
          <p>Beschrijving van welke documenten zijn beoordeeld en welke werkzaamheden zijn verricht door de kascommissie.</p>
        </div>
      </div>
      <div class="onderdeel">
        <div>
          <h3>Samenvatting bevindingen</h3>
          <p>Overzicht van kritische punten, aandachtspunten en goedgekeurde posten — direct inzichtelijk voor de vergadering.</p>
        </div>
      </div>
      <div class="onderdeel">
        <div>
          <h3>Balans en saldocontrole</h3>
          <p>Aansluiting van alle bankrekeningen en balansposten. Afwijkingen worden direct gesignaleerd.</p>
        </div>
      </div>
      <div class="onderdeel">
        <div>
          <h3>Volledige factuurcontrole</h3>
          <p>De uitgaven in uw stukken worden nagelopen op juistheid en opvallende of dubbele posten.</p>
        </div>
      </div>
      <div class="onderdeel">
        <div>
          <h3>Contracten & abonnementen</h3>
          <p>Zijn alle lopende contracten en abonnementen nog actueel? Verlopen ze binnenkort? Worden ze nog gebruikt?</p>
        </div>
      </div>
      <div class="onderdeel">
        <div>
          <h3>Trendanalyse meerdere jaren</h3>
          <p>Vergelijking met voorgaande boekjaren om patronen en ontwikkelingen inzichtelijk te maken.</p>
        </div>
      </div>
      <div class="onderdeel">
        <div>
          <h3>Openstaande posten</h3>
          <p>Overzicht van debiteuren en crediteuren. Zijn openstaande bedragen inmiddels vereffend?</p>
        </div>
      </div>
      <div class="onderdeel">
        <div>
          <h3>Advies aan de vergadering</h3>
          <p>Duidelijk advies: goedkeuring, voorwaardelijke goedkeuring of aanhouding — met concrete voorwaarden.</p>
        </div>
      </div>
    </div>
  </div>
</section>

<section style="background:#F6F9FF">
  <div class="container" style="text-align:center">
    <p class="section-label">Veelgestelde vragen</p>
    <h2>Vragen over het <em>kascommissie rapport</em></h2>
    <div class="faq-list">
      <div class="faq-item" style="text-align:left">
        <h3>Wat moet er in een kascommissie rapport staan?</h3>
        <p>Een volledig kascommissie rapport bevat minimaal: de opdracht en werkzaamheden, bevindingen over de jaarrekening, controle van bankrekeningen en facturen, openstaande posten, en een advies aan de ledenvergadering over decharge. Slimme Kascontrole genereert al deze onderdelen automatisch.</p>
      </div>
      <div class="faq-item" style="text-align:left">
        <h3>Mag een kascommissie een extern rapport gebruiken?</h3>
        <p>Ja. De kascommissie is verantwoordelijk voor de controle, maar mag daarvoor externe hulpmiddelen inzetten. Slimme Kascontrole ondersteunt de kascommissie bij het opstellen van het rapport — de kascommissie blijft verantwoordelijk voor de inhoud.</p>
      </div>
      <div class="faq-item" style="text-align:left">
        <h3>Hoe snel ontvang ik het rapport?</h3>
        <p>Direct na betaling wordt uw rapport gegenereerd. U hoeft niet te wachten op een afspraak of handmatige verwerking.</p>
      </div>
      <div class="faq-item" style="text-align:left">
        <h3>Werkt het voor VvE's, sportverenigingen én stichtingen?</h3>
        <p>Ja. Slimme Kascontrole werkt voor alle Nederlandse verenigingen en organisaties met een kascommissie — VvE's, sportverenigingen, buurtverenigingen, stichtingen en meer.</p>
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
    <h2 style="color:white;text-align:center;margin-bottom:16px">Klaar voor uw kascommissie rapport?</h2>
    <p class="section-sub" style="color:rgba(255,255,255,0.75);text-align:center;margin:0 auto 32px">Maak gratis een account aan en ontvang direct uw professionele rapport.</p>
    <div style="display:flex;gap:16px;justify-content:center;flex-wrap:wrap">
      <a href="/registreer" class="btn-primary">Gratis account aanmaken</a>
      <a href="/" style="color:rgba(255,255,255,0.8);font-size:0.9rem;font-weight:500;text-decoration:none;display:flex;align-items:center">← Terug naar home</a>
    </div>
  </div>
</section>
`
