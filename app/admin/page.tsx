'use client'
import { useEffect, useState, useMemo } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { RapportRenderer } from '@/components/RapportRenderer'
import { User } from '@supabase/supabase-js'
import { ADMIN_EMAIL } from '../api/_adminAuth'
import { zoekAdresViaPostcode } from '@/lib/pdok'

interface Klant {
  id: string
  user_id: string
  email: string
  naam?: string
  telefoon?: string
  adres?: string
  postcode?: string
  plaats?: string
  plan: string
  rapport_beschikbaar: boolean
  herkomst?: string
  beheerder_naam?: string
}

interface Vereniging {
  id: string
  user_id: string
  naam: string
  kvk?: string
  adres?: string
  postcode?: string
  plaats?: string
}

interface Rapport {
  id: string
  user_id: string
  vereniging_id?: string | null
  boekjaar: string
  betaald: boolean
  rapport_tekst?: string
  gegenereerd_op?: string
}

interface Upload {
  id: string
  user_id: string
  vereniging_id?: string | null
  boekjaar: string
  status: string
  upload_datum: string
  toelichting: string
  bestanden: string[]
}

interface PromoCode {
  id: string
  code: string
  active: boolean
  times_redeemed: number
  expires_at: number | null
}

interface Coupon {
  id: string
  name: string
  amount_off: number | null
  percent_off: number | null
  currency: string
  valid: boolean
  times_redeemed: number
  created: number
  promoCodes: PromoCode[]
}

