import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'

// Gedeelde opmaak van de informatiepagina's, gelijk aan de homepage
const stijl = `
html{scroll-behavior:smooth}
body{margin:0;background:white}
.info{font-family:'Outfit',sans-serif;color:#10204D;line-height:1.7;padding-top:72px}
.info *{box-sizing:border-box;margin:0;padding:0;min-width:0}
.info a{color:#2F5BFF}
.info p{color:#475578}
.info h1,.info h2{font-weight:600;letter-spacing:-0.025em;line-height:1.12}
.info h1{font-size:clamp(2.1rem,4.4vw,3.3rem);margin-bottom:22px}
.info h2{font-size:clamp(1.6rem,2.8vw,2.2rem);margin-bottom:16px}
.info h3{font-size:1.02rem;font-weight:600;line-height:1.4;margin-bottom:6px}
.info h1 em{font-style:normal;color:#2F5BFF}
.info h2 em{font-style:normal}
.info section{padding:88px 24px;scroll-margin-top:72px}
.info .container{max-width:1032px;margin:0 auto}
.info .hero{background:#EAF1FF;padding:80px 24px}
.info .hero-content{max-width:1032px;margin:0 auto}
.info .hero-content h1{max-width:760px}
.info .breadcrumb{font-size:0.85rem;color:#475578;margin-bottom:20px}
.info .breadcrumb a{color:#475578;text-decoration:none}
.info .hero-eyebrow,.info .section-label{font-weight:600;color:#2F5BFF;margin-bottom:12px}
.info .hero-sub{font-size:1.08rem;max-width:600px;margin-bottom:30px}
.info .section-sub{max-width:600px;margin-bottom:44px}
.info .btn-primary{display:inline-block;padding:13px 26px;border-radius:12px;font-weight:600;font-size:0.95rem;text-decoration:none;background:#2F5BFF;border:1.5px solid #2F5BFF;color:white;margin-right:14px}
.info .btn-ghost{font-weight:600;font-size:0.95rem;text-decoration:none}
.info .two-col{display:grid;grid-template-columns:1fr 1fr;gap:72px;align-items:center}
.info .text-body p{margin-bottom:16px}
.info .text-body p.section-label{color:#2F5BFF;margin-bottom:12px}
.info .callout{border-left:3px solid #2F5BFF;background:#EAF1FF;border-radius:0 8px 8px 0;padding:16px 20px;margin:22px 0;font-size:0.94rem;color:#1B2F6E}
.info .feature p,.info .onderdeel p,.info .taak p,.info .stap-content p,.info .faq-item p{font-size:0.92rem}
.info .features-grid,.info .taken-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:32px}
.info .onderdelen-grid,.info .rapport-onderdelen{display:grid;grid-template-columns:1fr 1fr;gap:32px}
.info .feature,.info .taak,.info .onderdeel{border-top:1px solid #dbe3f5;padding-top:18px}
.info .stappenplan{max-width:760px;margin:0 auto;text-align:left}
.info .stap{display:flex;gap:22px;position:relative;padding-bottom:32px}
.info .stap:last-child{padding-bottom:0}
.info .stap-lijn{position:absolute;left:19px;top:40px;bottom:0;width:2px;background:#dbe3f5}
.info .stap:last-child .stap-lijn{display:none}
.info .stap-num{width:40px;height:40px;border-radius:12px;background:#2F5BFF;color:white;display:flex;align-items:center;justify-content:center;font-weight:600;flex-shrink:0}
.info .stap-content h3{margin-top:7px}
.info .checklist-grid{display:grid;grid-template-columns:1fr 1fr;gap:32px;text-align:left}
.info .checklist-card{background:white;border:1px solid #dbe3f5;border-radius:16px;padding:28px}
.info .check-item{display:flex;gap:10px;padding:10px 0;border-bottom:1px solid #dbe3f5;font-size:0.92rem;color:#475578}
.info .check-item:last-child{border-bottom:none}
.info .check{color:#2F5BFF;font-weight:700;flex-shrink:0}
.info .vs-table{max-width:760px;margin:0 auto;border:1px solid #dbe3f5;border-radius:16px;overflow:hidden;background:white;text-align:left}
.info .vs-header,.info .vs-row{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;padding:14px 20px;font-size:0.9rem;align-items:center}
.info .vs-header{background:#1B2F6E;color:white;font-weight:600}
.info .vs-row{border-bottom:1px solid #dbe3f5}
.info .vs-row:last-child{border-bottom:none}
.info .vs-check{color:#16a34a;font-weight:700}
.info .vs-cross{color:#dc2626;font-weight:700}
.info .vs-label{color:#475578}
@media(min-width:901px){
  .info .stappenplan{display:grid;grid-template-columns:repeat(4,1fr);gap:24px;max-width:1032px}
  .info .stap{flex-direction:column;align-items:center;text-align:center;gap:14px;padding-bottom:0}
  .info .stap-lijn{left:calc(50% + 28px);top:19px;bottom:auto;width:calc(100% - 32px);height:2px}
  .info .stap-content h3{margin-top:0}
}
.info .faq-list{max-width:760px;margin:0 auto}
.info .faq-item{border-bottom:1px solid #dbe3f5;padding:18px 0}
.info .cta-section{background:#10204D;text-align:center}
.info .cta-section h2{color:white}
.info .cta-section p{color:#c7d6ff}
.info .cta-section .section-sub{margin:0 auto 28px}
.info .cta-section .btn-primary{margin:0}
.info .cta-section a:not(.btn-primary){color:#c7d6ff}
.info .sheet{background:#1B2F6E;color:white;border-radius:16px;padding:34px;box-shadow:0 24px 60px rgba(27,47,110,.25)}
.info .sheet h2{font-size:1.45rem;line-height:1.3;margin:0 0 6px;color:white}
.info .sheet p{color:#C7D6FF;margin:0 0 18px}
.info .sheet ul{list-style:none;margin:0 0 22px}
.info .sheet li{padding:6px 0 6px 28px;position:relative}
.info .sheet li::before{content:'✓';position:absolute;left:0;color:#5EEAD4;font-weight:700}
.info .sheet .sheet-btn{display:block;background:white;color:#1B2F6E;text-align:center;border-radius:10px;padding:14px;font-weight:700;text-decoration:none}
.info .sheet .sheet-btn:hover{background:#EAF1FF}
.info .sheet small{display:block;text-align:center;color:#C7D6FF;margin-top:10px;font-size:0.82rem}
@media(max-width:900px){
  .info section{padding:64px 20px}
  .info .hero{padding:48px 20px 56px}
  .info .two-col{grid-template-columns:1fr;gap:40px}
  .info .features-grid,.info .taken-grid,.info .checklist-grid{grid-template-columns:1fr 1fr}
}
@media(max-width:600px){
  .info .features-grid,.info .taken-grid,.info .checklist-grid,.info .onderdelen-grid,.info .rapport-onderdelen{grid-template-columns:1fr}
  .info .vs-header,.info .vs-row{padding:12px;font-size:0.8rem}
  .info .sheet{padding:22px}
  .info .btn-primary{width:100%;text-align:center;margin:0 0 14px}
}
`

export default function InfoPagina({ html }: { html: string }) {
  return (
    <>
      <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700&display=swap" rel="stylesheet" />
      <style>{stijl}</style>
      <Navbar />
      <main className="info" dangerouslySetInnerHTML={{ __html: html }} />
      <Footer />
    </>
  )
}
