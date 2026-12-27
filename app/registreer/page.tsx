'use client'
import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/Navbar'

export default function Registreer() {
  const [mode, setMode] = useState<'registreer' | 'login' | 'reset'>('registreer')
  const [email, setEmail] = useState('')
  const [wachtwoord, setWachtwoord] = useState('')
  const [toonWachtwoord, setToonWachtwoord] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [succes, setSucces] = useState('')
  const [herkomst, setHerkomst] = useState('')
  const [herkomstAnders, setHerkomstAnders] = useState('')
  const [beheerderSlug, setBeheerderSlug] = useState('')
  const [beheerders, setBeheerders] = useState<{ id: string; naam: string; slug: string }[]>([])
  const router = useRouter()

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get('mode') === 'login') setMode('login')
    const ref = params.get('ref') || localStorage.getItem('skc_ref')
    if (ref) {
      setHerkomst('beheerder')
      setBeheerderSlug(ref)
    }
  }, [])

  useEffect(() => {
    supabase.from('beheerders').select('id, naam, slug').eq('actief', true).order('naam').then(({ data }) => {
      if (data) setBeheerders(data)
    })
  }, [])

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) router.replace('/mijn-omgeving')
    })
  }, [])

  async function handleRegistreer(e: React.FormEvent) {
    e.preventDefault()
    if (wachtwoord.length < 6) { setError('Wachtwoord moet minimaal 6 tekens zijn'); return }
    setLoading(true); setError('')
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email, password: wachtwoord
    })
    if (authError) {
      setError(authError.message === 'User already registered' ? 'Dit e-mailadres is al geregistreerd. Log in.' : 'Er ging iets mis.')
      setLoading(false); return
    }
    // Sla gegevens op in klanten tabel
    if (authData.user) {
      const beheerder = beheerders.find(b => b.slug === beheerderSlug)
      const beheerderVrijTekst = herkomst === 'beheerder' && (!beheerder || beheerderSlug === '_anders') && herkomstAnders ? herkomstAnders : herkomst === 'beheerder' && !beheerder && beheerderSlug && beheerderSlug !== '_anders' ? beheerderSlug : null
      // Alleen wat nodig is om te starten; naam en adres volgen later in Mijn omgeving.
      await supabase.from('klanten').upsert({
        user_id: authData.user.id,
        email,
        herkomst: herkomst === 'anders' && herkomstAnders ? `anders: ${herkomstAnders}` : herkomst || null,
        beheerder_id: beheerder?.id || null,
        beheerder_naam: beheerder?.naam || beheerderVrijTekst || null,
      })
    }
    localStorage.removeItem('skc_ref')
    router.push('/mijn-omgeving')
    setLoading(false)
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true); setError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password: wachtwoord })
    if (error) {
      setError('Ongeldig e-mailadres of wachtwoord')
    } else {
      router.push('/mijn-omgeving')
    }
    setLoading(false)
  }

  async function handleReset(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true); setError(''); setSucces('')
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-wachtwoord`,
    })
    if (error) {
      setError('Er ging iets mis. Controleer uw e-mailadres.')
    } else {
      setSucces('E-mail verstuurd! Controleer uw inbox voor de resetlink.')
    }
    setLoading(false)
  }

  const inp = {
    width: '100%', padding: '13px 14px', borderRadius: '12px',
    border: '1.5px solid #C7D6FF', fontSize: '1rem', outline: 'none',
    fontFamily: 'Outfit, sans-serif', background: 'white'
  }
  const lbl = {
    display: 'block' as const, fontWeight: '600' as const,
    color: '#1B2F6E', marginBottom: '6px', fontSize: '0.9rem'
  }

  return (
    <main style={{ minHeight: '100vh', background: '#EAF1FF', fontFamily: 'Outfit, sans-serif' }}>

      <Navbar />

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px', paddingTop: '96px' }}>
      <div style={{ width: '100%', maxWidth: '420px' }}>

        <div style={{ background: 'white', borderRadius: '16px', padding: '36px', boxShadow: '0 24px 60px rgba(47,91,255,.14)' }}>

            {/* Registreer */}
            {mode === 'registreer' && (
              <form onSubmit={handleRegistreer}>
                {/* Intro */}
                <div style={{ textAlign: 'center', marginBottom: '28px' }}>
                  <p style={{ fontSize: '0.7rem', fontWeight: '700', letterSpacing: '0.15em', textTransform: 'uppercase', color: '#2F5BFF', margin: '0 0 8px' }}>Slimme Kascontrole</p>
                  <h1 style={{ fontSize: '1.9rem', fontWeight: 600, letterSpacing: '-0.025em', color: '#10204D', margin: '0 0 8px' }}>Account aanmaken</h1>
                  <p style={{ color: '#475578', fontSize: '0.88rem', lineHeight: 1.6, margin: 0 }}>Alleen uw e-mailadres en een wachtwoord. De rest vult u later in.</p>
                </div>
                <div style={{ marginBottom: '16px' }}>
                  <label style={lbl}>E-mailadres</label>
                  <input type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} style={inp} placeholder="uw@emailadres.nl" required />
                </div>
                <div style={{ marginBottom: '20px' }}>
                  <label style={lbl}>Wachtwoord</label>
                  <input type={toonWachtwoord ? 'text' : 'password'} autoComplete="new-password" value={wachtwoord} onChange={e => setWachtwoord(e.target.value)} style={inp} placeholder="Minimaal 6 tekens" required />
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '8px', fontSize: '0.82rem', color: '#475578', cursor: 'pointer' }}>
                    <input type="checkbox" checked={toonWachtwoord} onChange={e => setToonWachtwoord(e.target.checked)} />
                    Wachtwoord tonen
                  </label>
                </div>
                {/* Herkomst */}
                <div style={{ marginBottom: '20px' }}>
                  <label style={lbl}>Hoe heeft u ons gevonden? <span style={{ fontWeight: 400, color: '#94a3b8' }}>(optioneel)</span></label>
                  <select value={herkomst} onChange={e => { setHerkomst(e.target.value); if (e.target.value !== 'beheerder') setBeheerderSlug(''); if (e.target.value !== 'anders') setHerkomstAnders('') }} style={{ ...inp, marginBottom: (herkomst === 'beheerder' || herkomst === 'anders') ? '12px' : '0' }}>
                    <option value="">Selecteer een optie...</option>
                    <option value="google">Google / zoekmachine</option>
                    <option value="social">Via social media</option>
                    <option value="beheerder">Via een relatie</option>
                    <option value="anders">Anders</option>
                  </select>
                  {herkomst === 'beheerder' && (
                    beheerders.length > 0 ? (
                      <>
                        <select value={beheerderSlug} onChange={e => setBeheerderSlug(e.target.value)} style={{ ...inp, marginBottom: beheerderSlug === '_anders' ? '12px' : '0' }}>
                          <option value="">Selecteer uw relatie...</option>
                          {beheerders.map(b => (
                            <option key={b.id} value={b.slug}>{b.naam}</option>
                          ))}
                          <option value="_anders">Anders, namelijk...</option>
                        </select>
                        {beheerderSlug === '_anders' && (
                          <input value={herkomstAnders} onChange={e => setHerkomstAnders(e.target.value)} placeholder="Via wie heeft u ons gevonden?" style={inp} />
                        )}
                      </>
                    ) : (
                      <input value={beheerderSlug} onChange={e => setBeheerderSlug(e.target.value)} placeholder="Via wie heeft u ons gevonden?" style={inp} />
                    )
                  )}
                  {herkomst === 'anders' && (
                    <input value={herkomstAnders} onChange={e => setHerkomstAnders(e.target.value)} placeholder="Namelijk..." style={inp} />
                  )}
                </div>

                {error && <p style={{ color: '#d44', fontSize: '0.85rem', marginBottom: '12px' }}>{error}</p>}
                <button type="submit" disabled={loading} style={{ width: '100%', padding: '14px', background: '#2F5BFF', color: 'white', border: 'none', borderRadius: '12px', fontSize: '1rem', fontWeight: '700', cursor: 'pointer' }}>
                  {loading ? 'Bezig...' : 'Account aanmaken'}
                </button>
                <p style={{ fontSize: '0.76rem', color: '#64748b', lineHeight: 1.5, textAlign: 'center', margin: '10px 0 4px' }}>
                  Uw gegevens worden niet verkocht. Lees onze <a href="/privacyverklaring" style={{ color: '#2F5BFF' }}>privacyverklaring</a>.
                </p>
                <button type="button" onClick={() => { setMode('login'); setError('') }}
                  style={{ width: '100%', marginTop: '12px', padding: '13px', background: 'white', border: '2px solid #C7D6FF', color: '#1B2F6E', borderRadius: '12px', fontSize: '0.95rem', fontWeight: '700', cursor: 'pointer', fontFamily: 'Outfit, sans-serif' }}>
                  Inloggen →
                </button>
              </form>
            )}

            {/* Login */}
            {mode === 'login' && (
              <form onSubmit={handleLogin}>
                <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                  <p style={{ fontSize: '0.7rem', fontWeight: '700', letterSpacing: '0.15em', textTransform: 'uppercase', color: '#2F5BFF', margin: '0 0 8px' }}>Slimme Kascontrole</p>
                  <h1 style={{ fontSize: '1.9rem', fontWeight: 600, letterSpacing: '-0.025em', color: '#10204D', margin: 0 }}>Inloggen</h1>
                </div>
                <div style={{ marginBottom: '16px' }}>
                  <label style={lbl}>E-mailadres</label>
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)} style={inp} placeholder="uw@emailadres.nl" required />
                </div>
                <div style={{ marginBottom: '8px' }}>
                  <label style={lbl}>Wachtwoord</label>
                  <input type="password" value={wachtwoord} onChange={e => setWachtwoord(e.target.value)} style={inp} placeholder="Uw wachtwoord" required />
                </div>
                <div style={{ textAlign: 'right', marginBottom: '20px' }}>
                  <button type="button" onClick={() => { setMode('reset'); setError('') }}
                    style={{ background: 'none', border: 'none', color: '#2F5BFF', fontSize: '0.85rem', cursor: 'pointer', textDecoration: 'underline' }}>
                    Wachtwoord vergeten?
                  </button>
                </div>
                {error && <p style={{ color: '#d44', fontSize: '0.85rem', marginBottom: '12px' }}>{error}</p>}
                <button type="submit" disabled={loading} style={{ width: '100%', padding: '14px', background: '#2F5BFF', color: 'white', border: 'none', borderRadius: '12px', fontSize: '1rem', fontWeight: '700', cursor: 'pointer' }}>
                  {loading ? 'Bezig...' : 'Inloggen'}
                </button>
                <button type="button" onClick={() => { setMode('registreer'); setError('') }}
                  style={{ width: '100%', marginTop: '12px', padding: '13px', background: 'white', border: '2px solid #C7D6FF', color: '#1B2F6E', borderRadius: '12px', fontSize: '0.95rem', fontWeight: '700', cursor: 'pointer', fontFamily: 'Outfit, sans-serif' }}>
                  Nog geen account? Registreer →
                </button>
              </form>
            )}

            {/* Reset */}
            {mode === 'reset' && (
              <form onSubmit={handleReset}>
                <div style={{ marginBottom: '24px' }}>
                  <label style={lbl}>E-mailadres</label>
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)} style={inp} placeholder="uw@emailadres.nl" required />
                </div>
                {error && <p style={{ color: '#d44', fontSize: '0.85rem', marginBottom: '12px' }}>{error}</p>}
                {succes && <p style={{ color: '#2F5BFF', fontSize: '0.85rem', marginBottom: '12px' }}>{succes}</p>}
                <button type="submit" disabled={loading} style={{ width: '100%', padding: '14px', background: '#2F5BFF', color: 'white', border: 'none', borderRadius: '12px', fontSize: '1rem', fontWeight: '700', cursor: 'pointer' }}>
                  {loading ? 'Bezig...' : 'Stuur resetlink'}
                </button>
                <button type="button" onClick={() => { setMode('login'); setError(''); setSucces('') }}
                  style={{ width: '100%', marginTop: '12px', padding: '12px', background: 'none', border: '1.5px solid #C7D6FF', color: '#1B2F6E', borderRadius: '12px', fontSize: '0.9rem', fontWeight: '600', cursor: 'pointer' }}>
                  ← Terug naar inloggen
                </button>
              </form>
            )}
          </div>
      </div>
      </div>
    </main>
  )
}
