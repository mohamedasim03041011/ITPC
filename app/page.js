import Link from 'next/link';
import CallbackForm from '@/components/CallbackForm';
import ScrollReveal from '@/components/ScrollReveal';
import TrustIcon from '@/components/TrustIcon';
import {
  getSiteContent,
  getAllServices,
  getAllSolutions,
  getAllValues,
  getTrustItems,
  getClientLogos
} from '@/lib/db';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [content, services, solutions, valueItems, trustItems, logos] = await Promise.all([
    getSiteContent(),
    getAllServices(),
    getAllSolutions(),
    getAllValues(),
    getTrustItems('home'),
    getClientLogos()
  ]);

  const { hero, callbackBanner, home_sections, standards, about, values, company } = content;

  return (
    <main>
      <ScrollReveal />

      {/* Section 1: Hero */}
      <section className="hero-location">
        <img src={hero.backgroundImage} alt={hero.title} className="hero-bg-img" />
        <div className="hero-scrim"></div>
        <div className="hero-inner">
          <div className="hero-breadcrumb">{hero.breadcrumb}</div>
          <div className="hero-split">
            <div className="hero-left" style={{ maxWidth: '46rem' }}>
              <h1 className="hero-h1">{hero.title}</h1>
              <p className="hero-subtitle">{hero.subtitle}</p>
              <div className="hero-cta-row">
                <a href={hero.ctaHref || '#form-home-form'} className="btn-gold">
                  {hero.ctaText}
                </a>
              </div>
              <div className="hero-rating-inline" aria-label={`${hero.ratingScore} out of 5 Star Customer Review`}>
                <div className="hero-rating-score">{hero.ratingScore}</div>
                <span className="hero-rating-sep" aria-hidden="true"></span>
                <div>
                  <div className="stars-row" aria-hidden="true">
                    <span>&#9733;</span>
                    <span>&#9733;</span>
                    <span>&#9733;</span>
                    <span>&#9733;</span>
                    <span style={{ opacity: 0.45 }}>&#9733;</span>
                  </div>
                  <div className="hero-rating-title">{hero.ratingLabel}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Overlapping Trust Bar & Client Logos Marquee */}
      <section className="trust-marquee-section">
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

        <p className="marquee-caption">{home_sections.marqueeCaption}</p>
        <div className="marquee-wrap">
          <div className="marquee-track">
            {logos.map((logo) => (
              <div key={`a-${logo.id}`} className="marquee-logo-box">
                <img src={logo.image_url} alt={logo.name} />
              </div>
            ))}
            {logos.slice(0, Math.min(8, logos.length)).map((logo) => (
              <div key={`b-${logo.id}`} className="marquee-logo-box">
                <img src={logo.image_url} alt={logo.name} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 3: Instant Pest Defense Studio */}
      <section id="form-home-form" className="callback-showcase-section">
        <div className="container-6xl">
          <div className="cb-bento-shell">
            <div className="callback-showcase-card">
              <div className="callback-pillar cb-radar-panel">
                <div className="cb-hero-thumb">
                  <img src={callbackBanner.imageUrl} alt={callbackBanner.title} />
                </div>

                <div>
                  <span className="callback-live-pill">{callbackBanner.pill}</span>
                  <h2>{callbackBanner.title}</h2>
                  <p className="callback-pillar-sub">{callbackBanner.subtitle}</p>
                </div>

                <div className="cb-trust-chips">
                  {callbackBanner.chips.map((chip) => (
                    <span key={chip}>&#10004; {chip}</span>
                  ))}
                </div>

                <div className="callback-pillar-loc">
                  <span>{company.headOffice}</span>
                </div>
              </div>

              <div className="callback-studio">
                <CallbackForm
                  submitLabel={callbackBanner.submitLabel || 'Get My Free Callback →'}
                  salesEmail={company.salesEmail}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Our Solutions Cards */}
      <section className="section-white">
        <div className="section-header-center">
          <div className="eyebrow">{home_sections.solutionsEyebrow}</div>
          <h2 className="section-title">{home_sections.solutionsHeading}</h2>
          <p>{home_sections.solutionsSubtitle}</p>
        </div>
        <div className="container-7xl">
          <div className="solutions-grid">
            {solutions.map((sol) => (
              <article key={sol.id} className="solution-card">
                <div className="solution-card-thumb">
                  <img src={sol.image_url} alt={sol.title} />
                </div>
                <h3>{sol.title}</h3>
                <div className="gold-divider"></div>
                <p className="solution-card-desc">{sol.description}</p>
                <ul className="check-list">
                  {sol.bullets.map((b) => (
                    <li key={b}>
                      <span className="check-icon">&#10004;</span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
                <Link href={sol.cta_href || '/services'} className="btn-gold" style={{ width: '100%' }}>
                  {sol.cta_label || 'Know More'}
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Section 5: We Are Standardised Dark Banner */}
      <section className="banner-wrap">
        <div className="dark-banner">
          <div className="dark-banner-inner">
            <div className="guarantee-badges">
              <img src={standards.isoBadge} alt="ISO 2015 Standardised" />
              <img src={standards.municipalityBadge} alt="Dubai Municipality Approved" />
            </div>
            <div className="banner-gold-line"></div>
            <div>
              <div className="dark-banner-title">{standards.title}</div>
              <p className="dark-banner-copy">{standards.description}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 6: About ITPC 2-Column Split */}
      <section className="section-white-lg">
        <div className="container-6xl">
          <div className="split-grid">
            <div className="split-photo">
              <img src={about.homeImage} alt={about.homeHeading} />
            </div>
            <div className="split-copy">
              <div className="eyebrow">{about.homeEyebrow}</div>
              <h2 className="section-title" style={{ marginBottom: '1.25rem' }}>
                {about.homeHeading}
              </h2>
              <p>{about.homeParagraph1}</p>
              <p>{about.homeParagraph2}</p>
              <div style={{ marginTop: '1.5rem', display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
                <Link href="/about" className="btn-gold">
                  {about.homeCtaText || 'View More Info'}
                </Link>
                <a href={company.phoneHref} className="btn-black">
                  Call Now: {company.phone}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 7: Our Values & Customized Pest Treatments Video */}
      <section className="section-gray">
        <div className="container-6xl">
          <div className="section-header-center">
            <div className="eyebrow eyebrow-secondary">{home_sections.valuesEyebrow}</div>
            <h2 className="section-title">{home_sections.valuesHeading}</h2>
            <p>{home_sections.valuesSubtitle}</p>
          </div>

          <div className="values-grid">
            {valueItems.map((val) => (
              <div key={val.id} className="value-card">
                <div className="value-icon-box">
                  {val.icon_url ? (
                    <img src={val.icon_url} alt={val.title} />
                  ) : (
                    <svg width="68" height="68" viewBox="0 0 24 24" fill="none" stroke="#2D3290" strokeWidth="1.6">
                      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                      <circle cx="9" cy="7" r="4" />
                      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                    </svg>
                  )}
                </div>
                <h3>{val.title}</h3>
                <div className="gold-divider-sm"></div>
                <p>{val.description}</p>
              </div>
            ))}
          </div>

          <div className="video-showcase">
            <div>
              <div className="eyebrow">{home_sections.videoEyebrow}</div>
              <h3 style={{ fontSize: '1.65rem', fontWeight: 700, marginBottom: '0.75rem', color: 'var(--color-primary-deep)' }}>
                {home_sections.videoHeading}
              </h3>
              <p style={{ color: 'var(--color-text-body)', marginBottom: '1.25rem' }}>{home_sections.videoDescription}</p>
              <Link href="/services" className="btn-gold">
                {home_sections.videoCtaText}
              </Link>
            </div>
            <div className="video-frame">
              <video controls muted playsInline poster={values.videoPoster}>
                <source src={values.videoUrl} type="video/mp4" />
                Your browser does not support video playback.
              </video>
            </div>
          </div>
        </div>
      </section>

      {/* Section 8: Dynamic Pest Control Treatments Grid */}
      <section className="section-white">
        <div className="container-7xl">
          <div style={{ marginBottom: '2.5rem' }}>
            <div className="eyebrow">{home_sections.servicesEyebrow}</div>
            <h2 className="section-title">{home_sections.servicesHeading}</h2>
          </div>
          <div className="pest-grid-4">
            {services.map((svc) => (
              <Link key={svc.id} href={`/services#${svc.slug}`} className="pest-card">
                <div className="pest-card-img">
                  <img src={svc.image_url} alt={svc.title} />
                </div>
                <h3>{svc.title}</h3>
                <p className="pest-card-short">{svc.short_desc}</p>
                <span className="pest-card-link">Learn More &rarr;</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Section 9: Pre-Footer Gold CTA */}
      <section className="prefooter-gold">
        <div className="container-7xl">
          <div className="prefooter-grid">
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <svg
                width="260"
                height="170"
                viewBox="0 0 260 170"
                fill="none"
                stroke="#181B54"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M25 82L130 18l105 64" />
                <path d="M50 70v78h160V70" />
                <rect x="108" y="96" width="44" height="52" />
                <rect x="65" y="92" width="28" height="24" />
                <rect x="167" y="92" width="28" height="24" />
                <path d="M180 34v18h20v-6" />
              </svg>
            </div>
            <div>
              <h2 className="prefooter-h2">{home_sections.prefooterHeading}</h2>
              <Link href={home_sections.prefooterCtaHref || '/contact'} className="btn-black">
                {home_sections.prefooterCtaText}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
