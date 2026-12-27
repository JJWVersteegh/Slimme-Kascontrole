'use client'
import { Suspense } from 'react'
import { useSearchParams } from 'next/navigation'

function BetaaldContent() {
  const searchParams = useSearchParams()
  const sessionId = searchParams.get('session_id')

  return (
    <main style={{ minHeight: '100vh', background: '#F6F9FF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Outfit, sans-serif', padding: '40px 20px' }}>
      <div style={{ textAlign: 'center', maxWidth: '560px' }}>

        {/* Logo */}
        <a href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', textDecoration: 'none', marginBottom: '40px' }}>
          <div style={{ background: '#2F5BFF', width: '38px', height: '38px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="20" height="20" viewBox="0 0 22 22" fill="none"><polyline points="3,12 9,18 19,6" stroke="white" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/><circle cx="18.5" cy="17" r="2.4" fill="#5EEAD4"/></svg>
          </div>
          <div style={{ fontWeight: 600, fontSize: '1.2rem', color: '#10204D', letterSpacing: '-0.01em', whiteSpace: 'nowrap', fontFamily: 'Outfit, sans-serif' }}>slimme<span style={{ color: '#2F5BFF' }}>kascontrole</span></div>
        </a>

        {/* Checkmark */}
        <div style={{ width: '80px', height: '80px', background: '#EAF1FF', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
          <svg width="36" height="36" viewBox="0 0 22 22" fill="none"><polyline points="3,12 9,18 19,6" stroke="#2F5BFF" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/><circle cx="18.5" cy="17" r="2.4" fill="#5EEAD4"/></svg>
        </div>

        <h1 style={{ fontSize: '2rem', fontWeight: '700', color: '#10204D', marginBottom: '16px' }}>Betaling ontvangen!</h1>
        <p style={{ fontSize: '1rem', color: '#475578', marginBottom: '12px', lineHeight: 1.7 }}>
          Bedankt voor uw betaling. Ga naar uw omgeving en klik op <strong>Genereer rapport</strong> om uw kascontrolerapport aan te maken.
        </p>
        <p style={{ fontSize: '0.88rem', color: '#94a3b8', marginBottom: '32px' }}>
          U ontvangt ook een bevestiging per e-mail. Controleer uw spammap als u deze niet ziet.
        </p>

        {/* Info blokje */}
        <div style={{ background: '#EAF1FF', borderRadius: '12px', padding: '20px', marginBottom: '32px', border: '1px solid #C7D6FF' }}>
          <p style={{ fontSize: '0.9rem', color: '#1B2F6E', margin: 0, lineHeight: 1.6 }}>
            ✅ Uw betaling is verwerkt. Uw geüploade bestanden staan klaar — klik op <strong>Genereer rapport</strong> om direct uw rapport te maken.
          </p>
        </div>

        <a href="/mijn-omgeving?betaald=true" style={{ background: '#2F5BFF', color: 'white', padding: '14px 32px', borderRadius: '8px', textDecoration: 'none', fontWeight: '700', fontSize: '1rem', display: 'inline-block' }}>
          Ga naar mijn omgeving →
        </a>
      </div>
    </main>
  )
}

export default function Betaald() {
  return (
    <Suspense>
      <BetaaldContent />
    </Suspense>
  )
}
