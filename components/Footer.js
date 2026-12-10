import Link from 'next/link';

export default function Footer({ company, header, footer, footerServices }) {
  const topFive = (footerServices || []).slice(0, 5);

  return (
    <footer className="site-footer">
      <div className="container-7xl">
        <div className="footer-grid">
          <div>
            <img
              src={company.footerLogoUrl}
              alt={`${company.shortName} Logo`}
              style={{
                height: '64px',
                width: 'auto',
                background: '#fff',
                padding: '6px 10px',
                borderRadius: '8px',
                marginBottom: '1rem'
              }}
            />
            <p style={{ fontSize: '0.875rem', color: 'var(--color-silver)', lineHeight: 1.6 }}>
              {footer.description}
            </p>
          </div>

          <div>
            <h3 className="footer-heading">{footer.sitemapHeading}</h3>
            <ul className="footer-list">
              <li>
                <Link href="/">{header.navHome}</Link>
              </li>
              <li>
                <Link href="/about">{header.navAbout}</Link>
              </li>
              <li>
                <Link href="/services">{header.navServices}</Link>
              </li>
              <li>
                <Link href="/contact">{header.navContact}</Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">{footer.servicesHeading}</h3>
            <ul className="footer-list">
              {topFive.map((svc) => (
                <li key={svc.slug}>
                  <Link href={`/services#${svc.slug}`}>{svc.title}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">{footer.officeHeading}</h3>
            <ul className="footer-list">
              <li>{footer.officeLine1}</li>
              <li>{footer.officeLine2}</li>
              <li>{footer.officeLine3}</li>
              <li style={{ paddingTop: '0.35rem' }}>{company.consultationDesk}</li>
            </ul>
          </div>

          <div>
            <h3 className="footer-heading">{footer.contactHeading}</h3>
            <ul className="footer-list">
              <li>
                <a href={company.phoneHref}>Tel: {company.phone}</a>
              </li>
              <li>
                <a href={company.whatsappHref} target="_blank" rel="noopener noreferrer">
                  WhatsApp: {company.whatsapp}
                </a>
              </li>
              <li>
                <a href={`mailto:${company.salesEmail}?subject=Web%20Enquiry`}>Email: {company.salesEmail}</a>
              </li>
              <li>
                <a href={`mailto:${company.operationsEmail}`}>Email: {company.operationsEmail}</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>{footer.copyrightText}</span>
          <a href={company.creditUrl} target="_blank" rel="noopener noreferrer" className="footer-credit-link">
            {company.creditLabel} <strong>{company.creditName}</strong>
          </a>
        </div>
      </div>
    </footer>
  );
}