export default function AdminPortal() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [klanten, setKlanten] = useState<Klant[]>([])
  const [verenigingen, setVerenigingen] = useState<Vereniging[]>([])
  const [rapporten, setRapporten] = useState<Rapport[]>([])
  const [uploads, setUploads] = useState<Upload[]>([])
  const [geselecteerdeKlant, setGeselecteerdeKlant] = useState<Klant | null>(null)
  const [toonRapport, setToonRapport] = useState<Rapport | null>(null)
  const [zoekterm, setZoekterm] = useState('')
  const [filter, setFilter] = useState<'alle' | 'betaald' | 'onbetaald' | 'rapport_klaar'>('alle')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<'klanten' | 'kortingscodes' | 'beheerders' | 'opruimen'>('klanten')
  const [orphans, setOrphans] = useState<{ id: string; email: string; created_at: string }[]>([])
  const [orphansLoading, setOrphansLoading] = useState(false)

  // Kortingscodes state
  const [coupons, setCoupons] = useState<Coupon[]>([])
  const [couponsLoading, setCouponsLoading] = useState(false)
  const [nieuwNaam, setNieuwNaam] = useState('')
  const [nieuwBedrag, setNieuwBedrag] = useState('')
  const [nieuwCode, setNieuwCode] = useState('')
  const [nieuwVerloopt, setNieuwVerloopt] = useState('')
  const [aanmakenLoading, setAanmakenLoading] = useState(false)
  const [aanmakenFout, setAanmakenFout] = useState('')
  // Beheerders state
  const [beheerders, setBeheerders] = useState<{ id: string; naam: string; slug: string; fee_bedrag: number; actief: boolean }[]>([])
  const [beheerderForm, setBeheerderForm] = useState({ naam: '', slug: '', fee_bedrag: '15' })
  const [beheerderSaving, setBeheerderSaving] = useState(false)
  const [bewerkBeheerder, setBewerkBeheerder] = useState<string | null>(null)

  const [bewerkKlant, setBewerkKlant] = useState<Klant | null>(null)
  const [bewerkData, setBewerkData] = useState<Partial<Klant>>({})
  const [bewerkVerenigingData, setBewerkVerenigingData] = useState<Partial<Vereniging>>({})
  const [bewerkVerenigingId, setBewerkVerenigingId] = useState<string | null>(null)
  const [adminAdresLaden, setAdminAdresLaden] = useState(false)
  const [adminHuisnummer, setAdminHuisnummer] = useState('')
  const [adminProfielAdresLaden, setAdminProfielAdresLaden] = useState(false)
  const [adminProfielHuisnummer, setAdminProfielHuisnummer] = useState('')
  const [bevestigDeleteId, setBevestigDeleteId] = useState<string | null>(null)
  const [bewerkVve, setBewerkVve] = useState<Vereniging | null>(null)
  const [bewerkVveData, setBewerkVveData] = useState<Partial<Vereniging>>({})
  const [bewerkVveAdresLaden, setBewerkVveAdresLaden] = useState(false)
  const [bewerkVveHuisnummer, setBewerkVveHuisnummer] = useState('')
  const [bewerkVveSaving, setBewerkVveSaving] = useState(false)

  const [lastLogins, setLastLogins] = useState<Record<string, string>>({})
  const [resetUserId, setResetUserId] = useState('')
  const [resetWachtwoord, setResetWachtwoord] = useState('')
  const [resetLoading, setResetLoading] = useState(false)
  const [resetResultaat, setResetResultaat] = useState('')
  const router = useRouter()

  async function handleResetWachtwoord(e: React.FormEvent) {
    e.preventDefault()
    setResetLoading(true); setResetResultaat('')
    const { data: { session } } = await supabase.auth.getSession()
    const res = await fetch('/api/admin-reset-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session?.access_token}` },
      body: JSON.stringify({ user_id: resetUserId.trim(), nieuw_wachtwoord: resetWachtwoord }),
    })
    const json = await res.json()
    setResetResultaat(json.success ? '✓ Wachtwoord bijgewerkt!' : `✗ ${json.error}`)
    setResetLoading(false)
  }

  function haalHuisnummerUitAdres(adres?: string) {
    const match = (adres || '').match(/\b(\d+[A-Za-z0-9\-]*)\b\s*$/)
    return match ? match[1] : ''
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) { router.push('/registreer'); return }
      if (session.user.email !== ADMIN_EMAIL) {
        router.push('/mijn-omgeving'); return
      }
      setUser(session.user)
      loadData()
    })
  }, [])

  async function loadData() {
    try {
      const res = await fetch('/api/admin-users', { headers: { 'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}` } })
      const data = await res.json()

      const logins: Record<string, string> = {}
      const allRapporten: Rapport[] = []
      const allUploads: Upload[] = []

      data.forEach((k: any) => {
        logins[k.user_id] = k.last_sign_in_at
        if (k.rapporten) allRapporten.push(...k.rapporten)
        if (k.uploads) allUploads.push(...k.uploads)
      })

      setLastLogins(logins)
      setKlanten(data.sort((a: any, b: any) => (a.email || '').localeCompare(b.email || '')))
      setRapporten(allRapporten.sort((a, b) => b.boekjaar.localeCompare(a.boekjaar)))
      setUploads(allUploads.sort((a, b) => new Date(b.upload_datum).getTime() - new Date(a.upload_datum).getTime()))

      // Haal alle verenigingen op via service role
      const vRes = await fetch('/api/admin-verenigingen', { headers: { 'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}` } })
      if (vRes.ok) {
        const vData = await vRes.json()
        setVerenigingen(vData)
      } else {
        console.error('Fout bij laden verenigingen:', await vRes.text())
      }
    } catch (e) {
      console.error('Fout bij laden:', e)
    } finally {
      setLoading(false)
    }
  }

  async function loadCoupons() {
    setCouponsLoading(true)
    try {
      const res = await fetch('/api/coupons', { headers: { 'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}` } })
      const data = await res.json()
      setCoupons(data)
    } catch (e) {
      console.error(e)
    }
    setCouponsLoading(false)
  }

  async function loadBeheerders() {
    const { data } = await supabase.from('beheerders').select('*').order('naam')
    if (data) setBeheerders(data)
  }

  async function handleSaveBeheerder() {
    if (!beheerderForm.naam || !beheerderForm.slug) return
    setBeheerderSaving(true)
    const slug = beheerderForm.slug.toLowerCase().replace(/[^a-z0-9-]/g, '-')
    if (bewerkBeheerder) {
      await supabase.from('beheerders').update({ naam: beheerderForm.naam, slug, fee_bedrag: parseInt(beheerderForm.fee_bedrag) || 15 }).eq('id', bewerkBeheerder)
    } else {
      await supabase.from('beheerders').insert({ naam: beheerderForm.naam, slug, fee_bedrag: parseInt(beheerderForm.fee_bedrag) || 15 })
    }
    setBeheerderForm({ naam: '', slug: '', fee_bedrag: '15' })
    setBewerkBeheerder(null)
    await loadBeheerders()
    setBeheerderSaving(false)
  }

  async function handleToggleBeheerder(id: string, actief: boolean) {
    await supabase.from('beheerders').update({ actief: !actief }).eq('id', id)
    await loadBeheerders()
  }

  async function handleDeleteBeheerder(id: string) {
    if (!window.confirm('Deze beheerder permanent verwijderen?')) return
    await supabase.from('klanten').update({ beheerder_id: null, beheerder_naam: null }).eq('beheerder_id', id)
    await supabase.from('beheerders').delete().eq('id', id)
    await loadBeheerders()
  }

  useEffect(() => {
    if (activeTab === 'kortingscodes') loadCoupons()
    if (activeTab === 'beheerders') loadBeheerders()
    if (activeTab === 'opruimen') loadOrphans()
  }, [activeTab])

  async function loadOrphans() {
    setOrphansLoading(true)
    const { data: { session } } = await supabase.auth.getSession()
    const res = await fetch('/api/admin-orphan-users', {
      headers: { Authorization: `Bearer ${session?.access_token}` }
    })
    const data = await res.json()
    if (data.orphans) setOrphans(data.orphans)
    setOrphansLoading(false)
  }

  async function handleDeleteOrphan(id: string) {
    if (!window.confirm('Dit account permanent verwijderen?')) return
    const { data: { session } } = await supabase.auth.getSession()
    await fetch('/api/admin-orphan-users', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session?.access_token}` },
      body: JSON.stringify({ user_id: id })
    })
    setOrphans(prev => prev.filter(o => o.id !== id))
  }

  async function handleAanmaken() {
    if (!nieuwNaam || !nieuwBedrag || !nieuwCode) {
      setAanmakenFout('Vul alle verplichte velden in.')
      return
    }
    setAanmakenLoading(true)
    setAanmakenFout('')
    try {
      const { data: { session: postSession } } = await supabase.auth.getSession()
      const res = await fetch('/api/coupons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${postSession?.access_token}` },
        body: JSON.stringify({
          name: nieuwNaam,
          amount_off: parseFloat(nieuwBedrag),
          code: nieuwCode.toUpperCase(),
          expires_at: nieuwVerloopt || null,
        })
      })
      const data = await res.json()
      if (data.error) { setAanmakenFout(data.error); return }
      setNieuwNaam(''); setNieuwBedrag(''); setNieuwCode(''); setNieuwVerloopt('')
      loadCoupons()
    } catch (e: any) {
      setAanmakenFout(e.message)
    }
    setAanmakenLoading(false)
  }

  async function handleDeactiveer(promoCodeId: string) {
    const { data: { session: delSession } } = await supabase.auth.getSession()
    await fetch('/api/coupons', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${delSession?.access_token}` },
      body: JSON.stringify({ promoCodeId })
    })
    loadCoupons()
  }

  function getRapportenVoorKlant(userId: string) {
    return rapporten.filter(r => r.user_id === userId)
  }

  function getUploadsVoorKlant(userId: string) {
    return uploads.filter(u => u.user_id === userId)
  }

  const heeftBetaaldSet = useMemo(() => {
    const s = new Set<string>()
    rapporten.forEach(r => { if (r.betaald) s.add(r.user_id) })
    return s
  }, [rapporten])

  function heeftBetaald(userId: string) {
    return heeftBetaaldSet.has(userId)
  }

  function heeftRapport(userId: string) {
    return rapporten.some(r => r.user_id === userId && r.rapport_tekst)
  }

  const gefilterd = useMemo(() => klanten.filter(k => {
    if (k.email === ADMIN_EMAIL) return false
    const zoek = zoekterm.toLowerCase()
    const klantVerenigingen = verenigingen.filter(v => v.user_id === k.user_id)
    const matchZoek = !zoekterm ||
      k.naam?.toLowerCase().includes(zoek) ||
      k.email?.toLowerCase().includes(zoek) ||
      klantVerenigingen.some(v => v.naam?.toLowerCase().includes(zoek))
    const matchFilter =
      filter === 'alle' ? true :
      filter === 'betaald' ? heeftBetaaldSet.has(k.user_id) :
      filter === 'onbetaald' ? !heeftBetaaldSet.has(k.user_id) :
      filter === 'rapport_klaar' ? heeftRapport(k.user_id) : true
    return matchZoek && matchFilter
  }), [klanten, rapporten, verenigingen, zoekterm, filter, heeftBetaaldSet])

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/registreer')
  }

  async function handleDeleteKlant(klant: Klant) {
    if (!window.confirm(`Klant ${klant.naam || klant.email} met alle gegevens permanent verwijderen?`)) return
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const res = await fetch("/api/delete-user", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${session?.access_token}` },
        body: JSON.stringify({ user_id: klant.user_id })
      })
      if (!res.ok) {
        const data = await res.json()
        alert("Fout: " + (data.error || "Onbekende fout"))
        return
      }
      setGeselecteerdeKlant(null)
      loadData()
      alert("Klant verwijderd.")
    } catch (e: any) { alert("Fout: " + e.message) }
  }

  async function handleSaveBewerkKlant() {
    if (!bewerkKlant) return

    let klantUpdate = {
      naam: (bewerkData as any).naam || '',
      telefoon: (bewerkData as any).telefoon || '',
      adres: (bewerkData as any).adres || '',
      postcode: (bewerkData as any).postcode || '',
      plaats: (bewerkData as any).plaats || '',
    }

    // Ook in admin opnieuw ophalen bij opslaan, zodat adres + huisnummer echt worden opgeslagen.
    if (klantUpdate.postcode && adminProfielHuisnummer) {
      const pdok = await zoekAdresViaPostcode(klantUpdate.postcode, adminProfielHuisnummer)
      if (pdok) {
        klantUpdate = {
          ...klantUpdate,
          postcode: klantUpdate.postcode,
          adres: pdok.adres,
          plaats: pdok.plaats,
        }
        setBewerkData(d => ({ ...d, ...klantUpdate }))
      }
    }

    try {
      const { data: { session } } = await supabase.auth.getSession()

      const res = await fetch('/api/admin-update-klant', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session?.access_token}`
        },
        body: JSON.stringify({
          user_id: bewerkKlant.user_id,
          data: klantUpdate
        })
      })

      const result = await res.json()

      if (!res.ok) {
        alert('Opslaan mislukt: ' + (result.error || 'Onbekende fout'))
        return
      }

      const bijgewerkteKlant = result.klant
        ? { ...bewerkKlant, ...result.klant }
        : { ...bewerkKlant, ...klantUpdate }

      setKlanten(prev =>
        prev.map(k =>
          k.user_id === bewerkKlant.user_id
            ? { ...k, ...bijgewerkteKlant }
            : k
        )
      )

      setGeselecteerdeKlant(prev =>
        prev && prev.user_id === bewerkKlant.user_id
          ? { ...prev, ...bijgewerkteKlant }
          : prev
      )

      // Vereniging opslaan indien aangepast
      if (bewerkVerenigingId && Object.keys(bewerkVerenigingData).length > 0) {
        await fetch('/api/admin-update-vereniging', {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session?.access_token}`
          },
          body: JSON.stringify({
            vereniging_id: bewerkVerenigingId,
            data: bewerkVerenigingData
          })
        })
      }

      setBewerkKlant(null)
      setBewerkData({})
      setBewerkVerenigingData({})
      setBewerkVerenigingId(null)
      setAdminProfielHuisnummer('')

      await loadData()
    } catch (err) {
      console.error(err)
      alert('Opslaan mislukt')
    }
  }

  async function handleSetBetaald(userId: string, boekjaar: string, betaald: boolean) {
    await supabase.from("rapporten").upsert({ user_id: userId, boekjaar, betaald }, { onConflict: "user_id,boekjaar" })
    loadData()
  }

  async function handleDeleteRapport(userId: string, boekjaar: string, verenigingId?: string | null) {
    if (!window.confirm(`Rapport en betaalregel van boekjaar ${boekjaar} permanent verwijderen?`)) return
    const { data: { session } } = await supabase.auth.getSession()
    const res = await fetch('/api/admin-delete-vereniging', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${session?.access_token}` },
      body: JSON.stringify({ rapport_boekjaar: boekjaar, user_id: userId, ...(verenigingId ? { vereniging_id: verenigingId } : {}) })
    })
    if (res.ok) {
      loadData()
    } else {
      alert('Verwijderen mislukt')
    }
  }

  async function handleDeleteUpload(uploadId: string) {
    await supabase.from("uploads").delete().eq("id", uploadId)
    setBevestigDeleteId(null)
    loadData()
  }

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'Outfit, sans-serif', background: '#F6F9FF' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ width: '40px', height: '40px', border: '3px solid #C7D6FF', borderTopColor: '#2F5BFF', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 16px' }} />
        <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Admin portal laden...</p>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
    </div>
  )

  return (
    <div style={{ minHeight: '100vh', background: '#EAF1FF', fontFamily: 'Outfit, sans-serif' }}>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg) } }
        @media (max-width: 768px) {
          .nav-links-desktop { display: none !important; }
          .nav-hamburger { display: flex !important; }
          .nav-padding { padding: 0 16px !important; }
          .admin-main-padding { padding: 16px !important; }
          .admin-layout { flex-direction: column !important; }
          .admin-sidebar { position: fixed !important; inset: 0 !important; z-index: 300 !important; width: 100% !important; min-width: unset !important; max-width: unset !important; overflow-y: auto; background: #EAF1FF; padding: 12px; box-sizing: border-box; }
          .admin-sidebar-inner { position: static !important; max-height: none !important; }
          .tab-row { flex-wrap: wrap !important; }
          .tab-btn { flex: 1 1 auto !important; min-width: 120px !important; text-align: center; }
          .table-scroll { overflow-x: auto !important; -webkit-overflow-scrolling: touch; }
          .col-email { display: none !important; }
          .col-uploads { display: none !important; }
          .col-beheerder-link { display: none !important; }
          .col-beheerder-klanten { display: none !important; }
          .col-beheerder-betaald { display: none !important; }
          .col-beheerder-fee { display: none !important; }
          .kortingscode-form { flex: 1 1 100% !important; min-width: unset !important; max-width: 100% !important; }
          .beheerder-form { flex: 1 1 100% !important; min-width: unset !important; max-width: 100% !important; }
          .promo-code-row { flex-wrap: wrap !important; gap: 6px !important; }
          .modal-inner-padding { padding: 20px !important; }
          .modal-address-grid { grid-template-columns: 1fr !important; }
          .rapport-content-padding { padding: 20px !important; }
        }
        .klant-rij:hover { background: #F6F9FF !important; cursor: pointer; }
        .stat-card { background: white; border-radius: 16px; padding: 20px 24px; box-shadow: 0 8px 24px rgba(47,91,255,.08); }
        .badge { display: inline-flex; align-items: center; gap: 5px; padding: 3px 10px; border-radius: 20px; font-size: 0.75rem; font-weight: 600; }
        .badge-groen { background: #dcfce7; color: #166534; }
        .badge-blauw { background: #DBE6FF; color: #1e40af; }
        .badge-grijs { background: #f1f5f9; color: #64748b; }
        .badge-oranje { background: #fef3c7; color: #92400e; }
        .badge-rood { background: #fee2e2; color: #991b1b; }
        .filter-btn { padding: 7px 14px; border-radius: 12px; border: 1.5px solid #e2e8f0; background: white; cursor: pointer; font-family: Outfit, sans-serif; font-size: 0.82rem; font-weight: 500; color: #475578; transition: all 0.15s; }
        .filter-btn.actief { background: #2F5BFF; border-color: #2F5BFF; color: white; }
        .tab-btn { padding: 9px 20px; border-radius: 12px; border: none; cursor: pointer; font-family: Outfit, sans-serif; font-size: 0.88rem; font-weight: 600; transition: all 0.15s; }
        .tab-btn.actief { background: #2F5BFF; color: white; }
        .tab-btn:not(.actief) { background: white; color: #475578; border: 1.5px solid #e2e8f0; }
        .input-field { width: 100%; padding: 9px 14px; border: 1.5px solid #dbe3f5; border-radius: 12px; fontSize: 0.88rem; fontFamily: Outfit, sans-serif; outline: none; box-sizing: border-box; }
        .input-field:focus { border-color: #2F5BFF; }
        .nav-mobile-menu a { display: block; padding: 12px 16px; color: #10204D; text-decoration: none; font-weight: 500; border-radius: 8px; font-size: 0.95rem; }
      `}</style>

      {/* Nav */}
      <nav className="nav-padding" style={{ background: 'rgba(255,255,255,0.97)', backdropFilter: 'blur(12px)', borderBottom: '1px solid #e2e8f0', padding: '0 48px', height: '72px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 200, width: '100%', boxSizing: 'border-box', maxWidth: '100%', minWidth: 0 }}>
        <a href="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
          <div style={{ background: '#2F5BFF', width: '38px', height: '38px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="20" height="20" viewBox="0 0 22 22" fill="none"><polyline points="3,12 9,18 19,6" stroke="white" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" /><circle cx="18.5" cy="17" r="2.4" fill="#5EEAD4"/></svg>
          </div>
          <div style={{ fontWeight: 600, fontSize: '1.2rem', color: '#10204D', letterSpacing: '-0.01em', whiteSpace: 'nowrap', fontFamily: 'Outfit, sans-serif' }}>slimme<span style={{ color: '#2F5BFF' }}>kascontrole</span></div>
        </a>
        <div className="nav-links-desktop" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <span style={{ background: '#fef3c7', color: '#92400e', padding: '4px 12px', borderRadius: '20px', fontSize: '0.78rem', fontWeight: '700' }}>Admin Portal</span>
          <span style={{ fontSize: '0.85rem', color: '#475578' }}>{user?.email}</span>
          <button onClick={handleLogout} style={{ background: '#2F5BFF', color: 'white', border: 'none', padding: '9px 20px', borderRadius: '12px', cursor: 'pointer', fontSize: '0.88rem', fontFamily: 'Outfit, sans-serif', fontWeight: '600' }}>Uitloggen</button>
        </div>
        <button className="nav-hamburger" onClick={() => setMobileMenuOpen(o => !o)} style={{ display: 'none', background: 'none', border: '1.5px solid #e2e8f0', borderRadius: '12px', cursor: 'pointer', padding: '7px', flexDirection: 'column', gap: '4px', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ display: 'block', width: '20px', height: '2px', background: '#10204D', borderRadius: '2px' }} />
          <span style={{ display: 'block', width: '20px', height: '2px', background: '#10204D', borderRadius: '2px' }} />
          <span style={{ display: 'block', width: '20px', height: '2px', background: '#10204D', borderRadius: '2px' }} />
        </button>
      </nav>
      {mobileMenuOpen && (
        <div className="nav-mobile-menu" style={{ position: 'fixed', top: '72px', left: 0, right: 0, background: 'white', borderBottom: '1px solid #e2e8f0', zIndex: 199, padding: '12px 20px 20px', boxShadow: '0 8px 24px rgba(0,0,0,0.1)' }}>
          <button onClick={handleLogout} style={{ width: '100%', background: '#2F5BFF', color: 'white', border: 'none', padding: '12px 16px', borderRadius: '12px', cursor: 'pointer', fontSize: '0.9rem', fontWeight: '700', fontFamily: 'Outfit, sans-serif' }}>Uitloggen</button>
        </div>
      )}

      <div className="admin-main-padding" style={{ maxWidth: '1400px', margin: '0 auto', padding: '32px 24px' }}>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px', marginBottom: '32px' }}>
          <div className="stat-card">
            <div style={{ fontSize: '0.78rem', fontWeight: '600', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>Totaal klanten</div>
            <div style={{ fontSize: '2rem', fontWeight: '700', color: '#10204D' }}>{klanten.length}</div>
          </div>
          <div className="stat-card">
            <div style={{ fontSize: '0.78rem', fontWeight: '600', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>Betaald</div>
            <div style={{ fontSize: '2rem', fontWeight: '700', color: '#16a34a' }}>{klanten.filter(k => heeftBetaald(k.user_id)).length}</div>
          </div>
          <div className="stat-card">
            <div style={{ fontSize: '0.78rem', fontWeight: '600', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>Rapport klaar</div>
            <div style={{ fontSize: '2rem', fontWeight: '700', color: '#2F5BFF' }}>{klanten.filter(k => heeftRapport(k.user_id)).length}</div>
          </div>
          <div className="stat-card">
            <div style={{ fontSize: '0.78rem', fontWeight: '600', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>Uploads totaal</div>
            <div style={{ fontSize: '2rem', fontWeight: '700', color: '#10204D' }}>{uploads.length}</div>
          </div>
          <div className="stat-card">
            <div style={{ fontSize: '0.78rem', fontWeight: '600', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>Wacht op rapport</div>
            <div style={{ fontSize: '2rem', fontWeight: '700', color: '#d97706' }}>{rapporten.filter(r => r.betaald && !r.rapport_tekst).length}</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="tab-row" style={{ display: 'flex', gap: '10px', marginBottom: '24px', flexWrap: 'wrap' }}>
          <button className={`tab-btn${activeTab === 'klanten' ? ' actief' : ''}`} onClick={() => setActiveTab('klanten')}>Klanten</button>
          <button className={`tab-btn${activeTab === 'kortingscodes' ? ' actief' : ''}`} onClick={() => setActiveTab('kortingscodes')}>Kortingscodes</button>
          <button className={`tab-btn${activeTab === 'beheerders' ? ' actief' : ''}`} onClick={() => setActiveTab('beheerders')}>Beheerders</button>
          <button className={`tab-btn${activeTab === 'opruimen' ? ' actief' : ''}`} onClick={() => setActiveTab('opruimen')}>Opruimen</button>
        </div>

        {/* Klanten tab */}
        {activeTab === 'klanten' && (
          <div className="admin-layout" style={{ display: 'flex', gap: '24px', alignItems: 'flex-start' }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ background: 'white', borderRadius: '16px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                <div style={{ padding: '20px 24px', borderBottom: '1px solid #e2e8f0' }}>
                  <h2 style={{ fontSize: '1.1rem', fontWeight: '700', color: '#10204D', margin: '0 0 14px' }}>Klanten</h2>
                  <input
                    type="text"
                    placeholder="Zoek op naam, e-mail of vereniging..."
                    value={zoekterm}
                    onChange={e => setZoekterm(e.target.value)}
                    style={{ width: '100%', padding: '9px 14px', border: '1.5px solid #e2e8f0', borderRadius: '12px', fontSize: '0.88rem', fontFamily: 'Outfit, sans-serif', outline: 'none', boxSizing: 'border-box', marginBottom: '12px' }}
                  />
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {(['alle', 'betaald', 'onbetaald', 'rapport_klaar'] as const).map(f => (
                      <button key={f} className={`filter-btn${filter === f ? ' actief' : ''}`} onClick={() => setFilter(f)}>
                        {f === 'alle' ? 'Alle' : f === 'betaald' ? '✓ Betaald' : f === 'onbetaald' ? 'Onbetaald' : 'Rapport klaar'}
                      </button>
                    ))}
                  </div>
                </div>

                {gefilterd.length === 0 ? (
                  <div style={{ padding: '40px', textAlign: 'center', color: '#94a3b8', fontSize: '0.9rem' }}>Geen klanten gevonden</div>
                ) : (
                  <div className="table-scroll">
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ background: '#F6F9FF' }}>
                        <th style={{ padding: '10px 16px', textAlign: 'left', fontSize: '0.75rem', fontWeight: '600', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Naam / Vereniging</th>
                        <th className="col-email" style={{ padding: '10px 16px', textAlign: 'left', fontSize: '0.75rem', fontWeight: '600', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>E-mail</th>
                        <th style={{ padding: '10px 16px', textAlign: 'left', fontSize: '0.75rem', fontWeight: '600', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Status</th>
                        <th className="col-uploads" style={{ padding: '10px 16px', textAlign: 'left', fontSize: '0.75rem', fontWeight: '600', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Uploads</th>
                      </tr>
                    </thead>
                    <tbody>
                      {gefilterd.map((k) => (
                        <tr key={k.id} className="klant-rij" onClick={() => setGeselecteerdeKlant(geselecteerdeKlant?.id === k.id ? null : k)} style={{ borderTop: '1px solid #f1f5f9', background: geselecteerdeKlant?.id === k.id ? '#EAF1FF' : 'white', transition: 'background 0.15s' }}>
                          <td style={{ padding: '12px 16px' }}>
                            <div style={{ fontWeight: '600', fontSize: '0.88rem', color: '#10204D' }}>{k.naam || <span style={{ color: '#94a3b8' }}>Geen naam</span>}</div>
                            <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                              {verenigingen.filter(v => v.user_id === k.user_id).map(v => v.naam).join(', ') || <span style={{ color: '#94a3b8' }}>Geen vereniging</span>}
                            </div>
                            <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: '2px' }}>
                              {lastLogins[k.user_id] ? `Ingelogd: ${new Date(lastLogins[k.user_id]).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}` : 'Nog niet ingelogd'}
                            </div>
                            {k.herkomst && (
                              <div style={{ marginTop: '4px' }}>
                                <span style={{ background: '#f0fdf4', color: '#166534', fontSize: '0.7rem', fontWeight: '600', padding: '2px 7px', borderRadius: '999px', border: '1px solid #bbf7d0' }}>
                                  {k.herkomst === 'google' ? 'Google' : k.herkomst === 'social' ? 'Social media' : k.herkomst === 'beheerder' ? `${k.beheerder_naam || 'Via een relatie'}` : k.herkomst === 'mond-tot-mond' ? 'Mond-tot-mond' : `${k.herkomst}`}
                                </span>
                              </div>
                            )}
                          </td>
                          <td className="col-email" style={{ padding: '12px 16px', fontSize: '0.85rem', color: '#475578' }}>{k.email}</td>
                          <td style={{ padding: '12px 16px' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                              {heeftBetaald(k.user_id)
                                ? <span className="badge badge-groen">✓ Betaald</span>
                                : <span className="badge badge-oranje">Onbetaald</span>}
                              {heeftRapport(k.user_id)
                                ? <span className="badge badge-blauw">Rapport klaar</span>
                                : <span className="badge badge-grijs">Geen rapport</span>}
                            </div>
                          </td>
                          <td className="col-uploads" style={{ padding: '12px 16px', fontSize: '0.85rem', color: '#475578' }}>
                            {getUploadsVoorKlant(k.user_id).length} bestand(en)
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  </div>
                )}
              </div>
            </div>

            {geselecteerdeKlant && (
              <div className="admin-sidebar" style={{ width: '380px', minWidth: '340px', flexShrink: 0 }}>
                <div className="admin-sidebar-inner" style={{ background: 'white', borderRadius: '16px', border: '1px solid #e2e8f0', position: 'sticky', top: '88px', maxHeight: 'calc(100vh - 120px)', overflowY: 'auto' }}>
                  <div style={{ padding: '16px 20px', borderBottom: '1px solid #e2e8f0' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                      <h3 style={{ fontSize: '1rem', fontWeight: '700', color: '#10204D', margin: 0 }}>Klantdetails</h3>
                      <button onClick={() => setGeselecteerdeKlant(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', fontSize: '1.2rem', lineHeight: 1 }}>×</button>
                    </div>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <button onClick={() => { setBewerkKlant(geselecteerdeKlant); setBewerkData({ naam: geselecteerdeKlant!.naam, telefoon: geselecteerdeKlant!.telefoon, adres: (geselecteerdeKlant as any).adres || '', postcode: (geselecteerdeKlant as any).postcode || '', plaats: (geselecteerdeKlant as any).plaats || '' }); setAdminProfielHuisnummer(haalHuisnummerUitAdres((geselecteerdeKlant as any).adres)) }} style={{ background: '#EAF1FF', color: '#2F5BFF', border: '1px solid #C7D6FF', padding: '5px 10px', borderRadius: '12px', cursor: 'pointer', fontSize: '0.78rem', fontWeight: '600', fontFamily: 'Outfit, sans-serif' }}>Bewerken</button>
                      <button onClick={() => handleDeleteKlant(geselecteerdeKlant!)} style={{ background: '#fee2e2', color: '#991b1b', border: 'none', padding: '5px 10px', borderRadius: '12px', cursor: 'pointer', fontSize: '0.78rem', fontWeight: '600', fontFamily: 'Outfit, sans-serif' }}>Verwijderen</button>
                    </div>
                  </div>
                  <div style={{ padding: '20px 24px' }}>
                    <div style={{ marginBottom: '20px' }}>
                      <div style={{ fontSize: '0.72rem', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '10px' }}>Persoonsgegevens</div>
                      {[
                        ['Naam', geselecteerdeKlant.naam],
                        ['E-mail', geselecteerdeKlant.email],
                        ['Telefoon', geselecteerdeKlant.telefoon],
                      ].map(([label, waarde]) => waarde ? (
                        <div key={label} style={{ display: 'flex', gap: '8px', marginBottom: '6px', width: '100%', maxWidth: '100%', overflow: 'hidden', fontSize: '0.85rem' }}>
                          <span style={{ color: '#64748b', minWidth: '80px', flexShrink: 0 }}>{label}</span>
                          <span style={{ color: '#10204D', fontWeight: '500' }}>{waarde}</span>
                        </div>
                      ) : null)}
                    </div>

                    {/* Verenigingen met rapporten */}
                    <div style={{ marginBottom: '20px' }}>
                      <div style={{ fontSize: '0.72rem', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '10px' }}>Verenigingen & rapporten</div>
                      {verenigingen.filter(v => v.user_id === geselecteerdeKlant.user_id).length === 0 ? (
                        <p style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Geen verenigingen</p>
                      ) : (
                        verenigingen.filter(v => v.user_id === geselecteerdeKlant.user_id).map(v => {
                          const rapportenVoorVereniging = getRapportenVoorKlant(geselecteerdeKlant.user_id)
                            .filter(r => r.vereniging_id === v.id)
                            .sort((a, b) => b.boekjaar.localeCompare(a.boekjaar))

                          return (
                            <div key={v.id} style={{ background: '#F6F9FF', borderRadius: '10px', padding: '12px', marginBottom: '10px', border: '1px solid #e2e8f0' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', alignItems: 'flex-start' }}>
                                <div>
                                  <div style={{ fontWeight: '700', fontSize: '0.9rem', color: '#10204D', marginBottom: '4px' }}>{v.naam}</div>
                                  {v.kvk && <div style={{ fontSize: '0.78rem', color: '#64748b' }}>KvK: {v.kvk}</div>}
                                  {v.adres && <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{v.adres}, {v.postcode} {v.plaats}</div>}
                                </div>
                              </div>

                              <div style={{ display: 'flex', gap: '6px', marginTop: '8px', marginBottom: '10px' }}>
                                <button
                                  onClick={() => { setBewerkVve(v); setBewerkVveData({ naam: v.naam, kvk: v.kvk, adres: v.adres, postcode: v.postcode, plaats: v.plaats }); setBewerkVveHuisnummer(haalHuisnummerUitAdres(v.adres)) }}
                                  style={{ background: '#EAF1FF', border: '1px solid #C7D6FF', color: '#2F5BFF', padding: '3px 8px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.72rem', fontFamily: 'Outfit, sans-serif', fontWeight: '600' }}
                                >Bewerken</button>
                                <button onClick={async () => {
                                  if (!window.confirm(`Vereniging ${v.naam} permanent verwijderen?`)) return
                                  const { data: { session } } = await supabase.auth.getSession()
                                  const res = await fetch('/api/admin-delete-vereniging', {
                                    method: 'DELETE',
                                    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${session?.access_token}` },
                                    body: JSON.stringify({ vereniging_id: v.id })
                                  })
                                  if (res.ok) {
                                    setVerenigingen(prev => prev.filter(x => x.id !== v.id))
                                  } else {
                                    alert('Verwijderen mislukt')
                                  }
                                }} style={{ background: '#fee2e2', color: '#991b1b', border: 'none', padding: '5px 10px', borderRadius: '12px', cursor: 'pointer', fontSize: '0.78rem', fontWeight: '600', fontFamily: 'Outfit, sans-serif' }}>Verwijderen</button>
                              </div>

                              <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '10px' }}>
                                {rapportenVoorVereniging.length === 0 ? (
                                  <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>Geen rapporten voor deze VvE</div>
                                ) : (
                                  rapportenVoorVereniging.map(r => (
                                    <div key={r.id} style={{ background: 'white', borderRadius: '16px', padding: '10px', marginBottom: '8px', border: '1px solid #e2e8f0' }}>
                                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                        <span style={{ fontWeight: '700', fontSize: '0.86rem', color: '#10204D' }}>Boekjaar {r.boekjaar}</span>
                                        <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                                          <span style={{ background: r.betaald ? '#dcfce7' : '#fef3c7', color: r.betaald ? '#166534' : '#92400e', padding: '2px 8px', borderRadius: '12px', fontSize: '0.72rem', fontWeight: '600' }}>{r.betaald ? '✓ Betaald' : 'Onbetaald'}</span>
                                          <button onClick={() => handleDeleteRapport(r.user_id, r.boekjaar, r.vereniging_id)} style={{ background: '#fee2e2', color: '#991b1b', border: 'none', padding: '3px 7px', borderRadius: '12px', cursor: 'pointer', fontSize: '0.75rem', fontWeight: '600', fontFamily: 'Outfit, sans-serif' }} title="Rapport verwijderen">Verwijderen</button>
                                        </div>
                                      </div>
                                      {r.rapport_tekst ? (
                                        <button onClick={() => setToonRapport(r)} style={{ width: '100%', background: '#2F5BFF', color: 'white', border: 'none', padding: '8px', borderRadius: '12px', cursor: 'pointer', fontSize: '0.82rem', fontWeight: '600', fontFamily: 'Outfit, sans-serif' }}>
                                          Rapport openen
                                        </button>
                                      ) : (
                                        <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>Nog geen rapport gegenereerd</span>
                                      )}
                                      {r.gegenereerd_op && (
                                        <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: '4px' }}>
                                          Gegenereerd op {new Date(r.gegenereerd_op).toLocaleDateString('nl-NL')}
                                        </div>
                                      )}
                                    </div>
                                  ))
                                )}
                              </div>
                            </div>
                          )
                        })
                      )}

                      {getRapportenVoorKlant(geselecteerdeKlant.user_id).some(r => !r.vereniging_id) && (
                        <div style={{ background: '#fff7ed', borderRadius: '10px', padding: '12px', marginTop: '12px', border: '1px solid #fed7aa' }}>
                          <div style={{ fontWeight: '700', fontSize: '0.86rem', color: '#9a3412', marginBottom: '8px' }}>Rapporten zonder gekoppelde VvE</div>
                          {getRapportenVoorKlant(geselecteerdeKlant.user_id).filter(r => !r.vereniging_id).map(r => (
                            <div key={r.id} style={{ background: 'white', borderRadius: '16px', padding: '10px', marginBottom: '8px', border: '1px solid #fed7aa' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                                <span style={{ fontWeight: '700', fontSize: '0.86rem', color: '#10204D' }}>Boekjaar {r.boekjaar}</span>
                                <span style={{ background: r.betaald ? '#dcfce7' : '#fef3c7', color: r.betaald ? '#166534' : '#92400e', padding: '2px 8px', borderRadius: '12px', fontSize: '0.72rem', fontWeight: '600' }}>{r.betaald ? '✓ Betaald' : 'Onbetaald'}</span>
                              </div>
                              {r.rapport_tekst && (
                                <button onClick={() => setToonRapport(r)} style={{ width: '100%', background: '#2F5BFF', color: 'white', border: 'none', padding: '8px', borderRadius: '12px', cursor: 'pointer', fontSize: '0.82rem', fontWeight: '600', fontFamily: 'Outfit, sans-serif' }}>
                                  Rapport openen
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Kortingscodes tab */}
        {activeTab === 'kortingscodes' && (
          <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-start', flexWrap: 'wrap' }}>

            {/* Nieuwe code aanmaken */}
            <div className="kortingscode-form" style={{ flex: '0 0 340px', background: 'white', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '24px' }}>
              <h2 style={{ fontSize: '1rem', fontWeight: '700', color: '#10204D', margin: '0 0 20px' }}>Nieuwe kortingscode</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '0.78rem', fontWeight: '600', color: '#64748b', display: 'block', marginBottom: '4px' }}>Naam (bijv. BVNL Vastgoed Chat) *</label>
                  <input className="input-field" value={nieuwNaam} onChange={e => setNieuwNaam(e.target.value)} placeholder="Campagnenaam" style={{ width: '100%', padding: '9px 14px', border: '1.5px solid #e2e8f0', borderRadius: '12px', fontSize: '0.88rem', fontFamily: 'Outfit, sans-serif', outline: 'none', boxSizing: 'border-box', maxWidth: '100%', minWidth: 0 }} />
                </div>
                <div>
                  <label style={{ fontSize: '0.78rem', fontWeight: '600', color: '#64748b', display: 'block', marginBottom: '4px' }}>Kortingsbedrag in € *</label>
                  <input className="input-field" type="number" value={nieuwBedrag} onChange={e => setNieuwBedrag(e.target.value)} placeholder="bijv. 30" style={{ width: '100%', padding: '9px 14px', border: '1.5px solid #e2e8f0', borderRadius: '12px', fontSize: '0.88rem', fontFamily: 'Outfit, sans-serif', outline: 'none', boxSizing: 'border-box', maxWidth: '100%', minWidth: 0 }} />
                </div>
                <div>
                  <label style={{ fontSize: '0.78rem', fontWeight: '600', color: '#64748b', display: 'block', marginBottom: '4px' }}>Code *</label>
                  <input className="input-field" value={nieuwCode} onChange={e => setNieuwCode(e.target.value.toUpperCase())} placeholder="bijv. BVNL2026" style={{ width: '100%', padding: '9px 14px', border: '1.5px solid #e2e8f0', borderRadius: '12px', fontSize: '0.88rem', fontFamily: 'Outfit, sans-serif', outline: 'none', boxSizing: 'border-box', textTransform: 'uppercase' }} />
                </div>
                <div>
                  <label style={{ fontSize: '0.78rem', fontWeight: '600', color: '#64748b', display: 'block', marginBottom: '4px' }}>Vervaldatum (optioneel)</label>
                  <input className="input-field" type="date" value={nieuwVerloopt} onChange={e => setNieuwVerloopt(e.target.value)} style={{ width: '100%', padding: '9px 14px', border: '1.5px solid #e2e8f0', borderRadius: '12px', fontSize: '0.88rem', fontFamily: 'Outfit, sans-serif', outline: 'none', boxSizing: 'border-box', maxWidth: '100%', minWidth: 0 }} />
                </div>
                {aanmakenFout && <div style={{ color: '#dc2626', fontSize: '0.82rem', background: '#fee2e2', padding: '8px 12px', borderRadius: '12px' }}>{aanmakenFout}</div>}
                <button onClick={handleAanmaken} disabled={aanmakenLoading} style={{ background: '#2F5BFF', color: 'white', border: 'none', padding: '11px', borderRadius: '12px', cursor: 'pointer', fontSize: '0.9rem', fontWeight: '700', fontFamily: 'Outfit, sans-serif', opacity: aanmakenLoading ? 0.7 : 1 }}>
                  {aanmakenLoading ? 'Aanmaken...' : '+ Aanmaken'}
                </button>
              </div>
            </div>

            {/* Overzicht codes */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ background: 'white', borderRadius: '16px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                <div style={{ padding: '20px 24px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                  <h2 style={{ fontSize: '1rem', fontWeight: '700', color: '#10204D', margin: 0 }}>Bestaande codes</h2>
                  <button onClick={loadCoupons} style={{ background: '#f1f5f9', border: 'none', padding: '6px 12px', borderRadius: '12px', cursor: 'pointer', fontSize: '0.8rem', fontFamily: 'Outfit, sans-serif', color: '#475578' }}>↻ Vernieuwen</button>
                </div>
                {couponsLoading ? (
                  <div style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>Laden...</div>
                ) : coupons.length === 0 ? (
                  <div style={{ padding: '40px', textAlign: 'center', color: '#94a3b8', fontSize: '0.9rem' }}>Geen kortingscodes gevonden</div>
                ) : (
                  <div style={{ padding: '16px 24px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {coupons.map(coupon => (
                      <div key={coupon.id} style={{ border: '1px solid #e2e8f0', borderRadius: '10px', padding: '14px 16px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '6px', marginBottom: '8px' }}>
                          <div style={{ minWidth: 0 }}>
                            <span style={{ fontWeight: '700', fontSize: '0.92rem', color: '#10204D', wordBreak: 'break-word' }}>{coupon.name}</span>
                            <span style={{ marginLeft: '10px', fontSize: '0.8rem', color: '#2F5BFF', fontWeight: '600' }}>
                              {coupon.amount_off ? `€${(coupon.amount_off / 100).toFixed(0)} korting` : `${coupon.percent_off}% korting`}
                            </span>
                          </div>
                          <span className={`badge ${coupon.valid ? 'badge-groen' : 'badge-grijs'}`}>{coupon.valid ? 'Actief' : 'Inactief'}</span>
                        </div>
                        <div style={{ fontSize: '0.78rem', color: '#64748b', marginBottom: '8px' }}>
                          {coupon.times_redeemed}× gebruikt
                        </div>
                        {coupon.promoCodes.length > 0 && (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                            {coupon.promoCodes.map(p => (
                              <div key={p.id} className="promo-code-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#F6F9FF', padding: '8px 12px', borderRadius: '12px', flexWrap: 'wrap', gap: '6px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                                  <code style={{ fontWeight: '700', fontSize: '0.88rem', color: '#10204D', background: '#e2e8f0', padding: '2px 8px', borderRadius: '4px' }}>{p.code}</code>
                                  <span className={`badge ${p.active ? 'badge-groen' : 'badge-rood'}`}>{p.active ? 'Actief' : 'Inactief'}</span>
                                  <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{p.times_redeemed}× gebruikt</span>
                                  {p.expires_at && <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>vervalt {new Date(p.expires_at * 1000).toLocaleDateString('nl-NL')}</span>}
                                </div>
                                {p.active && (
                                  <button onClick={() => handleDeactiveer(p.id)} style={{ background: '#fee2e2', color: '#991b1b', border: 'none', padding: '4px 10px', borderRadius: '5px', cursor: 'pointer', fontSize: '0.75rem', fontWeight: '600', fontFamily: 'Outfit, sans-serif' }}>
                                    Deactiveren
                                  </button>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
        {/* Beheerders tab */}
        {activeTab === 'beheerders' && (
          <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-start', flexWrap: 'wrap' }}>

            {/* Formulier */}
            <div className="beheerder-form" style={{ flex: '0 0 320px', maxWidth: '100%', boxSizing: 'border-box', background: 'white', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '24px' }}>
              <h2 style={{ fontSize: '1rem', fontWeight: '700', color: '#10204D', margin: '0 0 20px' }}>
                {bewerkBeheerder ? 'Beheerder bewerken' : 'Beheerder toevoegen'}
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '0.78rem', fontWeight: '600', color: '#64748b', display: 'block', marginBottom: '4px' }}>Naam *</label>
                  <input value={beheerderForm.naam} onChange={e => setBeheerderForm(f => ({ ...f, naam: e.target.value, slug: bewerkBeheerder ? f.slug : e.target.value.toLowerCase().replace(/[^a-z0-9]/g, '-') }))} placeholder="bijv. Janssen Beheer" style={{ width: '100%', padding: '9px 14px', border: '1.5px solid #e2e8f0', borderRadius: '12px', fontSize: '0.88rem', fontFamily: 'Outfit, sans-serif', outline: 'none', boxSizing: 'border-box' }} />
                </div>
                <div>
                  <label style={{ fontSize: '0.78rem', fontWeight: '600', color: '#64748b', display: 'block', marginBottom: '4px' }}>Slug (URL) *</label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: '#F6F9FF', border: '1.5px solid #e2e8f0', borderRadius: '12px', padding: '9px 14px' }}>
                    <span style={{ fontSize: '0.78rem', color: '#94a3b8', whiteSpace: 'nowrap', flexShrink: 1, overflow: 'hidden', textOverflow: 'ellipsis' }}>slimmekascontrole.nl/via/</span>
                    <input value={beheerderForm.slug} onChange={e => setBeheerderForm(f => ({ ...f, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') }))} placeholder="janssen-beheer" style={{ flex: 1, border: 'none', outline: 'none', fontSize: '0.88rem', fontFamily: 'Outfit, sans-serif', background: 'transparent', minWidth: 0 }} />
                  </div>
                </div>
                <div>
                  <label style={{ fontSize: '0.78rem', fontWeight: '600', color: '#64748b', display: 'block', marginBottom: '4px' }}>Fee per verkoop (€)</label>
                  <input type="number" value={beheerderForm.fee_bedrag} onChange={e => setBeheerderForm(f => ({ ...f, fee_bedrag: e.target.value }))} placeholder="15" style={{ width: '100%', padding: '9px 14px', border: '1.5px solid #e2e8f0', borderRadius: '12px', fontSize: '0.88rem', fontFamily: 'Outfit, sans-serif', outline: 'none', boxSizing: 'border-box' }} />
                </div>
                <button onClick={handleSaveBeheerder} disabled={beheerderSaving} style={{ background: '#2F5BFF', color: 'white', border: 'none', padding: '10px 16px', borderRadius: '12px', cursor: 'pointer', fontSize: '0.88rem', fontWeight: '700', fontFamily: 'Outfit, sans-serif' }}>
                  {beheerderSaving ? 'Opslaan...' : bewerkBeheerder ? 'Opslaan' : '+ Toevoegen'}
                </button>
                {bewerkBeheerder && (
                  <button onClick={() => { setBewerkBeheerder(null); setBeheerderForm({ naam: '', slug: '', fee_bedrag: '15' }) }} style={{ background: '#f1f5f9', color: '#475578', border: 'none', padding: '10px 16px', borderRadius: '12px', cursor: 'pointer', fontSize: '0.88rem', fontFamily: 'Outfit, sans-serif' }}>
                    Annuleren
                  </button>
                )}
              </div>
            </div>

            {/* Overzicht */}
            <div style={{ flex: 1, minWidth: '300px', background: 'white', borderRadius: '16px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
              <div style={{ padding: '20px 24px', borderBottom: '1px solid #e2e8f0' }}>
                <h2 style={{ fontSize: '1rem', fontWeight: '700', color: '#10204D', margin: 0 }}>Beheerders ({beheerders.length})</h2>
              </div>
              {beheerders.length === 0 ? (
                <div style={{ padding: '40px', textAlign: 'center', color: '#94a3b8', fontSize: '0.9rem' }}>Nog geen beheerders toegevoegd</div>
              ) : (
                <div className="table-scroll">
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: '#F6F9FF' }}>
                      <th style={{ padding: '10px 16px', textAlign: 'left', fontSize: '0.72rem', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Naam</th>
                      <th className="col-beheerder-link" style={{ padding: '10px 16px', textAlign: 'left', fontSize: '0.72rem', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Unieke link</th>
                      <th className="col-beheerder-klanten" style={{ padding: '10px 16px', textAlign: 'center', fontSize: '0.72rem', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Klanten</th>
                      <th className="col-beheerder-betaald" style={{ padding: '10px 16px', textAlign: 'center', fontSize: '0.72rem', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Betaald</th>
                      <th className="col-beheerder-fee" style={{ padding: '10px 16px', textAlign: 'center', fontSize: '0.72rem', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Fee</th>
                      <th style={{ padding: '10px 16px', textAlign: 'center', fontSize: '0.72rem', fontWeight: '700', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Status</th>
                      <th style={{ padding: '10px 16px' }}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {beheerders.map(b => {
                      const klanten_via = klanten.filter((k: any) => k.beheerder_id === b.id)
                      const betaald_via = klanten_via.filter(k => heeftBetaald(k.user_id))
                      const fee_totaal = betaald_via.length * b.fee_bedrag
                      return (
                        <tr key={b.id} style={{ borderTop: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '12px 16px', fontWeight: '600', color: '#10204D', fontSize: '0.88rem' }}>{b.naam}</td>
                          <td className="col-beheerder-link" style={{ padding: '12px 16px' }}>
                            <code style={{ fontSize: '0.75rem', color: '#2F5BFF', background: '#EAF1FF', padding: '2px 8px', borderRadius: '4px' }}>/via/{b.slug}</code>
                          </td>
                          <td className="col-beheerder-klanten" style={{ padding: '12px 16px', textAlign: 'center', fontWeight: '700', color: '#10204D' }}>{klanten_via.length}</td>
                          <td className="col-beheerder-betaald" style={{ padding: '12px 16px', textAlign: 'center', fontWeight: '700', color: '#16a34a' }}>{betaald_via.length}</td>
                          <td className="col-beheerder-fee" style={{ padding: '12px 16px', textAlign: 'center', fontWeight: '700', color: '#2F5BFF' }}>€{fee_totaal}</td>
                          <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                            <span style={{ background: b.actief ? '#dcfce7' : '#f1f5f9', color: b.actief ? '#166534' : '#64748b', padding: '3px 10px', borderRadius: '999px', fontSize: '0.72rem', fontWeight: '700' }}>
                              {b.actief ? 'Actief' : 'Inactief'}
                            </span>
                          </td>
                          <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                            <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                              <button onClick={() => { setBewerkBeheerder(b.id); setBeheerderForm({ naam: b.naam, slug: b.slug, fee_bedrag: String(b.fee_bedrag) }) }} style={{ background: '#EAF1FF', color: '#2F5BFF', border: 'none', padding: '5px 10px', borderRadius: '12px', cursor: 'pointer', fontSize: '0.78rem', fontWeight: '600', fontFamily: 'Outfit, sans-serif' }}>Bewerken</button>
                              <button onClick={() => handleToggleBeheerder(b.id, b.actief)} style={{ background: b.actief ? '#fef9c3' : '#f0fdf4', color: b.actief ? '#854d0e' : '#166534', border: 'none', padding: '5px 10px', borderRadius: '12px', cursor: 'pointer', fontSize: '0.78rem', fontWeight: '600', fontFamily: 'Outfit, sans-serif' }}>
                                {b.actief ? 'Deactiveer' : 'Activeer'}
                              </button>
                              <button onClick={() => handleDeleteBeheerder(b.id)} style={{ background: '#fee2e2', color: '#991b1b', border: 'none', padding: '5px 10px', borderRadius: '12px', cursor: 'pointer', fontSize: '0.78rem', fontWeight: '600', fontFamily: 'Outfit, sans-serif' }}>Verwijderen</button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

        {/* Opruimen tab */}
        {activeTab === 'opruimen' && (
          <div style={{ maxWidth: '600px' }}>
            <div style={{ background: 'white', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '24px' }}>
              <h2 style={{ fontSize: '1rem', fontWeight: '700', color: '#10204D', margin: '0 0 6px' }}>Losse gebruikers</h2>
              <p style={{ fontSize: '0.84rem', color: '#64748b', margin: '0 0 20px' }}>Accounts die in Supabase staan maar geen klantprofiel hebben — registratie is niet voltooid.</p>
              {orphansLoading ? (
                <p style={{ fontSize: '0.84rem', color: '#94a3b8' }}>Laden...</p>
              ) : orphans.length === 0 ? (
                <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '10px', padding: '16px', color: '#166534', fontSize: '0.88rem', fontWeight: '600' }}>✓ Alles schoon — geen losse gebruikers gevonden</div>
              ) : (
                <div className="table-scroll">
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #e2e8f0' }}>
                      <th style={{ textAlign: 'left', padding: '8px 12px', color: '#64748b', fontWeight: '600', fontSize: '0.75rem', textTransform: 'uppercase' }}>E-mail</th>
                      <th style={{ textAlign: 'left', padding: '8px 12px', color: '#64748b', fontWeight: '600', fontSize: '0.75rem', textTransform: 'uppercase' }}>Aangemaakt op</th>
                      <th style={{ padding: '8px 12px' }}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {orphans.map(o => (
                      <tr key={o.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '10px 12px', color: '#10204D' }}>{o.email}</td>
                        <td style={{ padding: '10px 12px', color: '#64748b' }}>{new Date(o.created_at).toLocaleDateString('nl-NL')}</td>
                        <td style={{ padding: '10px 12px' }}>
                          <button onClick={() => handleDeleteOrphan(o.id)} style={{ background: '#fee2e2', color: '#991b1b', border: 'none', padding: '5px 10px', borderRadius: '12px', cursor: 'pointer', fontSize: '0.78rem', fontWeight: '600', fontFamily: 'Outfit, sans-serif' }}>Verwijderen</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                </div>
              )}
              <button onClick={loadOrphans} style={{ marginTop: '16px', background: '#f1f5f9', color: '#475578', border: 'none', padding: '8px 16px', borderRadius: '12px', cursor: 'pointer', fontSize: '0.84rem', fontFamily: 'Outfit, sans-serif' }}>Vernieuwen</button>
            </div>

            <div style={{ background: 'white', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '24px', marginTop: '16px' }}>
              <h2 style={{ fontSize: '1rem', fontWeight: '700', color: '#10204D', margin: '0 0 6px' }}>Wachtwoord instellen</h2>
              <p style={{ fontSize: '0.84rem', color: '#64748b', margin: '0 0 16px' }}>Stel direct een nieuw wachtwoord in voor een gebruiker via hun UID.</p>
              <form onSubmit={handleResetWachtwoord}>
                <div style={{ marginBottom: '10px' }}>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: '#475578', marginBottom: '4px' }}>User ID (UID)</label>
                  <input value={resetUserId} onChange={e => setResetUserId(e.target.value)} required placeholder="b.v. 846ca891-ef6c-489f-..." style={{ width: '100%', padding: '9px 12px', borderRadius: '12px', border: '1.5px solid #e2e8f0', fontSize: '0.84rem', fontFamily: 'Outfit, sans-serif', boxSizing: 'border-box' }} />
                </div>
                <div style={{ marginBottom: '12px' }}>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: '600', color: '#475578', marginBottom: '4px' }}>Nieuw wachtwoord (min. 8 tekens)</label>
                  <input type="password" value={resetWachtwoord} onChange={e => setResetWachtwoord(e.target.value)} required minLength={8} style={{ width: '100%', padding: '9px 12px', borderRadius: '12px', border: '1.5px solid #e2e8f0', fontSize: '0.84rem', fontFamily: 'Outfit, sans-serif', boxSizing: 'border-box' }} />
                </div>
                {resetResultaat && <p style={{ fontSize: '0.84rem', marginBottom: '10px', padding: '8px 12px', borderRadius: '12px', background: resetResultaat.startsWith('✓') ? '#f0fdf4' : '#fee2e2', color: resetResultaat.startsWith('✓') ? '#166534' : '#991b1b' }}>{resetResultaat}</p>}
                <button type="submit" disabled={resetLoading} style={{ background: '#2F5BFF', color: 'white', border: 'none', padding: '9px 20px', borderRadius: '12px', cursor: resetLoading ? 'not-allowed' : 'pointer', fontSize: '0.84rem', fontWeight: '700', fontFamily: 'Outfit, sans-serif', opacity: resetLoading ? 0.7 : 1 }}>
                  {resetLoading ? 'Bezig...' : 'Wachtwoord instellen'}
                </button>
              </form>
            </div>
          </div>
        )}

      {/* Bewerk klant modal - alleen persoonsgegevens */}
      {bewerkKlant && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', overflowY: 'auto' }}>
          <div className="modal-inner-padding" style={{ background: 'white', borderRadius: '16px', width: '100%', maxWidth: '480px', padding: '28px', margin: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: '700', color: '#10204D' }}>Persoonsgegevens bewerken</h3>
              <button onClick={() => setBewerkKlant(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', fontSize: '1.2rem' }}>×</button>
            </div>
            <div style={{ background: '#F6F9FF', borderRadius: '10px', padding: '16px', marginBottom: '16px' }}>
              <div style={{ fontSize: '0.72rem', fontWeight: '700', color: '#2F5BFF', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '12px' }}>Kascommissielid</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '0.78rem', fontWeight: '600', color: '#64748b', display: 'block', marginBottom: '4px' }}>Naam</label>
                  <input value={(bewerkData as any)['naam'] || ''} onChange={e => setBewerkData(d => ({ ...d, naam: e.target.value }))} style={{ width: '100%', padding: '9px 14px', border: '1.5px solid #e2e8f0', borderRadius: '12px', fontSize: '0.88rem', fontFamily: 'Outfit, sans-serif', outline: 'none', boxSizing: 'border-box', maxWidth: '100%', minWidth: 0 }} />
                </div>
                <div>
                  <label style={{ fontSize: '0.78rem', fontWeight: '600', color: '#64748b', display: 'block', marginBottom: '4px' }}>Postcode + huisnummer <span style={{ fontWeight: '400', color: '#94a3b8' }}>(adres automatisch)</span></label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(90px, 1fr)', gap: '8px', marginBottom: '6px', width: '100%', maxWidth: '100%', overflow: 'hidden' }}>
                    <input value={(bewerkData as any)['postcode'] || ''} onChange={e => setBewerkData(d => ({ ...d, postcode: e.target.value }))} onKeyDown={e => e.key === 'Enter' && e.preventDefault()} placeholder="1234 AB" style={{ padding: '9px 14px', border: '1.5px solid #e2e8f0', borderRadius: '12px', fontSize: '0.88rem', fontFamily: 'Outfit, sans-serif', outline: 'none', boxSizing: 'border-box', width: '100%', maxWidth: '100%', minWidth: 0 }} />
                    <input value={adminProfielHuisnummer} onChange={e => setAdminProfielHuisnummer(e.target.value)} onKeyDown={e => e.key === 'Enter' && e.preventDefault()} onBlur={async e => {
                      const pc = (bewerkData as any)['postcode'] || ''
                      const hn = e.target.value
                      if (pc.replace(' ','').length < 6 || !hn) return
                      setAdminProfielHuisnummer(hn)
                      setAdminProfielAdresLaden(true)
                      const pdok = await zoekAdresViaPostcode(pc, hn)
                      if (pdok) setBewerkData(d => ({ ...d, adres: pdok.adres, plaats: pdok.plaats }))
                      setAdminProfielAdresLaden(false)
                    }} placeholder="Nr" style={{ padding: '9px 14px', border: '1.5px solid #e2e8f0', borderRadius: '12px', fontSize: '0.88rem', fontFamily: 'Outfit, sans-serif', outline: 'none', boxSizing: 'border-box', width: '100%', maxWidth: '100%', minWidth: 0 }} />
                  </div>
                  {adminProfielAdresLaden && <p style={{ fontSize: '0.78rem', color: '#2F5BFF', margin: '0 0 6px' }}>Adres opzoeken...</p>}
                  {(bewerkData as any)['adres'] && (bewerkData as any)['plaats'] && (
                    <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '12px', padding: '6px 10px', fontSize: '0.8rem', color: '#166534', marginBottom: '6px' }}>
                      ✓ {(bewerkData as any)['adres']}, {(bewerkData as any)['postcode']} {(bewerkData as any)['plaats']}
                    </div>
                  )}
                  <div className="modal-address-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <input value={(bewerkData as any)['adres'] || ''} onChange={e => setBewerkData(d => ({ ...d, adres: e.target.value }))} placeholder="Straat + huisnummer" style={{ padding: '9px 14px', border: '1.5px solid #e2e8f0', borderRadius: '12px', fontSize: '0.85rem', fontFamily: 'Outfit, sans-serif', outline: 'none', boxSizing: 'border-box', width: '100%', maxWidth: '100%', minWidth: 0 }} />
                    <input value={(bewerkData as any)['plaats'] || ''} onChange={e => setBewerkData(d => ({ ...d, plaats: e.target.value }))} placeholder="Plaats" style={{ padding: '9px 14px', border: '1.5px solid #e2e8f0', borderRadius: '12px', fontSize: '0.85rem', fontFamily: 'Outfit, sans-serif', outline: 'none', boxSizing: 'border-box', width: '100%', maxWidth: '100%', minWidth: 0 }} />
                  </div>
                </div>
                <div>
                  <label style={{ fontSize: '0.78rem', fontWeight: '600', color: '#64748b', display: 'block', marginBottom: '4px' }}>Telefoonnummer</label>
                  <input value={(bewerkData as any)['telefoon'] || ''} onChange={e => setBewerkData(d => ({ ...d, telefoon: e.target.value }))} placeholder="06-12345678" style={{ width: '100%', padding: '9px 14px', border: '1.5px solid #e2e8f0', borderRadius: '12px', fontSize: '0.88rem', fontFamily: 'Outfit, sans-serif', outline: 'none', boxSizing: 'border-box', maxWidth: '100%', minWidth: 0 }} />
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={handleSaveBewerkKlant} style={{ flex: 1, background: '#2F5BFF', color: 'white', border: 'none', padding: '11px', borderRadius: '12px', cursor: 'pointer', fontSize: '0.9rem', fontWeight: '700', fontFamily: 'Outfit, sans-serif' }}>Opslaan</button>
              <button onClick={() => setBewerkKlant(null)} style={{ flex: 1, background: '#f1f5f9', color: '#475578', border: 'none', padding: '11px', borderRadius: '12px', cursor: 'pointer', fontSize: '0.9rem', fontFamily: 'Outfit, sans-serif' }}>Annuleren</button>
            </div>
          </div>
        </div>
      )}

      {/* Bewerk VvE modal - apart per vereniging */}
      {bewerkVve && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', overflowY: 'auto' }}>
          <div className="modal-inner-padding" style={{ background: 'white', borderRadius: '16px', width: '100%', maxWidth: '480px', padding: '28px', margin: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: '700', color: '#10204D' }}>VvE bewerken: {bewerkVve.naam}</h3>
              <button onClick={() => setBewerkVve(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', fontSize: '1.2rem' }}>×</button>
            </div>
            <div style={{ background: '#F6F9FF', borderRadius: '10px', padding: '16px', marginBottom: '16px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <div>
                  <label style={{ fontSize: '0.78rem', fontWeight: '600', color: '#64748b', display: 'block', marginBottom: '4px' }}>Naam vereniging</label>
                  <input value={bewerkVveData.naam || ''} onChange={e => setBewerkVveData(d => ({ ...d, naam: e.target.value }))} style={{ width: '100%', padding: '9px 14px', border: '1.5px solid #e2e8f0', borderRadius: '12px', fontSize: '0.88rem', fontFamily: 'Outfit, sans-serif', outline: 'none', boxSizing: 'border-box', maxWidth: '100%', minWidth: 0 }} />
                </div>
                <div>
                  <label style={{ fontSize: '0.78rem', fontWeight: '600', color: '#64748b', display: 'block', marginBottom: '4px' }}>KvK-nummer</label>
                  <input value={bewerkVveData.kvk || ''} onChange={e => setBewerkVveData(d => ({ ...d, kvk: e.target.value }))} style={{ width: '100%', padding: '9px 14px', border: '1.5px solid #e2e8f0', borderRadius: '12px', fontSize: '0.88rem', fontFamily: 'Outfit, sans-serif', outline: 'none', boxSizing: 'border-box', maxWidth: '100%', minWidth: 0 }} />
                </div>
                <div>
                  <label style={{ fontSize: '0.78rem', fontWeight: '600', color: '#64748b', display: 'block', marginBottom: '4px' }}>Postcode + huisnummer <span style={{ fontWeight: '400', color: '#94a3b8' }}>(adres automatisch)</span></label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(90px, 1fr)', gap: '8px', marginBottom: '6px', width: '100%', maxWidth: '100%', overflow: 'hidden' }}>
                    <input value={bewerkVveData.postcode || ''} onChange={e => setBewerkVveData(d => ({ ...d, postcode: e.target.value }))} onKeyDown={e => e.key === 'Enter' && e.preventDefault()} placeholder="1234 AB" style={{ padding: '9px 14px', border: '1.5px solid #e2e8f0', borderRadius: '12px', fontSize: '0.88rem', fontFamily: 'Outfit, sans-serif', outline: 'none', boxSizing: 'border-box', width: '100%', maxWidth: '100%', minWidth: 0 }} />
                    <input value={bewerkVveHuisnummer} onChange={e => setBewerkVveHuisnummer(e.target.value)} onKeyDown={e => e.key === 'Enter' && e.preventDefault()} onBlur={async e => {
                      const pc = bewerkVveData.postcode || ''
                      const hn = e.target.value
                      if (pc.replace(' ','').length < 6 || !hn) return
                      setBewerkVveHuisnummer(hn)
                      setBewerkVveAdresLaden(true)
                      const pdok = await zoekAdresViaPostcode(pc, hn)
                      if (pdok) setBewerkVveData(d => ({ ...d, adres: pdok.adres, plaats: pdok.plaats }))
                      setBewerkVveAdresLaden(false)
                    }} placeholder="Nr" style={{ padding: '9px 14px', border: '1.5px solid #e2e8f0', borderRadius: '12px', fontSize: '0.88rem', fontFamily: 'Outfit, sans-serif', outline: 'none', boxSizing: 'border-box', width: '100%', maxWidth: '100%', minWidth: 0 }} />
                  </div>
                  {bewerkVveAdresLaden && <p style={{ fontSize: '0.78rem', color: '#2F5BFF', margin: '0 0 6px' }}>Adres opzoeken...</p>}
                  {bewerkVveData.adres && bewerkVveData.plaats && (
                    <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '12px', padding: '6px 10px', fontSize: '0.8rem', color: '#166534', marginBottom: '6px' }}>
                      ✓ {bewerkVveData.adres}, {bewerkVveData.postcode} {bewerkVveData.plaats}
                    </div>
                  )}
                  <div className="modal-address-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <input value={bewerkVveData.adres || ''} onChange={e => setBewerkVveData(d => ({ ...d, adres: e.target.value }))} placeholder="Straat + huisnummer" style={{ padding: '9px 14px', border: '1.5px solid #e2e8f0', borderRadius: '12px', fontSize: '0.85rem', fontFamily: 'Outfit, sans-serif', outline: 'none', boxSizing: 'border-box', width: '100%', maxWidth: '100%', minWidth: 0 }} />
                    <input value={bewerkVveData.plaats || ''} onChange={e => setBewerkVveData(d => ({ ...d, plaats: e.target.value }))} placeholder="Plaats" style={{ padding: '9px 14px', border: '1.5px solid #e2e8f0', borderRadius: '12px', fontSize: '0.85rem', fontFamily: 'Outfit, sans-serif', outline: 'none', boxSizing: 'border-box', width: '100%', maxWidth: '100%', minWidth: 0 }} />
                  </div>
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={async () => {
                setBewerkVveSaving(true)
                try {
                  let vveUpdate = { ...bewerkVveData }

                  // Ook in admin opnieuw ophalen bij opslaan, zodat adres + huisnummer echt worden opgeslagen.
                  if (vveUpdate.postcode && bewerkVveHuisnummer) {
                    const pdok = await zoekAdresViaPostcode(vveUpdate.postcode, bewerkVveHuisnummer)
                    if (pdok) {
                      vveUpdate = { ...vveUpdate, postcode: vveUpdate.postcode, adres: pdok.adres, plaats: pdok.plaats }
                      setBewerkVveData(d => ({ ...d, ...vveUpdate }))
                    }
                  }

                  const { data: { session } } = await supabase.auth.getSession()
                  const res = await fetch('/api/admin-update-vereniging', {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${session?.access_token}` },
                    body: JSON.stringify({ vereniging_id: bewerkVve.id, data: vveUpdate })
                  })
                  if (res.ok) {
                    setVerenigingen(prev => prev.map(v => v.id === bewerkVve.id ? { ...v, ...vveUpdate } : v))
                    setBewerkVve(null)
                  } else {
                    alert('Opslaan mislukt')
                  }
                } catch { alert('Opslaan mislukt') }
                setBewerkVveSaving(false)
              }} disabled={bewerkVveSaving} style={{ flex: 1, background: '#2F5BFF', color: 'white', border: 'none', padding: '11px', borderRadius: '12px', cursor: 'pointer', fontSize: '0.9rem', fontWeight: '700', fontFamily: 'Outfit, sans-serif' }}>
                {bewerkVveSaving ? 'Opslaan...' : 'Opslaan'}
              </button>
              <button onClick={() => setBewerkVve(null)} style={{ flex: 1, background: '#f1f5f9', color: '#475578', border: 'none', padding: '11px', borderRadius: '12px', cursor: 'pointer', fontSize: '0.9rem', fontFamily: 'Outfit, sans-serif' }}>Annuleren</button>
            </div>
          </div>
        </div>
      )}

      {/* Upload verwijderen bevestiging */}
      {bevestigDeleteId && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div style={{ background: 'white', borderRadius: '16px', padding: '28px', maxWidth: '380px', width: '100%' }}>
            <h3 style={{ fontWeight: '600', color: '#10204D', marginBottom: '8px' }}>Upload verwijderen?</h3>
            <p style={{ color: '#475578', fontSize: '0.84rem', marginBottom: '24px' }}>Dit verwijdert de upload record. De bijbehorende bestanden in storage worden niet automatisch verwijderd.</p>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button onClick={() => setBevestigDeleteId(null)} style={{ flex: 1, padding: '11px', background: 'white', border: '1.5px solid #e2e8f0', borderRadius: '12px', cursor: 'pointer', fontWeight: '600', fontFamily: 'Outfit, sans-serif' }}>Annuleren</button>
              <button onClick={() => handleDeleteUpload(bevestigDeleteId)} style={{ flex: 1, padding: '11px', background: '#ef4444', color: 'white', border: 'none', borderRadius: '12px', cursor: 'pointer', fontWeight: '700', fontFamily: 'Outfit, sans-serif' }}>Ja, verwijder</button>
            </div>
          </div>
        </div>
      )}

            {/* Rapport modal */}
      {toonRapport && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 999, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '20px', overflowY: 'auto' }}>
          <div style={{ background: '#F6F9FF', borderRadius: '16px', width: '100%', maxWidth: '960px', overflow: 'hidden' }}>
            <div style={{ padding: '16px 24px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'white' }}>
              <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: '700', color: '#10204D' }}>
                Rapport boekjaar {toonRapport.boekjaar} — {geselecteerdeKlant?.naam || geselecteerdeKlant?.email}
              </h3>
              <button onClick={() => setToonRapport(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', fontSize: '1.5rem', lineHeight: 1 }}>×</button>
            </div>
            <div style={{ padding: '32px 24px', maxHeight: 'calc(90vh - 60px)', overflowY: 'auto' }}>
              <div style={{ maxWidth: '860px', margin: '0 auto' }}>
                <div className="rapport-content-padding" style={{ background: 'white', borderRadius: '16px', padding: '56px', border: '1px solid #e2e8f0', boxShadow: '0 4px 24px rgba(0,0,0,0.06)' }}>
                  <div style={{ textAlign: 'center', borderBottom: '3px solid #2F5BFF', paddingBottom: '28px', marginBottom: '36px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', marginBottom: '16px' }}>
                      <div style={{ background: '#2F5BFF', width: '44px', height: '44px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <svg width="24" height="24" viewBox="0 0 22 22" fill="none"><polyline points="3,12 9,18 19,6" stroke="white" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" /><circle cx="18.5" cy="17" r="2.4" fill="#5EEAD4"/></svg>
                      </div>
                      <span style={{ fontWeight: '700', color: '#10204D', fontSize: '1.1rem', fontFamily: 'Outfit, sans-serif' }}>slimme<span style={{ color: '#2F5BFF' }}>kascontrole.nl</span></span>
                    </div>
                    <h1 style={{ fontFamily: 'Outfit, sans-serif', fontSize: '1.6rem', fontWeight: '600', color: '#10204D', margin: '0 0 8px' }}>KASCOMMISSIE RAPPORT</h1>
                    <p style={{ color: '#475578', margin: 0, fontSize: '0.84rem' }}>
                      {verenigingen.find(v => v.id === toonRapport.vereniging_id)?.naam || geselecteerdeKlant?.naam || geselecteerdeKlant?.email} · Boekjaar {toonRapport.boekjaar}
                    </p>
                  </div>
                  {toonRapport.rapport_tekst && <RapportRenderer tekst={toonRapport.rapport_tekst} />}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
