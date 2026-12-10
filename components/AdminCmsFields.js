'use client';

import { useState, useEffect } from 'react';

export async function uploadImageFile(file) {
  const form = new FormData();
  form.append('file', file);
  const res = await fetch('/api/upload', { method: 'POST', body: form });
  const data = await res.json();
  if (!res.ok || !data.ok) {
    throw new Error(data.error || 'Image upload failed');
  }
  return data.url;
}

export function ImageUploadField({ label, value, onChange, onError }) {
  const [uploading, setUploading] = useState(false);

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImageFile(file);
      onChange(url);
    } catch (err) {
      if (onError) onError(err.message);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  return (
    <div style={{ gridColumn: '1 / -1' }}>
      <label className="form-label">{label}</label>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', alignItems: 'center' }}>
        {value ? (
          <img
            src={value}
            alt={label}
            style={{
              width: 54,
              height: 40,
              objectFit: 'cover',
              borderRadius: '0.45rem',
              border: '1px solid #cbd5e1',
              background: '#f8fafc'
            }}
          />
        ) : null}
        <input
          type="text"
          className="form-input"
          style={{ flex: '1 1 260px' }}
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://... or /uploads/..."
        />
        <label className="itpc-chip-btn" style={{ cursor: uploading ? 'wait' : 'pointer', whiteSpace: 'nowrap' }}>
          {uploading ? 'Uploading...' : 'Upload Image'}
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
            style={{ display: 'none' }}
            disabled={uploading}
            onChange={handleFileChange}
          />
        </label>
      </div>
    </div>
  );
}

function AcrosticEditor({ label, rows, onChange }) {
  const items = Array.isArray(rows) ? rows : [];

  function updateRow(idx, key, val) {
    const next = items.map((row, i) => (i === idx ? { ...row, [key]: val } : row));
    onChange(next);
  }

  return (
    <div style={{ gridColumn: '1 / -1' }}>
      <label className="form-label">{label}</label>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {items.map((row, idx) => (
          <div key={idx} style={{ display: 'grid', gridTemplateColumns: '1fr 2fr auto', gap: '0.5rem' }}>
            <input
              className="form-input"
              placeholder="Keyword (e.g. Integrity)"
              value={row.word || ''}
              onChange={(e) => updateRow(idx, 'word', e.target.value)}
            />
            <input
              className="form-input"
              placeholder="Subtitle / meaning"
              value={row.sub || ''}
              onChange={(e) => updateRow(idx, 'sub', e.target.value)}
            />
            <button
              type="button"
              className="itpc-chip-btn"
              onClick={() => onChange(items.filter((_, i) => i !== idx))}
            >
              Remove
            </button>
          </div>
        ))}
        <div>
          <button
            type="button"
            className="itpc-chip-btn"
            onClick={() => onChange([...items, { word: '', sub: '' }])}
          >
            + Add Acrostic Item
          </button>
        </div>
      </div>
    </div>
  );
}

export function SectionEditorCard({ title, description, contentKey, initialData, fields, onSave, onNotify }) {
  const [draft, setDraft] = useState(initialData || {});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(initialData || {});
  }, [initialData]);

  function setField(fieldKey, value) {
    setDraft((prev) => ({ ...prev, [fieldKey]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(contentKey, draft);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="admin-panel" onSubmit={handleSubmit} style={{ marginBottom: '1.25rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', marginBottom: '0.9rem', flexWrap: 'wrap' }}>
        <div>
          <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: 'var(--color-primary-deep)' }}>{title}</h3>
          {description ? (
            <p style={{ margin: '0.2rem 0 0', fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>{description}</p>
          ) : null}
        </div>
        <button type="submit" className="btn-gold" disabled={saving}>
          {saving ? 'Saving...' : 'Save Section'}
        </button>
      </div>

      <div className="form-grid-2">
        {fields.map((field) => {
          const val = draft[field.key];
          if (field.type === 'image') {
            return (
              <ImageUploadField
                key={field.key}
                label={field.label}
                value={val}
                onChange={(url) => setField(field.key, url)}
                onError={(msg) => onNotify('error', msg)}
              />
            );
          }

          if (field.type === 'acrostic') {
            return (
              <AcrosticEditor
                key={field.key}
                label={field.label}
                rows={val}
                onChange={(next) => setField(field.key, next)}
              />
            );
          }

          if (field.type === 'lines') {
            const textVal = Array.isArray(val) ? val.join('\n') : '';
            return (
              <div key={field.key} style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">{field.label} (one per line)</label>
                <textarea
                  className="form-textarea"
                  style={{ minHeight: '95px' }}
                  value={textVal}
                  onChange={(e) =>
                    setField(
                      field.key,
                      e.target.value
                        .split('\n')
                        .map((s) => s.trim())
                        .filter(Boolean)
                    )
                  }
                />
              </div>
            );
          }

          if (field.type === 'textarea') {
            return (
              <div key={field.key} style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">{field.label}</label>
                <textarea
                  className="form-textarea"
                  style={{ minHeight: '84px' }}
                  value={val || ''}
                  onChange={(e) => setField(field.key, e.target.value)}
                />
              </div>
            );
          }

          return (
            <div key={field.key} style={field.full ? { gridColumn: '1 / -1' } : undefined}>
              <label className="form-label">{field.label}</label>
              <input
                type="text"
                className="form-input"
                value={val || ''}
                onChange={(e) => setField(field.key, e.target.value)}
              />
            </div>
          );
        })}
      </div>
    </form>
  );
}
