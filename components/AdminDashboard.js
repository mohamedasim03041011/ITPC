'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { SectionEditorCard } from './AdminCmsFields';
import AdminListsManager from './AdminListsManager';

const PAGE_TABS = [
  ['home', 'Home Page'],
  ['about', 'About Us Page'],
  ['services_page', 'Service Page'],
  ['contact_page', 'Contact Page'],
  ['header_footer', 'Header & Footer'],
  ['lists', 'Repeatable Lists'],
  ['inquiries', 'Contact Inquiries']
];

const SECTION_SCHEMAS = {
  home: [
    {
      title: 'Hero Banner',
      description: 'Top hero headline, rating widget, button link, and background image.',
      contentKey: 'hero',
      fields: [
        { key: 'breadcrumb', label: 'Breadcrumb Tag' },
        { key: 'title', label: 'Hero Title', full: true },
        { key: 'subtitle', label: 'Hero Subtitle', type: 'textarea' },
        { key: 'ctaText', label: 'CTA Button Label' },
        { key: 'ctaHref', label: 'CTA Button Link' },
        { key: 'ratingScore', label: 'Rating Score' },
        { key: 'ratingLabel', label: 'Rating Label' },
        { key: 'backgroundImage', label: 'Hero Background Image', type: 'image' }
      ]
    },
    {
      title: 'Callback Banner ("Spot a Pest? Let’s Clear It Today.")',
      description: 'Banner image, pest chips, headline, and submit button text.',
      contentKey: 'callbackBanner',
      fields: [
        { key: 'pill', label: 'Eyebrow Pill' },
        { key: 'submitLabel', label: 'Submit Button Label' },
        { key: 'title', label: 'Banner Title', full: true },
        { key: 'subtitle', label: 'Banner Subtitle', type: 'textarea' },
        { key: 'chips', label: 'Pest Option Chips', type: 'lines' },
        { key: 'imageUrl', label: 'Banner Header Image', type: 'image' }
      ]
    },
    {
      title: 'Home Section Headings & Pre-Footer CTA',
      description: 'Titles, eyebrows, and labels across every section on the Home page.',
      contentKey: 'home_sections',
      fields: [
        { key: 'marqueeCaption', label: 'Client Marquee Caption', full: true },
        { key: 'solutionsEyebrow', label: 'Solutions Eyebrow' },
        { key: 'solutionsHeading', label: 'Solutions Heading' },
        { key: 'solutionsSubtitle', label: 'Solutions Subtitle', type: 'textarea' },
        { key: 'valuesEyebrow', label: 'Values Eyebrow' },
        { key: 'valuesHeading', label: 'Values Heading' },
        { key: 'valuesSubtitle', label: 'Values Subtitle', type: 'textarea' },
        { key: 'videoEyebrow', label: 'Video Eyebrow' },
        { key: 'videoHeading', label: 'Video Heading' },
        { key: 'videoDescription', label: 'Video Description', type: 'textarea' },
        { key: 'videoCtaText', label: 'Video Button Text' },
        { key: 'servicesEyebrow', label: 'Services Grid Eyebrow' },
        { key: 'servicesHeading', label: 'Services Grid Heading' },
        { key: 'prefooterHeading', label: 'Pre-Footer Heading', full: true },
        { key: 'prefooterCtaText', label: 'Pre-Footer Button Label' },
        { key: 'prefooterCtaHref', label: 'Pre-Footer Button Link' }
      ]
    },
    {
      title: 'Dubai Standards Strip',
      contentKey: 'standards',
      fields: [
        { key: 'title', label: 'Title', full: true },
        { key: 'description', label: 'Description', type: 'textarea' },
        { key: 'isoBadge', label: 'ISO Badge URL / Image', type: 'image' },
        { key: 'municipalityBadge', label: 'Dubai Municipality Badge URL / Image', type: 'image' }
      ]
    },
    {
      title: 'Home About Preview Section',
      description: 'Preview copy and image shown in the About section on Home.',
      contentKey: 'about',
      fields: [
        { key: 'homeEyebrow', label: 'Eyebrow' },
        { key: 'homeCtaText', label: 'CTA Button Label' },
        { key: 'homeHeading', label: 'Heading', full: true },
        { key: 'homeParagraph1', label: 'Paragraph 1', type: 'textarea' },
        { key: 'homeParagraph2', label: 'Paragraph 2', type: 'textarea' },
        { key: 'homeImage', label: 'Home About Photo', type: 'image' }
      ]
    },
    {
      title: 'Home Showcase Video Media',
      contentKey: 'values',
      fields: [
        { key: 'videoUrl', label: 'MP4 Video URL', full: true },
        { key: 'videoPoster', label: 'Video Poster Image', type: 'image' }
      ]
    }
  ],
  about: [
    {
      title: 'About Us Page — Hero, Story & Acrostic',
      description: 'All copy, ITPC acrostic breakdown, checklist, mission, vision, and imagery for /about.',
      contentKey: 'about',
      fields: [
        { key: 'heroEyebrow', label: 'Hero Eyebrow' },
        { key: 'heroCtaSecondary', label: 'Secondary CTA Label' },
        { key: 'heroTitle', label: 'Hero Title', full: true },
        { key: 'heroSubtitle', label: 'Hero Subtitle', type: 'textarea' },
        { key: 'heroImage', label: 'Hero Team Image', type: 'image' },
        { key: 'storyEyebrow', label: 'Story Eyebrow' },
        { key: 'storyHeading', label: 'Story Heading' },
        { key: 'acrosticHeading', label: 'Acrostic Heading', full: true },
        { key: 'acrostic', label: 'Acrostic Rows (I-T-P-C)', type: 'acrostic' },
        { key: 'whyEyebrow', label: 'Why Section Eyebrow' },
        { key: 'whyHeading', label: 'Why Section Heading' },
        { key: 'publicHealthParagraph', label: 'Public Health Paragraph', type: 'textarea' },
        { key: 'trustChecklist', label: 'Why Clients Trust ITPC Checklist', type: 'lines' },
        { key: 'missionEyebrow', label: 'Mission Eyebrow' },
        { key: 'missionHeading', label: 'Mission Heading' },
        { key: 'missionParagraphs', label: 'Mission Paragraphs', type: 'lines' },
        { key: 'missionImage', label: 'Mission Section Image', type: 'image' },
        { key: 'visionEyebrow', label: 'Vision Eyebrow' },
        { key: 'visionHeading', label: 'Vision Heading' },
        { key: 'visionText', label: 'Vision Statement', type: 'textarea' },
        { key: 'visionCtaPrimary', label: 'Vision Primary Button' },
        { key: 'visionCtaSecondary', label: 'Vision Secondary Button' },
        { key: 'visionImage', label: 'Vision Section Image', type: 'image' }
      ]
    }
  ],
  services_page: [
    {
      title: 'Service Page Content (/services)',
      description: 'Hero, overview, standard block, detailed cards header, programs block, and CTA banner.',
      contentKey: 'servicesPage',
      fields: [
        { key: 'heroEyebrow', label: 'Hero Eyebrow' },
        { key: 'heroCtaText', label: 'Hero CTA Button Label' },
        { key: 'heroTitle', label: 'Hero Title', full: true },
        { key: 'heroSubtitle', label: 'Hero Subtitle', type: 'textarea' },
        { key: 'heroImage', label: 'Hero Image', type: 'image' },
        { key: 'introEyebrow', label: 'Overview Eyebrow' },
        { key: 'introCtaText', label: 'Overview CTA Label' },
        { key: 'introHeading', label: 'Overview Heading', full: true },
        { key: 'introParagraph1', label: 'Overview Paragraph 1', type: 'textarea' },
        { key: 'introParagraph2', label: 'Overview Paragraph 2', type: 'textarea' },
        { key: 'introImage', label: 'Overview Image', type: 'image' },
        { key: 'standardTitle', label: 'Standards Card Title', full: true },
        { key: 'standardDescription', label: 'Standards Card Description', type: 'textarea' },
        { key: 'gridEyebrow', label: 'Services Grid Eyebrow' },
        { key: 'gridHeading', label: 'Services Grid Heading' },
        { key: 'gridSubtitle', label: 'Services Grid Subtitle', type: 'textarea' },
        { key: 'programsEyebrow', label: 'Programs Eyebrow' },
        { key: 'programsHeading', label: 'Programs Heading' },
        { key: 'programsCtaText', label: 'Programs CTA Label', full: true },
        { key: 'programsImage', label: 'Programs Image', type: 'image' },
        { key: 'bottomCtaEyebrow', label: 'Bottom CTA Eyebrow' },
        { key: 'bottomCtaHeading', label: 'Bottom CTA Heading' },
        { key: 'bottomCtaText', label: 'Bottom CTA Description', type: 'textarea' },
        { key: 'bottomCtaButton', label: 'Bottom CTA Button Label' }
      ]
    }
  ],
  contact_page: [
    {
      title: 'Contact Page Headings & Direct Channels (/contact)',
      description: 'Titles, channel labels, form heading, and Dubai Location Map card headers.',
      contentKey: 'contact_page',
      fields: [
        { key: 'eyebrow', label: 'Page Eyebrow' },
        { key: 'heading', label: 'Page Heading' },
        { key: 'subtitle', label: 'Page Subtitle', type: 'textarea' },
        { key: 'callLabel', label: 'Call Card Title' },
        { key: 'callSub', label: 'Call Card Subtitle' },
        { key: 'whatsappLabel', label: 'WhatsApp Card Title' },
        { key: 'whatsappSub', label: 'WhatsApp Card Subtitle' },
        { key: 'emailLabel', label: 'Email Card Title' },
        { key: 'officeLabel', label: 'Office Card Title' },
        { key: 'officeLine1', label: 'Office Line 1' },
        { key: 'officeLine2', label: 'Office Line 2' },
        { key: 'formHeading', label: 'Form Heading', full: true },
        { key: 'formSubtitle', label: 'Form Subtitle', type: 'textarea' },
        { key: 'formSubmitLabel', label: 'Form Submit Button Label', full: true },
        { key: 'mapHeading', label: 'Map Section Heading' },
        { key: 'mapSubtitle', label: 'Map Section Subtitle' }
      ]
    }
  ],
  header_footer: [
    {
      title: 'Top Header Navigation & Wordmark',
      contentKey: 'global_header',
      fields: [
        { key: 'wordmarkTop', label: 'Wordmark Top' },
        { key: 'wordmarkBottom', label: 'Wordmark Bottom' },
        { key: 'navHome', label: 'Home Link Label' },
        { key: 'navAbout', label: 'About Us Link Label' },
        { key: 'navServices', label: 'Service Link Label' },
        { key: 'navContact', label: 'Contact Link Label' },
        { key: 'ctaLabel', label: 'Top CTA Label' },
        { key: 'ctaHref', label: 'Top CTA Link' },
        { key: 'emailPrefix', label: 'Email Utility Prefix' },
        { key: 'portalLabel', label: 'Admin / Portal Link Label' }
      ]
    },
    {
      title: 'Footer Column Headings, Office & Copyright',
      contentKey: 'global_footer',
      fields: [
        { key: 'description', label: 'Footer Brand Summary', type: 'textarea' },
        { key: 'sitemapHeading', label: 'Sitemap Heading' },
        { key: 'servicesHeading', label: 'Services Heading' },
        { key: 'officeHeading', label: 'Office Heading' },
        { key: 'contactHeading', label: 'Contact Heading' },
        { key: 'officeLine1', label: 'Office Line 1' },
        { key: 'officeLine2', label: 'Office Line 2' },
        { key: 'officeLine3', label: 'Office Line 3', full: true },
        { key: 'copyrightText', label: 'Copyright Notice', full: true }
      ]
    },
    {
      title: 'Company Contact, Logos & Partner Credit',
      description: 'Global phone, WhatsApp, emails, brand logos, and managed-by credit link.',
      contentKey: 'company',
      fields: [
        { key: 'brandName', label: 'Full Brand Name' },
        { key: 'shortName', label: 'Short Name' },
        { key: 'tagline', label: 'Tagline', full: true },
        { key: 'phone', label: 'Display Phone' },
        { key: 'phoneHref', label: 'Phone Link (tel:...)' },
        { key: 'whatsapp', label: 'Display WhatsApp' },
        { key: 'whatsappHref', label: 'WhatsApp URL' },
        { key: 'salesEmail', label: 'Sales Email' },
        { key: 'operationsEmail', label: 'Operations Email' },
        { key: 'headOffice', label: 'Head Office Address' },
        { key: 'consultationDesk', label: 'Consultation Desk Address' },
        { key: 'creditLabel', label: 'Footer Credit Prefix' },
        { key: 'creditName', label: 'Footer Credit Company Name' },
        { key: 'creditUrl', label: 'Footer Credit Website URL', full: true },
        { key: 'logoUrl', label: 'Header Logo Image', type: 'image' },
        { key: 'footerLogoUrl', label: 'Footer Logo Image', type: 'image' }
      ]
    }
  ]
};

