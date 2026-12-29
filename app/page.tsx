import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Slimme Kascontrole – Kascontrole rapport voor VvE, sportvereniging & stichting',
  description: 'Volledig gecontroleerd kascontrole rapport voor uw VvE, sportvereniging of stichting. Kascommissie klaar in minuten. Eenmalig €59 incl. btw — geen abonnement.',
  alternates: { canonical: '/' },
}

export default function Home() {
  return <div dangerouslySetInnerHTML={{ __html: html }} />
}

const html = `<!DOCTYPE html>
<html lang="nl">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<link rel="preconnect" href="https://fonts.googleapis.com"/>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>
<link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=Playfair+Display:ital,wght@0,700;1,400&display=swap" rel="stylesheet"/>
<style>
:root{--ink:#10204D;--soft:#475578;--line:#dbe3f5;--blue:#2F5BFF;--paper:#EAF1FF}
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth;overflow-x:hidden}
body{font-family:'Outfit',sans-serif;color:var(--ink);background:white;line-height:1.7;overflow-x:hidden}
a{color:var(--blue)}
h1,h2{font-family:'Outfit',sans-serif;font-weight:600;letter-spacing:-0.025em;line-height:1.12}
h1 em{font-style:normal;color:var(--blue)}
h1{font-size:clamp(2.1rem,4.4vw,3.3rem);margin-bottom:22px}
h2{font-size:clamp(1.6rem,2.8vw,2.2rem);margin-bottom:16px}
h3{font-size:1.02rem;margin-bottom:6px}
p{color:var(--soft)}
.wrap{max-width:1080px;margin:0 auto;padding:0 24px}
section{padding:96px 0;scroll-margin-top:72px}
.alt{background:var(--paper)}
.seizoen{font-weight:600;color:var(--blue);margin-bottom:12px}
.snel{display:block;font-size:0.55em;margin-top:12px;letter-spacing:-0.01em}
.hulp{margin-top:36px;font-size:0.94rem;scroll-margin-top:96px}
.two{display:grid;grid-template-columns:1fr 1fr;gap:72px;align-items:center}
.top{align-items:start}
.lead{font-size:1.08rem;max-width:520px}

nav{position:fixed;top:0;left:0;right:0;z-index:200;height:72px;background:white;border-bottom:1px solid var(--line);display:flex;align-items:center;justify-content:space-between;padding:0 40px}
.logo{display:flex;align-items:center;gap:10px;text-decoration:none;font-weight:600;font-size:1.2rem;letter-spacing:-0.01em;color:var(--ink)}
.logo b{font-weight:600;color:var(--blue)}
.logo i{width:36px;height:36px;border-radius:11px;background:var(--blue);display:flex;align-items:center;justify-content:center}
.nav-links{display:flex;gap:28px;list-style:none;align-items:center}
.nav-links a{font-size:0.92rem;text-decoration:none;color:var(--soft)}
.nav-links a:hover{color:var(--ink)}
.hamburger{display:none;background:none;border:1px solid var(--line);border-radius:6px;padding:8px;flex-direction:column;gap:4px;cursor:pointer}
.ham-bar{display:block;width:20px;height:2px;background:var(--ink);transition:all .3s}
.mobile-menu{display:none;position:fixed;top:72px;left:0;right:0;background:white;border-bottom:1px solid var(--line);z-index:199;padding:12px 24px 20px}
.mobile-menu a{display:block;padding:11px 0;color:var(--ink);text-decoration:none}

.btn{display:inline-block;padding:13px 26px;border-radius:12px;font-weight:600;text-decoration:none;border:1.5px solid var(--blue);background:var(--blue);color:white!important;font-family:'Outfit',sans-serif;font-size:0.95rem;cursor:pointer}
.btn-line{background:transparent;color:var(--blue)!important}
.btn-small{padding:8px 18px;font-size:0.88rem}
.actions{display:flex;gap:12px;flex-wrap:wrap;margin:30px 0 14px}
.note{font-size:0.88rem}
.textlink{background:none;border:none;padding:0;color:var(--blue);font:inherit;font-weight:600;cursor:pointer;text-decoration:none}

.hero{padding:150px 0 96px;background:var(--paper)}
.sheet{background:#1B2F6E;color:white;border-radius:16px;padding:34px;box-shadow:0 24px 60px rgba(27,47,110,.25)}
.sheet h2{font-size:1.45rem;line-height:1.3;margin:0 0 6px;color:white}
.sheet p{color:#C7D6FF;margin:0 0 18px}
.sheet ul{list-style:none;margin:0 0 22px;padding:0}
.sheet li{padding:6px 0 6px 28px;position:relative}
.sheet li::before{content:'✓';position:absolute;left:0;color:#5EEAD4;font-weight:700}
.sheet .sheet-btn{display:block;background:white;color:#1B2F6E;text-align:center;border-radius:10px;padding:14px;font-weight:700;text-decoration:none}
.sheet .sheet-btn:hover{background:#EAF1FF}
.sheet small{display:block;text-align:center;color:#C7D6FF;margin-top:10px;font-size:0.82rem}

.midden{text-align:center}
.eyebrow{font-weight:600;color:var(--blue);margin-bottom:12px}
.sub{max-width:600px;margin:0 auto 44px}
.stappenplan{max-width:760px;margin:0 auto;text-align:left}
.stap{display:flex;gap:22px;position:relative;padding-bottom:32px}
.stap:last-child{padding-bottom:0}
.stap-lijn{position:absolute;left:19px;top:40px;bottom:0;width:2px;background:var(--line)}
.stap:last-child .stap-lijn{display:none}
.stap-num{width:40px;height:40px;border-radius:12px;background:var(--blue);color:white;display:flex;align-items:center;justify-content:center;font-weight:600;flex-shrink:0}
.stap-content h3{margin-top:7px}
.stap-content p{font-size:0.92rem}

@media(min-width:901px){
  .stappenplan{display:grid;grid-template-columns:repeat(4,1fr);gap:24px;max-width:1032px}
  .stap{flex-direction:column;align-items:center;text-align:center;gap:14px;padding-bottom:0}
  .stap-lijn{left:calc(50% + 28px);top:19px;bottom:auto;width:calc(100% - 32px);height:2px}
  .stap-content h3{margin-top:0}
}
.rows{list-style:none;border-top:1px solid var(--line)}
.rows li{border-bottom:1px solid var(--line);padding:14px 0;color:var(--soft)}
.rows h3{color:var(--ink)}
.sources a{display:flex;justify-content:space-between;gap:16px;text-decoration:none;color:var(--soft)}
.sources b{color:var(--ink)}

.founder{display:flex;gap:16px;align-items:center;margin-top:24px}
.founder img{width:80px;height:80px;border-radius:50%;object-fit:cover;object-position:center top}

details{border-bottom:1px solid var(--line);padding:16px 0}
summary{cursor:pointer;font-weight:600}
details p{margin-top:8px;font-size:0.94rem}

.cta{background:var(--ink);text-align:center}
.cta h2{color:white}
.cta p{color:#c7d6ff;margin-bottom:28px}
footer{background:var(--ink);border-top:1px solid #2a3b6e;padding:28px 40px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:16px;font-size:0.82rem;color:#9ca3af}
footer a{color:#9ca3af;text-decoration:none;margin-right:18px}
.footer-meer{flex-basis:100%;display:flex;flex-wrap:wrap;gap:8px 0;border-top:1px solid #2a3b6e;padding-top:18px}

#video-modal{display:none;position:fixed;inset:0;background:rgba(0,0,0,.75);z-index:999;align-items:center;justify-content:center;padding:20px}

@media(min-width:901px) and (max-width:1100px){
  nav{padding:0 20px}
  .nav-links{display:none}
  .hamburger{display:flex}
}
@media(max-width:900px){
  nav{padding:0 20px}
  .nav-links{display:none}
  .hamburger{display:flex}
  section{padding:64px 0}
  .hero{padding:112px 0 64px}
  .two{grid-template-columns:1fr;gap:44px}
  footer{padding:28px 20px}
}
@media(max-width:520px){
  .sheet{padding:22px}
  .actions .btn{width:100%;text-align:center}
}
</style>
</head>
<body>

<nav id="navbar">
  <a href="/" class="logo"><i><svg width="20" height="20" viewBox="0 0 22 22" fill="none"><polyline points="3,12 9,18 19,6" stroke="white" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="18.5" cy="17" r="2.4" fill="#5EEAD4"/></svg></i><span>slimme<b>kascontrole</b></span></a>
  <ul class="nav-links">
    <li><a href="#hoe-het-werkt">Hoe het werkt</a></li>
    <li><a href="#waarom">Waarom</a></li>
    <li><a href="#over-ons">Over ons</a></li>
    <li><a href="#contact">Contact</a></li>
    <li><a href="/registreer?mode=login">Inloggen</a></li>
    <li><a href="/registreer" class="btn btn-small">Account aanmaken</a></li>
  </ul>
  <button class="hamburger" id="hamburger" onclick="toggleMenu()" aria-label="Menu">
    <span class="ham-bar" id="bar1"></span><span class="ham-bar" id="bar2"></span><span class="ham-bar" id="bar3"></span>
  </button>
</nav>

<div class="mobile-menu" id="mobile-menu">
  <a href="#hoe-het-werkt" onclick="closeMenu()">Hoe het werkt</a>
  <a href="#waarom" onclick="closeMenu()">Waarom</a>
  <a href="#over-ons" onclick="closeMenu()">Over ons</a>
  <a href="#contact" onclick="closeMenu()">Contact</a>
  <a href="/registreer?mode=login" onclick="closeMenu()">Inloggen</a>
  <a href="/registreer">Account aanmaken</a>
</div>

<section class="hero">
  <div class="wrap two">
    <div>
      <p class="seizoen">2027: weer tijd voor de ledenvergadering</p>
      <h1>Kascontrole voor uw <em>VvE of vereniging</em><span class="snel">Klaar in een paar minuten</span></h1>
      <p class="lead">Upload de financiële stukken. Wij doen het handmatige controlewerk, u voert het gesprek over de inhoud.</p>
      <div class="actions">
        <a href="/registreer" class="btn">Account aanmaken</a>
        <a href="/voorbeeldrapport-slimme-kascontrole.pdf" target="_blank" rel="noopener" class="btn btn-line">Voorbeeldrapport bekijken</a>
      </div>
      <p class="note">Liever eerst kijken? <button class="textlink" onclick="document.getElementById('video-modal').style.display='flex'">Bekijk de instructievideo</button></p>
    </div>
    <div>
      <div class="sheet">
        <h2>Geen avonden meer door mappen bladeren</h2>
        <p>U uploadt, wij controleren.</p>
        <ul>
          <li>Analyse van inkomsten en uitgaven</li>
          <li>Controle van banksaldi en boekingen</li>
          <li>Analyse van openstaande posten</li>
          <li>Inzichtelijke tabellen en bevindingen</li>
          <li>Risico-indeling per aandachtspunt</li>
          <li>Advies voor de Algemene Ledenvergadering</li>
        </ul>
        <a href="/registreer" class="sheet-btn">Upload uw stukken</a>
        <small>Eenmalig €59 incl. btw, geen abonnement</small>
      </div>
    </div>
  </div>
</section>

<section id="hoe-het-werkt">
  <div class="wrap midden">
    <p class="eyebrow">Hoe het werkt</p>
    <h2>Kascontrole in vier stappen</h2>
    <p class="sub">Boekhoudkundige kennis heeft u niet nodig.</p>
    <div class="stappenplan">
      <div class="stap">
        <div class="stap-lijn"></div>
        <div class="stap-num">1</div>
        <div class="stap-content">
          <h3>Vereniging toevoegen</h3>
          <p>Maak gratis een account aan en voeg uw VvE, vereniging of stichting toe.</p>
        </div>
      </div>
      <div class="stap">
        <div class="stap-lijn"></div>
        <div class="stap-num">2</div>
        <div class="stap-content">
          <h3>Boekjaar kiezen</h3>
          <p>Kies het jaar waarover u het rapport wilt ontvangen.</p>
        </div>
      </div>
      <div class="stap">
        <div class="stap-lijn"></div>
        <div class="stap-num">3</div>
        <div class="stap-content">
          <h3>Stukken uploaden</h3>
          <p>Jaarrekening of financieel overzicht als PDF, Excel of CSV. Een MJOP mag erbij.</p>
        </div>
      </div>
      <div class="stap">
        <div class="stap-lijn"></div>
        <div class="stap-num">4</div>
        <div class="stap-content">
          <h3>Betalen en ontvangen</h3>
          <p>Betaal €59 via iDEAL en download uw rapport als PDF.</p>
        </div>
      </div>
    </div>
    <p class="hulp" id="handleidingen">Hulp bij het exporteren van uw gegevens: <a href="/bronnen/twinq">Twinq</a> · <a href="/bronnen/isabel-yuki">Isabel of Yuki</a> · <a href="/bronnen/eigen-excel">Eigen Excel</a></p>
  </div>
</section>

<section id="waarom" class="alt">
  <div class="wrap two top">
    <div>
      <h2>Dit controleren wij</h2>
      <p>Het bestuur legt aan de ledenvergadering verantwoording af over het geld. De kascommissie controleert of dat klopt. Het rapport loopt de aangeleverde stukken na en vermeldt wat niet gelezen kon worden.</p>
      <p style="margin-top:14px">Upload ook uw Meerjarenonderhoudsplan, dan vergelijkt het rapport de geplande kosten met wat u reserveert, met een advies over de VvE-bijdrage.</p>
    </div>
    <ul class="rows">
      <li>Sluiten de banksaldi aan op de boekhouding?</li>
      <li>Zijn er ongebruikelijke of dubbele posten?</li>
      <li>Wijken kosten sterk af van begroting of vorig jaar?</li>
      <li>Staan er debiteuren of crediteuren open?</li>
      <li>Zijn contracten en verzekeringen nog actueel?</li>
      <li>Is de reservering genoeg voor het geplande onderhoud?</li>
    </ul>
  </div>
</section>

<section id="over-ons">
  <div class="wrap">
    <h2>Ontstaan uit eigen ervaring</h2>
    <p style="max-width:680px">Als lid van de kascommissie van mijn eigen VvE controleerde ik een paar facturen en hoopte dat de rest klopte. Dat moest makkelijker en vollediger kunnen.</p>
    <div class="founder">
      <img src="/willem-jan.jpg" alt="Willem-Jan Versteegh"/>
      <p><b style="color:var(--ink)">Willem-Jan Versteegh</b><br/>Oprichter · Vertras B.V., Bergschenhoek</p>
    </div>
  </div>
</section>

<section id="contact" class="alt">
  <div class="wrap two top">
    <div>
      <h2>Vragen? Neem contact op</h2>
      <ul class="rows">
        <li><h3>Bellen</h3><a href="tel:0624235829">06-24235829</a> op werkdagen</li>
        <li><h3>E-mail</h3><a href="mailto:info@vertras.nl">info@vertras.nl</a>, reactie binnen 1 werkdag</li>
        <li><h3>WhatsApp</h3><a href="https://wa.me/31624235829?text=Hallo%2C%20ik%20heb%20een%20vraag%20over%20mijn%20kascontrole." target="_blank">Start een chat</a></li>
      </ul>
    </div>
    <div>
      <h2>Veelgestelde vragen</h2>
        <details><summary>Hoe snel ontvang ik mijn rapport?</summary><p>Direct na betaling kunt u op "Genereer rapport" klikken. Het rapport wordt automatisch gegenereerd op basis van uw geüploade bestanden.</p></details>
        <details><summary>Welke bestanden kan ik uploaden?</summary><p>PDF, Excel (.xlsx, .xls) en CSV. Exporteer vanuit Twinq, Isabel, Yuki of uw eigen kasboek. Voor VvE's kunt u ook het MJOP (Meerjarenonderhoudsplan) als PDF uploaden — wij analyseren dan ook de geplande onderhoudskosten voor de komende jaren.</p></details>
        <details><summary>Is mijn financiële data veilig?</summary><p>Uw bestanden worden versleuteld opgeslagen op servers binnen de Europese Unie. Wij verkopen geen gegevens. Voor de analyse verwerkt onze AI-leverancier Anthropic de bestanden, mogelijk buiten de EU.</p></details>
        <details><summary>Wat gebeurt er als ik het MJOP upload?</summary><p>Als u het MJOP uploadt, analyseren wij de geplande werkzaamheden per jaar en de geraamde kosten per onderdeel (dak, lift, gevel, etc.). Wij vergelijken dit met de huidige jaarlijkse dotaties en geven een concreet advies: zijn de reserveringen toereikend, of moet de VvE-bijdrage omhoog? Zo ja, dan staat er in het rapport ook <strong>met hoeveel per jaar per appartement</strong> de bijdrage verhoogd moet worden.</p></details>
        <details><summary>Is kascontrole verplicht voor mijn vereniging?</summary><p>Voor VvE's en verenigingen is een kascommissie wettelijk verplicht (artikel 2:48 BW, voor VvE's via artikel 5:135), tenzij een accountant de stukken controleert of er een raad van commissarissen is. Stichtingen hebben die plicht niet, tenzij de statuten dit voorschrijven. In alle gevallen helpt een professioneel kascontrolerapport uw kascommissie sterk op de ALV te staan.</p></details>
    </div>
  </div>
</section>

<section class="cta" id="tarieven">
  <div class="wrap">
    <h2>Klaar voor uw volgende ledenvergadering?</h2>
    <p>Eenmalig €59 incl. btw, geen abonnement.</p>
    <a href="/registreer" class="btn">Account aanmaken</a>
  </div>
</section>

<footer>
  <span>© 2026 Slimme Kascontrole · Vertras B.V. · KvK 59010215</span>
  <div>
    <a href="/voorwaarden">Voorwaarden</a><a href="/privacyverklaring">Privacyverklaring</a><a href="/mijn-omgeving">Mijn omgeving</a>
  </div>
  <div class="footer-meer">
    <a href="/vve-kascontrole">VvE-kascontrole</a>
    <a href="/vve-kascontrole-checklist">Checklist kascontrole</a>
    <a href="/bronnen/controle-jaarrekening-vve">Jaarrekening VvE controleren</a>
    <a href="/vve-kascommissie">VvE-kascommissie</a>
    <a href="/kascommissie-rapport">Kascommissierapport</a>
    <a href="/sportvereniging-kascontrole">Sportvereniging</a>
    <a href="/stichting-kascontrole">Stichting</a>
  </div>
</footer>

<div id="video-modal" onclick="if(event.target===this){document.getElementById('video-modal').style.display='none';document.getElementById('instructie-video').pause()}">
  <div style="width:100%;max-width:860px;position:relative">
    <button onclick="document.getElementById('video-modal').style.display='none';document.getElementById('instructie-video').pause()" aria-label="Sluiten" style="position:absolute;top:-44px;right:0;background:none;border:none;color:white;font-size:1.8rem;cursor:pointer">&times;</button>
    <video id="instructie-video" controls preload="none" style="width:100%;display:block;background:#10204D">
      <source src="/instructiefilm.mp4" type="video/mp4"/>
    </video>
  </div>
</div>

<script>
window.addEventListener('scroll',()=>{
  document.getElementById('navbar').classList.toggle('scrolled',window.scrollY>10)
})
const obs=new IntersectionObserver((entries)=>{
  entries.forEach((e,i)=>{if(e.isIntersecting)setTimeout(()=>e.target.classList.add('visible'),i*60)})
},{threshold:0.1})
document.querySelectorAll('.fade-in').forEach(el=>obs.observe(el))

function toggleMenu(){
  const menu=document.getElementById('mobile-menu')
  const b1=document.getElementById('bar1')
  const b2=document.getElementById('bar2')
  const b3=document.getElementById('bar3')
  const open=menu.style.display==='block'
  menu.style.display=open?'none':'block'
  b1.style.transform=open?'':'translateY(6px) rotate(45deg)'
  b2.style.opacity=open?'1':'0'
  b3.style.transform=open?'':'translateY(-6px) rotate(-45deg)'
}
function closeMenu(){
  document.getElementById('mobile-menu').style.display='none'
  document.getElementById('bar1').style.transform=''
  document.getElementById('bar2').style.opacity='1'
  document.getElementById('bar3').style.transform=''
}
document.addEventListener('click',function(e){
  const menu=document.getElementById('mobile-menu')
  const ham=document.getElementById('hamburger')
  if(menu&&menu.style.display==='block'&&!menu.contains(e.target)&&!ham.contains(e.target))closeMenu()
})
document.addEventListener('keydown',function(e){
  if(e.key==='Escape'){
    const modal=document.getElementById('video-modal')
    if(modal&&modal.style.display==='flex'){
      modal.style.display='none'
      const video=document.getElementById('instructie-video')
      if(video)video.pause()
    }
  }
})
;(function(){
  try{
    const authKey=Object.keys(localStorage).find(k=>k.startsWith('sb-')&&k.endsWith('-auth-token'))
    if(authKey){
      const d=JSON.parse(localStorage.getItem(authKey)||'{}')
      if(d.access_token){
        document.querySelectorAll('a[href="/registreer?mode=login"]').forEach(function(el){
          el.textContent='Mijn omgeving'
          el.href='/mijn-omgeving'
        })
      }
    }
  }catch(e){}
})()
</script>
</body>
</html>`
