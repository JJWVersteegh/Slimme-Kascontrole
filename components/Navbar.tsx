'use client'

import { ReactNode, useState, useEffect } from 'react'
import { createClient } from '@supabase/supabase-js'

type NavLink = { href: string; label: string; primary?: boolean; outline?: boolean; active?: boolean }

const publicLinks: NavLink[] = [
  { href: '/#hoe-het-werkt', label: 'Hoe het werkt' },
  { href: '/#waarom', label: 'Waarom' },
  { href: '/#handleidingen', label: 'Handleidingen' },
  { href: '/#over-ons', label: 'Over ons' },
  { href: '/#contact', label: 'Contact' },
  { href: '/registreer?mode=login', label: 'Inloggen', outline: true },
  { href: '/registreer', label: 'Account aanmaken', primary: true },
]

interface NavbarProps {
  links?: NavLink[]
  rightContent?: ReactNode
  mobileExtra?: ReactNode
  className?: string
}

export default function Navbar({ links = publicLinks, rightContent, mobileExtra, className = '' }: NavbarProps) {
  const [open, setOpen] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const isSingleBackLink = links.length === 1 && !mobileExtra // met extra knoppen is het menu nodig

  useEffect(() => {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    if (!supabaseUrl || !supabaseAnonKey) return
    const supabase = createClient(supabaseUrl, supabaseAnonKey)

    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsLoggedIn(!!session)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsLoggedIn(!!session)
    })

    return () => subscription.unsubscribe()
  }, [])

  return (
    <>
      <style>{`
        .skc-nav{position:fixed;top:0;left:0;right:0;z-index:200;background:rgba(255,255,255,0.97);backdrop-filter:blur(12px);border-bottom:1px solid #e2e8f0;height:72px;display:flex;align-items:center;justify-content:space-between;padding:0 40px;box-sizing:border-box;width:100%;max-width:100%;transition:box-shadow 0.3s}
        @media print{.skc-mobile-menu{display:none!important}}
        .skc-nav-logo{display:flex;align-items:center;gap:10px;text-decoration:none;flex-shrink:0}
        .skc-nav-logo-icon{background:#2F5BFF;width:36px;height:36px;border-radius:11px;display:flex;align-items:center;justify-content:center;flex-shrink:0}
        .skc-nav-links{display:flex;gap:28px;list-style:none;align-items:center;flex-wrap:nowrap;white-space:nowrap;margin:0;padding:0}
        .skc-nav-links a{font-size:0.92rem;font-weight:400;color:#475578;text-decoration:none;transition:color 0.2s;font-family:Outfit,sans-serif}
        .skc-nav-links a:hover{color:#2F5BFF}
        .skc-btn-nav{background:#2F5BFF;color:white!important;padding:9px 20px;border-radius:12px;font-weight:600;transition:background 0.2s!important}
        .skc-btn-nav:hover{background:#2448D8!important}
        .skc-btn-nav-outline{background:white;color:#1B2F6E!important;padding:9px 20px;border-radius:12px;font-weight:600;border:2px solid #C7D6FF;transition:all 0.2s!important}
        .skc-btn-nav-outline:hover{background:#EAF1FF!important;border-color:#9DB6FF!important}
        .skc-hamburger{display:none;background:none;border:1.5px solid #e2e8f0;border-radius:6px;cursor:pointer;padding:7px;flex-direction:column;gap:4px;align-items:center;justify-content:center}
        .skc-ham-bar{display:block;width:20px;height:2px;background:#10204D;border-radius:2px;transition:all 0.3s}
        .skc-mobile-menu{position:fixed;top:72px;left:0;right:0;background:white;border-bottom:1px solid #e2e8f0;z-index:199;padding:12px 20px 20px;box-shadow:0 8px 24px rgba(0,0,0,0.1);box-sizing:border-box}
        .skc-mobile-menu a{display:block;padding:12px 16px;color:#10204D;text-decoration:none;font-weight:500;border-radius:8px;font-size:0.95rem;transition:background 0.15s;font-family:Outfit,sans-serif}
        .skc-mobile-menu a:hover{background:#F6F9FF}
        .skc-mobile-menu .skc-mobile-btn{background:#2F5BFF;color:white!important;text-align:center;margin-top:8px;font-weight:700}
        .skc-mobile-menu .skc-mobile-btn-outline{background:white;color:#1B2F6E!important;text-align:center;margin-top:8px;font-weight:700;border:2px solid #C7D6FF}
        .skc-back-mobile{display:none;align-items:center;gap:6px;color:#2F5BFF;font-size:0.88rem;font-weight:600;text-decoration:none;font-family:Outfit,sans-serif;background:#EAF1FF;border:1.5px solid #C7D6FF;padding:7px 14px;border-radius:8px;white-space:nowrap}
        @media(max-width:1100px){.skc-nav{padding:0 20px}.skc-nav-links,.skc-nav-right{display:none!important}.skc-hamburger{display:flex!important}.skc-back-mobile{display:flex!important}}
        
      `}</style>

      <nav className={`skc-nav ${className}`.trim()}>
        <a href="/" className="skc-nav-logo">
          <div className="skc-nav-logo-icon">
            <svg width="20" height="20" viewBox="0 0 22 22" fill="none"><polyline points="3,12 9,18 19,6" stroke="white" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/><circle cx="18.5" cy="17" r="2.4" fill="#5EEAD4"/></svg>
          </div>
          <div style={{ fontWeight: 600, fontSize: '1.2rem', color: '#10204D', letterSpacing: '-0.01em', whiteSpace: 'nowrap', fontFamily: 'Outfit, sans-serif' }}>slimme<span style={{ color: '#2F5BFF' }}>kascontrole</span></div>
        </a>

        {rightContent ? (
          <div className="skc-nav-right" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>{rightContent}</div>
        ) : (
          <ul className="skc-nav-links">
            {links.filter(link => !link.primary && !link.outline).map(link => (
              <li key={`${link.href}-${link.label}`}>
                <a href={link.href} style={link.active ? { color: '#2F5BFF' } : undefined}>{link.label}</a>
              </li>
            ))}
            {links.some(link => link.primary || link.outline) && (
              <li style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                {isLoggedIn ? (
                  <a href="/mijn-omgeving" className="skc-btn-nav-outline">Mijn omgeving</a>
                ) : (
                  links.filter(link => link.primary || link.outline).map(link => (
                    <a key={`${link.href}-${link.label}`} href={link.href} className={link.primary ? 'skc-btn-nav' : 'skc-btn-nav-outline'} style={link.active ? { color: '#2F5BFF' } : undefined}>{link.label}</a>
                  ))
                )}
              </li>
            )}
          </ul>
        )}

        {isSingleBackLink ? (
          <a href={links[0].href} className="skc-back-mobile">← Terug</a>
        ) : (
          <button className="skc-hamburger" onClick={() => setOpen(o => !o)} aria-label="Menu">
            <span className="skc-ham-bar" style={{ transform: open ? 'translateY(6px) rotate(45deg)' : undefined }} />
            <span className="skc-ham-bar" style={{ opacity: open ? 0 : 1 }} />
            <span className="skc-ham-bar" style={{ transform: open ? 'translateY(-6px) rotate(-45deg)' : undefined }} />
          </button>
        )}
      </nav>

      {open && (
        <div className="skc-mobile-menu">
          {links.filter(link => !link.primary && !link.outline).map(link => (
            <a key={`${link.href}-${link.label}`} href={link.href} onClick={() => setOpen(false)} style={link.active ? { color: '#2F5BFF' } : undefined}>{link.label}</a>
          ))}
          {links.some(link => link.primary || link.outline) && (
            isLoggedIn ? (
              <a href="/mijn-omgeving" onClick={() => setOpen(false)} className="skc-mobile-btn-outline">Mijn omgeving</a>
            ) : (
              links.filter(link => link.primary || link.outline).map(link => (
                <a key={`${link.href}-${link.label}`} href={link.href} onClick={() => setOpen(false)} className={link.primary ? 'skc-mobile-btn' : 'skc-mobile-btn-outline'} style={link.active ? { color: '#2F5BFF' } : undefined}>{link.label}</a>
              ))
            )
          )}
          {mobileExtra}
        </div>
      )}
    </>
  )
}
