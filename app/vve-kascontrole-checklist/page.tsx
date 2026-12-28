import type { Metadata } from 'next'
import InfoPagina from '@/components/InfoPagina'

export const metadata: Metadata = {
  title: 'VvE Kascontrole Checklist – Alles wat u nodig heeft',
  description: 'Volledige VvE kascontrole checklist. Welke documenten heeft u nodig? Wat moet er gecontroleerd worden? Download uw checklist of laat Slimme Kascontrole het voor u doen voor €59.',
  alternates: { canonical: '/vve-kascontrole-checklist' },
  openGraph: { title: 'VvE Kascontrole Checklist – Alles wat u nodig heeft | Slimme Kascontrole', description: 'Volledige VvE kascontrole checklist. Of laat Slimme Kascontrole het voor u doen voor €59.', url: 'https://www.slimmekascontrole.nl/vve-kascontrole-checklist', images: [{ url: '/og-image.jpg', width: 1200, height: 630 }] },
  twitter: { card: 'summary_large_image', title: 'VvE Kascontrole Checklist – Alles wat u nodig heeft | Slimme Kascontrole', images: ['/og-image.jpg'] },
}

export default function VveKascontroleChecklist() {
  return <InfoPagina html={html} />
}

const html = `
<section class="hero">
  <div class="hero-content">
    <div class="breadcrumb"><a href="/">Home</a> › VvE Kascontrole Checklist</div>
    <div class="hero-eyebrow">Compleet overzicht voor uw kascommissie</div>
    <h1>VvE Kascontrole Checklist — <em>alles wat u nodig heeft</em></h1>
    <p class="hero-sub">Welke documenten heeft u nodig voor de kascontrole? Wat moet er allemaal worden gecontroleerd? Deze volledige checklist helpt uw kascommissie op weg — of laat Slimme Kascontrole het voor u doen voor €59.</p>
    <a href="/registreer" class="btn-primary">Direct starten voor €59</a>
    <a href="#checklist" class="btn-ghost">Bekijk de checklist →</a>
  </div>
</section>

<!-- CHECKLIST DOCUMENTEN -->
<section id="checklist">
  <div class="container">
    <div style="text-align:center;margin-bottom:48px">
      <p class="section-label">De checklist</p>
      <h2>Welke documenten heeft u nodig voor de <em>VvE kascontrole</em>?</h2>
      <p class="section-sub" style="margin:0 auto">Een volledige kascontrole vereist de juiste documenten. Zorg dat u deze heeft voordat u begint.</p>
    </div>
    <div class="checklist-grid">
      <div class="checklist-card">
        <h3>Financiële documenten</h3>
        <div class="check-item"><span class="check">✓</span><span><strong>Jaarrekening</strong> — de officiële jaarrekening van de VvE over het te controleren boekjaar</span></div>
        <div class="check-item"><span class="check">✓</span><span><strong>Bankafschriften</strong> — alle bankafschriften van alle rekeningen over het volledige boekjaar</span></div>
        <div class="check-item"><span class="check">✓</span><span><strong>Resultatenrekening</strong> — overzicht van alle inkomsten en uitgaven per categorie</span></div>
        <div class="check-item"><span class="check">✓</span><span><strong>Balans</strong> — overzicht van bezittingen en schulden per einde boekjaar</span></div>
        <div class="check-item"><span class="check">✓</span><span><strong>Reserveoverzicht</strong> — stand van het reservefonds begin en einde boekjaar</span></div>
        <div class="check-item"><span class="check">✓</span><span><strong>Begroting</strong> — de goedgekeurde begroting voor vergelijking met werkelijke kosten</span></div>
      </div>
      <div class="checklist-card">
        <h3>Betalingen & facturen</h3>
        <div class="check-item"><span class="check">✓</span><span><strong>Betaalde facturen</strong> — kopieën van alle facturen die zijn betaald in het boekjaar</span></div>
        <div class="check-item"><span class="check">✓</span><span><strong>Contributie-overzicht</strong> — overzicht van wie heeft betaald en wie nog niet</span></div>
        <div class="check-item"><span class="check">✓</span><span><strong>Eigenaarssaldi</strong> — openstaande vorderingen op eigenaars</span></div>
        <div class="check-item"><span class="check">✓</span><span><strong>Crediteurensaldi</strong> — openstaande schulden aan leveranciers</span></div>
        <div class="check-item"><span class="check">✓</span><span><strong>Stortingsbewijzen</strong> — bewijs van ontvangen betalingen</span></div>
      </div>
      <div class="checklist-card">
        <h3>Contracten & verzekeringen</h3>
        <div class="check-item"><span class="check">✓</span><span><strong>Lopende contracten</strong> — overzicht van alle contracten met leveranciers en dienstverleners</span></div>
        <div class="check-item"><span class="check">✓</span><span><strong>Verzekeringspolissen</strong> — kopieën van alle verzekeringsdekkingen van de VvE</span></div>
        <div class="check-item"><span class="check">✓</span><span><strong>Onderhoudscontracten</strong> — contracten voor lift, cv-installatie, groenonderhoud etc.</span></div>
        <div class="check-item"><span class="check">✓</span><span><strong>Abonnementen</strong> — alle lopende abonnementen en servicecontracten</span></div>
        <div class="check-item"><span class="check">✓</span><span><strong>Beheerovereenkomst</strong> — contract met de VvE-beheerder indien van toepassing</span></div>
      </div>
      <div class="checklist-card">
        <h3>Vergaderstukken</h3>
        <div class="check-item"><span class="check">✓</span><span><strong>Notulen ALV</strong> — notulen van de vorige algemene ledenvergadering</span></div>
        <div class="check-item"><span class="check">✓</span><span><strong>Vergaderbesluiten</strong> — overzicht van alle financiële besluiten die zijn genomen</span></div>
        <div class="check-item"><span class="check">✓</span><span><strong>Splitsingsakte</strong> — bij twijfel over verdeling van kosten</span></div>
        <div class="check-item"><span class="check">✓</span><span><strong>MJOP</strong> — Meerjarenonderhoudsplan voor vergelijking met reservefonds</span></div>
      </div>
    </div>
    <div class="callout" style="max-width:1100px;margin:32px auto 0">
      <strong>Tip:</strong> Heeft u een externe VvE-beheerder? Vraag hem of haar om een financieel exportbestand (PDF of Excel). De meeste beheersoftware zoals Twinq en Isabel ondersteunt dit. Onze handleidingen leggen per programma precies uit hoe u dit doet.
    </div>
  </div>
</section>

<!-- WAT WORDT GECONTROLEERD -->
<section style="background:#F6F9FF">
  <div class="container">
    <div style="text-align:center;margin-bottom:48px">
      <p class="section-label">De controle</p>
      <h2>Wat wordt er <em>gecontroleerd</em> bij een VvE kascontrole?</h2>
      <p class="section-sub" style="margin:0 auto">Een volledige kascontrole gaat verder dan alleen de cijfers. Dit zijn de punten waar Slimme Kascontrole op let, voor zover uw stukken de informatie bevatten.</p>
    </div>
    <div class="checklist-grid" style="gap:16px">
      <div class="checklist-card">
        <h3>Financiële controle</h3>
        <div class="check-item"><span class="check">✓</span><span>Aansluiting begin- en eindsaldo met bankafschriften</span></div>
        <div class="check-item"><span class="check">✓</span><span>Volledigheid van alle inkomsten</span></div>
        <div class="check-item"><span class="check">✓</span><span>Juistheid van alle uitgaven en facturen</span></div>
        <div class="check-item"><span class="check">✓</span><span>Dubbele of ongebruikelijke posten</span></div>
        <div class="check-item"><span class="check">✓</span><span>Exploitatieresultaat vs begroting</span></div>
        <div class="check-item"><span class="check">✓</span><span>Stand en opbouw reservefonds</span></div>
        <div class="check-item"><span class="check">✓</span><span>Openstaande debiteuren en crediteuren</span></div>
      </div>
      <div class="checklist-card">
        <h3>Contracten & abonnementen</h3>
        <div class="check-item"><span class="check">✓</span><span>Zijn alle contracten nog actueel?</span></div>
        <div class="check-item"><span class="check">✓</span><span>Verlopen er contracten binnenkort?</span></div>
        <div class="check-item"><span class="check">✓</span><span>Worden alle abonnementen nog gebruikt?</span></div>
        <div class="check-item"><span class="check">✓</span><span>Is de verzekeringsdekking nog voldoende?</span></div>
        <div class="check-item"><span class="check">✓</span><span>Zijn onderhoudscontracten conform besluiten?</span></div>
        <div class="check-item"><span class="check">✓</span><span>Beheert de beheerder uw geld correct?</span></div>
        <div class="check-item"><span class="check">✓</span><span>Trendanalyse over meerdere jaren</span></div>
      </div>
    </div>
  </div>
</section>

<!-- VERGELIJKING -->
<section>
  <div class="container" style="text-align:center">
    <p class="section-label">Vergelijking</p>
    <h2>Zelf doen, uitbesteden of <em>Slimme Kascontrole</em>?</h2>
    <p class="section-sub" style="margin:0 auto 40px">Kies de optie die het beste past bij uw VvE.</p>
    <div class="vs-table">
      <div class="vs-header">
        <div></div>
        <div>Traditioneel</div>
        <div>Slimme Kascontrole</div>
      </div>
      <div class="vs-row">
        <div class="vs-label">Kosten</div>
        <div>Eigen tijd of accountant</div>
        <div style="color:#16a34a;font-weight:700">€59</div>
      </div>
      <div class="vs-row">
        <div class="vs-label">Tijd</div>
        <div>Dagen/weken</div>
        <div style="color:#16a34a;font-weight:700">Minuten</div>
      </div>
      <div class="vs-row">
        <div class="vs-label">Volledige controle</div>
        <div class="vs-check">✓</div>
        <div class="vs-check">✓</div>
      </div>
      <div class="vs-row">
        <div class="vs-label">Contractencheck</div>
        <div class="vs-check">✓</div>
        <div class="vs-check">✓</div>
      </div>
      <div class="vs-row">
        <div class="vs-label">Trendanalyse</div>
        <div class="vs-cross">✗</div>
        <div class="vs-check">✓</div>
      </div>
      <div class="vs-row">
        <div class="vs-label">Direct beschikbaar</div>
        <div class="vs-cross">✗</div>
        <div class="vs-check">✓</div>
      </div>
      <div class="vs-row">
        <div class="vs-label">Geen abonnement</div>
        <div class="vs-cross">✗</div>
        <div class="vs-check">✓</div>
      </div>
    </div>
  </div>
</section>

<!-- FAQ -->
<section style="background:#F6F9FF">
  <div class="container" style="text-align:center">
    <p class="section-label">Veelgestelde vragen</p>
    <h2>Vragen over de <em>VvE kascontrole checklist</em></h2>
    <div class="faq-list">
      <div class="faq-item" style="text-align:left">
        <h3>Moet ik alle documenten hebben voordat ik kan starten?</h3>
        <p>U heeft minimaal een financieel overzicht of jaarrekening nodig. Hoe meer documenten u uploadt, hoe completer het rapport wordt. Slimme Kascontrole geeft aan welke informatie eventueel nog ontbreekt.</p>
      </div>
      <div class="faq-item" style="text-align:left">
        <h3>In welk formaat moet ik de bestanden aanleveren?</h3>
        <p>Slimme Kascontrole accepteert PDF, Excel (xlsx) en CSV bestanden. De meeste VvE-beheersoftware kan deze formaten exporteren. Onze handleidingen leggen per programma uit hoe u dit doet.</p>
      </div>
      <div class="faq-item" style="text-align:left">
        <h3>Hoe lang duurt de kascontrole?</h3>
        <p>Na het uploaden van uw bestanden en betaling ontvangt u direct uw rapport. U hoeft niet te wachten op een afspraak of handmatige verwerking.</p>
      </div>
      <div class="faq-item" style="text-align:left">
        <h3>Kan ik bestanden van meerdere jaren uploaden?</h3>
        <p>Ja. U kunt bestanden van meerdere boekjaren uploaden voor een diepgaande trendanalyse. U betaalt slechts eenmalig €59 voor het rapport over het gewenste boekjaar.</p>
      </div>
    </div>
  </div>
</section>

<section class="cta-section">
  <div class="container">
    <h2 style="color:white;text-align:center;margin-bottom:16px">Klaar om te starten?</h2>
    <p class="section-sub" style="color:rgba(255,255,255,0.75);text-align:center;margin:0 auto 32px">Upload uw bestanden en ontvang direct uw professionele VvE kascontrolerapport voor €59.</p>
    <div style="display:flex;gap:16px;justify-content:center;flex-wrap:wrap">
      <a href="/registreer" class="btn-primary">Gratis account aanmaken</a>
      <a href="/" style="color:rgba(255,255,255,0.8);font-size:0.9rem;font-weight:500;text-decoration:none;display:flex;align-items:center">← Terug naar home</a>
    </div>
  </div>
</section>
`
