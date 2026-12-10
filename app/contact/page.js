import Link from 'next/link';
import CallbackForm from '@/components/CallbackForm';
import LocationMapCard from '@/components/LocationMapCard';
import { getSiteContent } from '@/lib/db';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Contact Us | Integrated Team Pest Control',
  description:
    'Contact Integrated Team Pest Control (ITPC) in Abu Hail, Deira, Dubai, UAE. Call +971 4 3300 951 or request a quick callback.'
};

export default async function ContactPage() {
  const { company, contact_page, home_sections } = await getSiteContent();

  return (
    <main>
      {/* Section 1: Clean Header + 4 Quick Contact Cards */}
      <section className="contact-hero-clean">
        <div className="container-6xl">
          <div className="contact-hero-head">
            <div className="eyebrow">{contact_page.eyebrow}</div>
            <h1>{contact_page.heading}</h1>
            <p>{contact_page.subtitle}</p>
          </div>

          <div className="contact-quick-grid">
            <a href={company.phoneHref} className="contact-quick-card">
              <div className="contact-quick-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
                </svg>
              </div>
              <div>
                <h3>{contact_page.callLabel}</h3>
                <p style={{ fontWeight: 700, color: 'var(--color-primary)' }}>{company.phone}</p>
                <p>{contact_page.callSub}</p>
              </div>
            </a>

            <a href={company.whatsappHref} target="_blank" rel="noopener noreferrer" className="contact-quick-card">
              <div className="contact-quick-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                </svg>
              </div>
              <div>
                <h3>{contact_page.whatsappLabel}</h3>
                <p style={{ fontWeight: 700, color: 'var(--color-primary)' }}>{company.whatsapp}</p>
                <p>{contact_page.whatsappSub}</p>
              </div>
            </a>

            <div className="contact-quick-card">
              <div className="contact-quick-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                  <path d="M22 6l-10 7L2 6" />
                </svg>
              </div>
              <div>
                <h3>{contact_page.emailLabel}</h3>
                <a href={`mailto:${company.salesEmail}?subject=Web%20Enquiry`} style={{ fontWeight: 600, color: 'var(--color-primary)' }}>
                  {company.salesEmail}
                </a>
                <a href={`mailto:${company.operationsEmail}`}>{company.operationsEmail}</a>
              </div>
            </div>

            <a href="#location-map-card" className="contact-quick-card">
              <div className="contact-quick-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
              </div>
              <div>
                <h3>{contact_page.officeLabel}</h3>
                <p>{contact_page.officeLine1}</p>
                <p>{contact_page.officeLine2}</p>
              </div>
            </a>
          </div>
        </div>
      </section>

      {/* Section 2: Clean 2-Column Callback Form & Interactive Location Map */}
      <section className="contact-main-section">
        <div className="container-6xl">
          <div className="contact-main-grid">
            <div className="contact-card-clean">
              <h2>{contact_page.formHeading}</h2>
              <p className="contact-card-sub">{contact_page.formSubtitle}</p>
              <CallbackForm submitLabel={contact_page.formSubmitLabel} salesEmail={company.salesEmail} />
            </div>

            <LocationMapCard company={company} mapHeading={contact_page.mapHeading} mapSubtitle={contact_page.mapSubtitle} />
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
              <a href={company.phoneHref} className="btn-black">
                Call Now: {company.phone}
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
