'use client';

import { useState } from 'react';

const LOCATIONS = [
  {
    label: 'Head Office: Abu Hail, Deira',
    query: 'Abu+Hail+Deira+Dubai+United+Arab+Emirates'
  },
  {
    label: 'Consultation Desk: Le Solarium',
    query: 'Le+Solarium+Dubai+United+Arab+Emirates'
  }
];

export default function LocationMapCard({ company, mapHeading = 'Location Map', mapSubtitle = 'Find ITPC offices in Dubai, UAE' }) {
  const [activeLoc, setActiveLoc] = useState(LOCATIONS[0]);

  return (
    <div id="location-map-card" className="contact-card-clean">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.5rem',
          marginBottom: '0.75rem'
        }}
      >
        <div>
          <h2>{mapHeading}</h2>
          <p className="contact-card-sub" style={{ marginBottom: 0 }}>
            {mapSubtitle}
          </p>
        </div>
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${activeLoc.query}`}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            fontSize: '0.78rem',
            fontWeight: 700,
            background: 'var(--color-primary)',
            color: 'var(--color-white)',
            padding: '0.35rem 0.85rem',
            borderRadius: '9999px'
          }}
        >
          Google Maps &rarr;
        </a>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.9rem' }}>
        {LOCATIONS.map((loc) => {
          const isSelected = loc.query === activeLoc.query;
          return (
            <button
              key={loc.query}
              type="button"
              className="itpc-chip-btn"
              onClick={() => setActiveLoc(loc)}
              style={isSelected ? { background: 'var(--color-primary)', color: 'var(--color-white)' } : undefined}
            >
              {loc.label}
            </button>
          );
        })}
      </div>

      <iframe
        id="itpc-location-map"
        title="Integrated Team Pest Control Dubai Location Map"
        src={`https://maps.google.com/maps?q=${activeLoc.query}&t=&z=14&ie=UTF8&iwloc=&output=embed`}
        width="100%"
        height="360"
        style={{
          border: '1px solid var(--color-silver-border)',
          borderRadius: '0.85rem',
          display: 'block',
          background: 'var(--color-silver-bg)',
          flexGrow: 1
        }}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />

      <div className="contact-map-meta">
        <div>
          <strong>Head Office:</strong> {company.headOffice}
        </div>
        <div>
          <strong>Initial Consultation Desk (15 min):</strong> {company.consultationDesk}
        </div>
      </div>
    </div>
  );
}
