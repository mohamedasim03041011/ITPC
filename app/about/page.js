import Link from 'next/link';
import { getSiteContent } from '@/lib/db';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'About Us | Integrated Team Pest Control',
  description:
    'Learn about Integrated Team Pest Control (ITPC) — our mission, vision, IPM technology, and municipality-certified pest control services in Dubai and the UAE.'
};

export default async function AboutPage() {
  const { about, company, home_sections } = await getSiteContent();

  return (
    <main>
      {/* Section 1: About Hero */}
      <section className="about-hero">
        <img src={about.heroImage} alt={about.heroTitle} className="hero-bg-img" />
        <div className="hero-gradient-scrim"></div>
        <div className="hero-inner" style={{ padding: '4.5rem 1.5rem' }}>
          <div className="hero-left">
            <div className="eyebrow">{about.heroEyebrow}</div>
            <h1 className="about-hero-h1">{about.heroTitle}</h1>
            <p className="hero-subtitle">{about.heroSubtitle}</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
              <a href={company.phoneHref} className="btn-gold">
                Call Now: {company.phone}
              </a>
              <Link href="/contact" className="btn-outline-white">
                {about.heroCtaSecondary || 'Get a Free Quote'}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Story & ITPC Acrostic */}
      <section className="section-white-lg">
        <div className="container-6xl">
          <div className="split-grid">
            <div className="split-copy">
              <div className="eyebrow">{about.storyEyebrow}</div>
              <h2 className="section-title" style={{ marginBottom: '1.25rem' }}>
                {about.storyHeading}
              </h2>
              <p>{about.homeParagraph2}</p>
              <p>{about.publicHealthParagraph}</p>
            </div>

            <div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem', color: 'var(--color-primary-deep)' }}>
                {about.acrosticHeading}
              </h3>
              <div className="acrostic-stack">
                {about.acrostic.map((item) => (
                  <div key={item.word} className="acrostic-row">
                    <div className="acrostic-word">
                      <span>{item.word.slice(0, 1)}</span>
                      {item.word.slice(1)}
                    </div>
                    <div className="acrostic-sub">{item.sub}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Why ITPC Checklist */}
      <section className="dark-checklist-section">
        <div className="container-6xl">
          <div className="section-header-center" style={{ marginBottom: '2.5rem' }}>
            <div className="eyebrow">{about.whyEyebrow}</div>
            <h2 className="section-title">{about.whyHeading}</h2>
          </div>

          <div className="dark-checklist-grid">
            {about.trustChecklist.map((item) => (
              <div key={item} className="dark-check-card">
                <span className="check-icon">&#10004;</span>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 4: Mission Split */}
      <section className="section-white-lg" style={{ background: 'var(--color-primary-light)' }}>
        <div className="container-6xl">
          <div className="split-grid">
            <div className="split-photo">
              <img src={about.missionImage} alt={about.missionHeading} />
            </div>
            <div className="split-copy">
              <div className="eyebrow eyebrow-secondary">{about.missionEyebrow}</div>
              <h2 className="section-title" style={{ marginBottom: '1.25rem' }}>
                {about.missionHeading}
              </h2>
              {about.missionParagraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 5: Vision Split */}
      <section className="section-white-lg">
        <div className="container-6xl">
          <div className="split-grid">
            <div className="split-copy">
              <div className="eyebrow">{about.visionEyebrow}</div>
              <h2 className="section-title" style={{ marginBottom: '1.25rem' }}>
                {about.visionHeading}
              </h2>
              <p>{about.visionText}</p>
              <div style={{ marginTop: '1.5rem', display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
                <Link href="/services" className="btn-gold">
                  {about.visionCtaPrimary}
                </Link>
                <Link href="/contact" className="btn-black">
                  {about.visionCtaSecondary}
                </Link>
              </div>
            </div>
            <div className="split-photo">
              <img src={about.visionImage} alt={about.visionHeading} />
            </div>
          </div>
        </div>
      </section>

      {/* Pre-Footer CTA */}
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