export default function AdminDashboard({
  user,
  initialContent,
  initialServices,
  initialSolutions,
  initialValues,
  initialTrustItems,
  initialLogos,
  initialSubmissions
}) {
  const router = useRouter();
  const [tab, setTab] = useState('home');
  const [content, setContent] = useState(initialContent);
  const [services, setServices] = useState(initialServices);
  const [solutions, setSolutions] = useState(initialSolutions);
  const [values, setValues] = useState(initialValues);
  const [trustItems, setTrustItems] = useState(initialTrustItems);
  const [clientLogos, setClientLogos] = useState(initialLogos);
  const [submissions, setSubmissions] = useState(initialSubmissions);
  const [notice, setNotice] = useState(null);

  function notify(type, message) {
    setNotice({ type, message });
  }

  async function refreshAllCmsData() {
    const res = await fetch('/api/content', { cache: 'no-store' });
    const data = await res.json();
    if (res.ok && data.ok) {
      setContent(data.content);
      setServices(data.services || []);
      setSolutions(data.solutions || []);
      setValues(data.values || []);
      setTrustItems(data.trustItems || []);
      setClientLogos(data.clientLogos || []);
      router.refresh();
    }
  }

  async function saveSection(key, value) {
    const res = await fetch('/api/content', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key, value })
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      notify('error', data.error || 'Could not save section.');
      return;
    }
    setContent((prev) => ({ ...prev, [key]: value }));
    notify('success', `Saved "${key}" changes to website.db — live site updated immediately.`);
    router.refresh();
  }

  async function updateSubmissionStatus(id, status) {
    const res = await fetch(`/api/contact/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    if (res.ok) {
      setSubmissions((prev) => prev.map((s) => (s.id === id ? { ...s, status } : s)));
      notify('success', 'Inquiry status updated.');
    }
  }

  async function deleteSubmission(id) {
    const res = await fetch(`/api/contact/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setSubmissions((prev) => prev.filter((s) => s.id !== id));
      notify('success', 'Inquiry deleted.');
    }
  }

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.refresh();
  }

  const activeSections = SECTION_SCHEMAS[tab];

  return (
    <div className="admin-shell">
      <div className="admin-topbar">
        <div>
          <span className="eyebrow">ITPC DYNAMIC CMS ADMIN</span>
          <h1 style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--color-primary-deep)' }}>
            Website Content Manager
          </h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.88rem' }}>
            Signed in as <strong>{user.name}</strong> ({user.email}) &bull; Role:{' '}
            <strong style={{ color: 'var(--color-primary)' }}>{user.role.toUpperCase()}</strong>
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <Link href="/" className="btn-black">
            View Live Website
          </Link>
          <button type="button" className="itpc-chip-btn" onClick={handleLogout}>
            Sign Out
          </button>
        </div>
      </div>

      <div className="admin-tabs">
        {PAGE_TABS.map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={`itpc-chip-btn${tab === id ? ' active' : ''}`}
            onClick={() => {
              setTab(id);
              setNotice(null);
            }}
          >
            {id === 'inquiries' ? `${label} (${submissions.length})` : label}
          </button>
        ))}
      </div>

      {notice ? (
        <div className={`form-status ${notice.type}`} role="status" style={{ marginBottom: '1rem' }}>
          {notice.message}
        </div>
      ) : null}

      {activeSections
        ? activeSections.map((section, index) => (
            <SectionEditorCard
              key={`${tab}-${section.contentKey}-${index}`}
              title={section.title}
              description={section.description}
              contentKey={section.contentKey}
              initialData={content[section.contentKey]}
              fields={section.fields}
              onSave={saveSection}
              onNotify={notify}
            />
          ))
        : null}

      {tab === 'lists' ? (
        <AdminListsManager
          services={services}
          solutions={solutions}
          values={values}
          trustItems={trustItems}
          clientLogos={clientLogos}
          onRefresh={refreshAllCmsData}
          onNotify={notify}
        />
      ) : null}

      {tab === 'inquiries' ? (
        <div className="admin-panel">
          <h3 style={{ marginBottom: '0.9rem', fontWeight: 800 }}>Customer Callback & Inspection Inquiries</h3>
          {submissions.length === 0 ? (
            <p style={{ color: 'var(--color-text-muted)' }}>No customer inquiries submitted yet.</p>
          ) : (
            submissions.map((item) => (
              <div key={item.id} className="admin-list-item">
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <strong>{item.name}</strong>
                    <span className={`badge-status ${item.status}`}>{item.status}</span>
                    {item.source ? <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>via {item.source}</span> : null}
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--color-text-body)', marginTop: '0.25rem' }}>
                    Phone: <strong>{item.phone}</strong> {item.email ? `• Email: ${item.email}` : ''}{' '}
                    {item.service_type ? `• Service: ${item.service_type}` : ''}
                  </div>
                  {item.pests && item.pests.length > 0 ? (
                    <div style={{ fontSize: '0.8rem', color: 'var(--color-primary)', marginTop: '0.25rem' }}>
                      Pests: {item.pests.join(', ')}
                    </div>
                  ) : null}
                  {item.message ? (
                    <div style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>{item.message}</div>
                  ) : null}
                </div>

                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                  <select
                    className="form-input"
                    style={{ width: 'auto', padding: '0.35rem 0.65rem' }}
                    value={item.status}
                    onChange={(e) => updateSubmissionStatus(item.id, e.target.value)}
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="resolved">Resolved</option>
                  </select>
                  <button type="button" className="itpc-chip-btn" style={{ color: '#b91c1c' }} onClick={() => deleteSubmission(item.id)}>
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      ) : null}
    </div>
  );
}
