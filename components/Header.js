'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Header({ company, header }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    { href: '/', label: header.navHome },
    { href: '/about', label: header.navAbout },
    { href: '/services', label: header.navServices },
    { href: '/contact', label: header.navContact }
  ];

  const isActive = (href) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="site-header">
      <div className="utility-bar">
        <div className="utility-inner">
          <div className="utility-left">
            <a href={company.phoneHref} className="utility-link">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
              {company.phone}
            </a>
            <span className="utility-divider"></span>
            <a href={`mailto:${company.salesEmail}?subject=Web%20Enquiry`} className="utility-link">
              {header.emailPrefix} {company.salesEmail}
            </a>
          </div>
          <div className="utility-right">
            <a href={company.whatsappHref} target="_blank" rel="noopener noreferrer" className="utility-link">
              WhatsApp: {company.whatsapp}
            </a>
          </div>
        </div>
      </div>

      <nav className="main-nav" aria-label="Primary Navigation">
        <div className="main-nav-inner">
          <Link href="/" className="brand-logo" onClick={() => setMenuOpen(false)}>
            <img src={company.logoUrl} alt={`${company.brandName} Logo`} />
            <div className="brand-wordmark">
              <strong>{header.wordmarkTop}</strong>
              <span>{header.wordmarkBottom}</span>
            </div>
          </Link>

          <div className="nav-links">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href} className={`nav-link${isActive(item.href) ? ' active' : ''}`}>
                {item.label}
              </Link>
            ))}
          </div>

          <div className="nav-actions">
            <Link href={header.ctaHref || '/contact'} className="btn-gold btn-gold-sm">
              {header.ctaLabel}
            </Link>
            <button
              id="mobile-menu-btn"
              type="button"
              className="mobile-menu-btn"
              aria-label="Toggle Menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
          </div>
        </div>

        <div id="mobile-drawer" className={`mobile-drawer${menuOpen ? ' open' : ''}`}>
          <div className="mobile-drawer-links">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`mobile-drawer-link${isActive(item.href) ? ' active' : ''}`}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </Link>
            ))}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            <Link
              href={header.ctaHref || '/contact'}
              className="btn-gold"
              style={{ width: '100%' }}
              onClick={() => setMenuOpen(false)}
            >
              {header.ctaLabel}
            </Link>
            <a href={company.phoneHref} className="btn-black" style={{ width: '100%' }}>
              Call Now: {company.phone}
            </a>
          </div>
        </div>
      </nav>
    </header>
  );
}
