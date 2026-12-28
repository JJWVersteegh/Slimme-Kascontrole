export default function Footer() {
  return (
    <>
      <style>{`
        .skc-footer{background:#10204D;color:rgba(255,255,255,0.5);padding:40px 48px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:16px;font-size:0.8rem;font-family:Outfit,sans-serif}
        .skc-footer-logo{display:flex;align-items:center;gap:10px;text-decoration:none}
        .skc-footer a{color:rgba(255,255,255,0.5);text-decoration:none}
        .skc-footer a:hover{color:#9DB6FF}
        .skc-footer-links{display:flex;gap:20px;flex-wrap:wrap}
        .skc-footer-meer{flex-basis:100%;display:flex;flex-wrap:wrap;gap:8px 20px;border-top:1px solid #2a3b6e;padding-top:18px}
        @media(max-width:900px){.skc-footer{flex-direction:column;text-align:center;padding:32px 20px}.skc-footer-links,.skc-footer-meer{justify-content:center}}
      `}</style>
      <footer className="skc-footer">
        <a href="/" className="skc-footer-logo">
          <div style={{ background: '#2F5BFF', width: '34px', height: '34px', borderRadius: '7px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <svg width="18" height="18" viewBox="0 0 22 22" fill="none">
              <polyline points="3,12 9,18 19,6" stroke="white" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" /><circle cx="18.5" cy="17" r="2.4" fill="#5EEAD4"/>
            </svg>
          </div>
          <div style={{ fontWeight: 600, fontSize: '1.05rem', color: '#FFFFFF', letterSpacing: '-0.01em', whiteSpace: 'nowrap', fontFamily: 'Outfit, sans-serif' }}>slimme<span style={{ color: '#9DB6FF' }}>kascontrole</span></div>
        </a>
        <span>© 2026 Slimme Kascontrole · Vertras B.V. · KvK 59010215</span>
        <div className="skc-footer-links">
          <a href="/voorwaarden">Voorwaarden</a>
          <a href="/privacyverklaring">Privacyverklaring</a>
          <a href="/#contact">Contact</a>
          <a href="/mijn-omgeving">Mijn omgeving</a>
          <a href="/registreer">Account aanmaken</a>
        </div>
        <div className="skc-footer-meer">
          <a href="/vve-kascontrole">VvE-kascontrole</a>
          <a href="/vve-kascontrole-checklist">Checklist kascontrole</a>
          <a href="/bronnen/controle-jaarrekening-vve">Jaarrekening VvE controleren</a>
          <a href="/vve-kascommissie">VvE-kascommissie</a>
          <a href="/kascommissie-rapport">Kascommissierapport</a>
          <a href="/sportvereniging-kascontrole">Sportvereniging</a>
          <a href="/stichting-kascontrole">Stichting</a>
        </div>
      </footer>
    </>
  )
}
