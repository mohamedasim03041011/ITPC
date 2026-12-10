import Link from 'next/link';
import TrustIcon from '@/components/TrustIcon';
import { getSiteContent, getAllServices, getTrustItems } from '@/lib/db';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Services | Integrated Team Pest Control',
  description:
    'Variety of professional pest control treatments and PEP Pest Execution Program by Integrated Team Pest Control (ITPC) across Dubai and the UAE.'
};

export default async function ServicesPage() {
  const [{ servicesPage, standards, company }, services, trustItems] = await Promise.all([
    getSiteContent(),
    getAllServices(),
    getTrustItems('services')
  ]);

  return (
    <main>
      {/* Section 1: Services Hero */}
      <section className="hero-location" style={{ minHeight: '460px' }}>
        <img src={servicesPage.heroImage} alt={servicesPage.heroTitle} className="hero-bg-img" />
        <div className="hero-gradient-scrim"></div>
        <div className="hero-inner" style={{ padding: '3.25rem 1rem 5rem' }}>
          <div className="hero-left" style={{ maxWidth: '46rem' }}>
            <div className="eyebrow">{servicesPage.heroEyebrow}</div>
            <h1 className="hero-h1" style={{ fontSize: 'clamp(1.75rem, 5.5vw, 4rem)' }}>
              {servicesPage.heroTitle}
            </h1>
            <p className="hero-subtitle">{servicesPage.heroSubtitle}</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
              <Link href="/contact" className="btn-gold">
                {servicesPage.heroCtaText}
              </Link>
              <a href={company.phoneHref} className="btn-outline-white">
                Call {company.phone}
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="trust-marquee-section" style={{ paddingBottom: '1.5rem' }}>
        <div className="trust-grid">
          {trustItems.map((item) => (
            <div key={item.id} className="trust-item">
              <div className="trust-circle">
                <TrustIcon iconKey={item.icon_key} />
              </div>
              <span className="trust-label">{item.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Section 2: Our Service Intro Split */}
      <section className="section-white-lg">
        <div className="container-6xl">
          <div className="split-grid">
            <div className="split-photo">
              <img
                src={servicesPage.introImage}
                alt={servicesPage.introHeading}
                style={{ maxHeight: '430px', width: '100%', objectFit: 'cover' }}
              />
            </div>
            <div className="split-copy">
              <div className="eyebrow">{servicesPage.introEyebrow}</div>
              <h2 className="section-title" style={{ marginBottom: '1.25rem' }}>
                {servicesPage.introHeading}
              </h2>
              <p>{servicesPage.introParagraph1}</p>
              <p>{servicesPage.introParagraph2}</p>
              <div style={{ marginTop: '1.5rem', display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
                <Link href="/contact?service=Initial%20Consultation" className="btn-gold">
                  {servicesPage.introCtaText}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Standardised Guarantee Banner */}
      <section className="banner-wrap">
        <div className="dark-banner">
          <div className="dark-banner-inner">
            <div className="guarantee-badges">
              <img src={standards.isoBadge} alt="ISO 2015" />
              <img src={standards.municipalityBadge} alt="Dubai Municipality" />
            </div>
            <div className="banner-gold-line"></div>
            <div>
              <div className="dark-banner-title">{servicesPage.standardTitle}</div>
              <p className="dark-banner-copy">{servicesPage.standardDescription}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Dynamic All Services Grid */}
      <section id="services-grid" className="section-white-lg">
        <div className="container-7xl">
          <div className="section-header-center">
            <div className="eyebrow">{servicesPage.gridEyebrow}</div>
            <h2 className="section-title">{servicesPage.gridHeading}</h2>
            <p>{servicesPage.gridSubtitle}</p>
          </div>

          <div className="pest-grid-4">
            {services.map((svc) => (
              <Link
                key={svc.id}
                id={svc.slug}
                href={`/contact?service=${encodeURIComponent(svc.title)}`}
                className="pest-card"
              >
                <div className="pest-card-img">
                  <img src={svc.image_url} alt={svc.title} />
                </div>
                <h3>{svc.title}</h3>
                <p className="pest-card-desc">{svc.full_desc}</p>
                <ul className="service-extra-list">
                  {svc.highlights.map((hl) => (
                    <li key={hl}>
                      <span>&#10004;</span>
                      <span>{hl}</span>
                    </li>
                  ))}
                </ul>
                <span className="pest-card-link">Book / Request Quote &rarr;</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Section 5: Commercial, Residential & Initial Consultation Details */}
      <section className="section-gray">
        <div className="container-6xl">
          <div className="split-grid">
            <div className="split-copy">
              <div className="eyebrow eyebrow-secondary">{servicesPage.programsEyebrow}</div>
              <h2 className="section-title" style={{ marginBottom: '1.25rem' }}>
                {servicesPage.programsHeading}
              </h2>
              <ul className="check-list" style={{ marginBottom: '1.5rem' }}>
                <li>
                  <span className="check-icon">&#10004;</span>
                  <span>
                    <strong>Commercial Pest Control Solutions:</strong> Best Pest control treatments with PEP (Pest
                    Execution Program).
                  </span>
                </li>
                <li>
                  <span className="check-icon">&#10004;</span>
                  <span>
                    <strong>Residential Pest Control Solutions:</strong> Industry leading Safety, Natural / Organic Pest
                    treatments for your residences.
                  </span>
                </li>
                <li>
                  <span className="check-icon">&#10004;</span>
                  <span>
                    <strong>Dis-Infection Solutions:</strong> Sanitize your Premises &amp; Facilities with our
                    outstanding Dis-Infection Solutions.
                  </span>
                </li>
                <li>
                  <span className="check-icon">&#10004;</span>
                  <span>
                    <strong>Initial Consultation (15 min):</strong> Available from our Dubai consultation desk at{' '}
                    {company.consultationDesk}.
                  </span>
                </li>
              </ul>
              <Link href="/contact?service=Initial%20Consultation" className="btn-gold">
                {servicesPage.programsCtaText}
              </Link>
            </div>
            <div className="split-photo">
              <img src={servicesPage.programsImage} alt={servicesPage.programsHeading} />
            </div>
          </div>
        </div>
      </section>

      {/* Section 6: Mid-Page CTA */}
      <section className="rose-cta-section">
        <div className="container-4xl">
          <div className="eyebrow">{servicesPage.bottomCtaEyebrow}</div>
          <h2>{servicesPage.bottomCtaHeading}</h2>
          <p>{servicesPage.bottomCtaText}</p>
          <Link href="/contact" className="btn-gold">
            {servicesPage.bottomCtaButton}
          </Link>
        </div>
      </section>
    </main>
  );
}
