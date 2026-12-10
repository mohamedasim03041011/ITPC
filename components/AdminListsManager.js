'use client';

import { useState } from 'react';
import { ImageUploadField } from './AdminCmsFields';

function ReorderDeleteControls({ onUp, onDown, onDelete, canUp, canDown }) {
  return (
    <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
      <button type="button" className="itpc-chip-btn" onClick={onUp} disabled={!canUp} title="Move Up">
        ↑
      </button>
      <button type="button" className="itpc-chip-btn" onClick={onDown} disabled={!canDown} title="Move Down">
        ↓
      </button>
      <button type="button" className="itpc-chip-btn" style={{ color: '#b91c1c' }} onClick={onDelete}>
        Delete
      </button>
    </div>
  );
}

function ServicesListTab({ items, onRefresh, onNotify }) {
  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState(null);
  const [newItem, setNewItem] = useState({
    title: '',
    short_desc: '',
    full_desc: '',
    highlights: '',
    image_url: ''
  });

  async function handleCreate(e) {
    e.preventDefault();
    const res = await fetch('/api/services', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...newItem,
        highlights: newItem.highlights.split('\n').map((s) => s.trim()).filter(Boolean)
      })
    });
    const data = await res.json();
    if (!res.ok || !data.ok) return onNotify('error', data.error || 'Could not add service.');
    setNewItem({ title: '', short_desc: '', full_desc: '', highlights: '', image_url: '' });
    onNotify('success', 'Service added live.');
    onRefresh();
  }

  async function handleSaveEdit(id) {
    const res = await fetch(`/api/services/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: editDraft.title,
        short_desc: editDraft.short_desc,
        full_desc: editDraft.full_desc,
        highlights: String(editDraft.highlightsText || '')
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        image_url: editDraft.image_url
      })
    });
    if (!res.ok) return onNotify('error', 'Failed to update service.');
    setEditingId(null);
    onNotify('success', 'Service saved.');
    onRefresh();
  }

  async function handleMove(id, direction) {
    await fetch(`/api/services/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ direction })
    });
    onRefresh();
  }

  async function handleDelete(id) {
    await fetch(`/api/services/${id}`, { method: 'DELETE' });
    onNotify('success', 'Service deleted.');
    onRefresh();
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <form className="admin-panel" onSubmit={handleCreate}>
        <h3 style={{ marginBottom: '0.85rem', fontWeight: 800 }}>Add New Pest Control Service</h3>
        <div className="form-grid-2">
          <div style={{ gridColumn: '1 / -1' }}>
            <label className="form-label">Service Title *</label>
            <input
              className="form-input"
              required
              value={newItem.title}
              onChange={(e) => setNewItem((p) => ({ ...p, title: e.target.value }))}
            />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label className="form-label">Home Summary *</label>
            <textarea
              className="form-textarea"
              required
              value={newItem.short_desc}
              onChange={(e) => setNewItem((p) => ({ ...p, short_desc: e.target.value }))}
            />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label className="form-label">Full Description (/services) *</label>
            <textarea
              className="form-textarea"
              required
              value={newItem.full_desc}
              onChange={(e) => setNewItem((p) => ({ ...p, full_desc: e.target.value }))}
            />
          </div>
          <div style={{ gridColumn: '1 / -1' }}>
            <label className="form-label">Highlights (one per line)</label>
            <textarea
              className="form-textarea"
              value={newItem.highlights}
              onChange={(e) => setNewItem((p) => ({ ...p, highlights: e.target.value }))}
            />
          </div>
          <ImageUploadField
            label="Service Image"
            value={newItem.image_url}
            onChange={(url) => setNewItem((p) => ({ ...p, image_url: url }))}
            onError={(msg) => onNotify('error', msg)}
          />
        </div>
        <button type="submit" className="btn-gold" style={{ marginTop: '0.85rem' }}>
          + Add Service
        </button>
      </form>

      <div className="admin-panel">
        <h3 style={{ marginBottom: '0.85rem', fontWeight: 800 }}>Existing Services ({items.length})</h3>
        {items.map((svc, idx) => (
          <div key={svc.id} className="admin-list-item" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                {svc.image_url ? (
                  <img src={svc.image_url} alt={svc.title} style={{ width: 52, height: 38, objectFit: 'cover', borderRadius: '0.4rem' }} />
                ) : null}
                <div>
                  <strong>{svc.title}</strong>
                  <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>{svc.short_desc}</div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="itpc-chip-btn"
                  onClick={() => {
                    if (editingId === svc.id) {
                      setEditingId(null);
                    } else {
                      setEditingId(svc.id);
                      setEditDraft({
                        title: svc.title,
                        short_desc: svc.short_desc,
                        full_desc: svc.full_desc,
                        highlightsText: (svc.highlights || []).join('\n'),
                        image_url: svc.image_url
                      });
                    }
                  }}
                >
                  {editingId === svc.id ? 'Cancel' : 'Edit'}
                </button>
                <ReorderDeleteControls
                  canUp={idx > 0}
                  canDown={idx < items.length - 1}
                  onUp={() => handleMove(svc.id, 'up')}
                  onDown={() => handleMove(svc.id, 'down')}
                  onDelete={() => handleDelete(svc.id)}
                />
              </div>
            </div>

            {editingId === svc.id && editDraft ? (
              <div className="form-grid-2" style={{ marginTop: '0.9rem', paddingTop: '0.9rem', borderTop: '1px solid #e2e8f0' }}>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label className="form-label">Title</label>
                  <input
                    className="form-input"
                    value={editDraft.title}
                    onChange={(e) => setEditDraft((p) => ({ ...p, title: e.target.value }))}
                  />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label className="form-label">Short Description</label>
                  <textarea
                    className="form-textarea"
                    value={editDraft.short_desc}
                    onChange={(e) => setEditDraft((p) => ({ ...p, short_desc: e.target.value }))}
                  />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label className="form-label">Full Description</label>
                  <textarea
                    className="form-textarea"
                    value={editDraft.full_desc}
                    onChange={(e) => setEditDraft((p) => ({ ...p, full_desc: e.target.value }))}
                  />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label className="form-label">Highlights (one per line)</label>
                  <textarea
                    className="form-textarea"
                    value={editDraft.highlightsText}
                    onChange={(e) => setEditDraft((p) => ({ ...p, highlightsText: e.target.value }))}
                  />
                </div>
                <ImageUploadField
                  label="Service Image"
                  value={editDraft.image_url}
                  onChange={(url) => setEditDraft((p) => ({ ...p, image_url: url }))}
                  onError={(msg) => onNotify('error', msg)}
                />
                <div style={{ gridColumn: '1 / -1' }}>
                  <button type="button" className="btn-gold" onClick={() => handleSaveEdit(svc.id)}>
                    Save Service
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}

function GenericListTab({ table, title, items, emptyItem, renderFields, getSummary, onRefresh, onNotify }) {
  const [newItem, setNewItem] = useState(emptyItem);
  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState(null);

  async function handleCreate(e) {
    e.preventDefault();
    const res = await fetch('/api/lists', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ table, item: newItem })
    });
    const data = await res.json();
    if (!res.ok || !data.ok) return onNotify('error', data.error || 'Could not add item.');
    setNewItem(emptyItem);
    onNotify('success', `${title} item added.`);
    onRefresh();
  }

  async function handleSaveEdit(id) {
    const res = await fetch(`/api/lists/${table}/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editDraft)
    });
    if (!res.ok) return onNotify('error', 'Failed to update item.');
    setEditingId(null);
    onNotify('success', `${title} item saved.`);
    onRefresh();
  }

  async function handleMove(id, direction) {
    await fetch(`/api/lists/${table}/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ direction })
    });
    onRefresh();
  }

  async function handleDelete(id) {
    await fetch(`/api/lists/${table}/${id}`, { method: 'DELETE' });
    onNotify('success', `${title} item deleted.`);
    onRefresh();
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <form className="admin-panel" onSubmit={handleCreate}>
        <h3 style={{ marginBottom: '0.85rem', fontWeight: 800 }}>Add {title} Item</h3>
        <div className="form-grid-2">{renderFields(newItem, setNewItem)}</div>
        <button type="submit" className="btn-gold" style={{ marginTop: '0.85rem' }}>
          + Add Item
        </button>
      </form>

      <div className="admin-panel">
        <h3 style={{ marginBottom: '0.85rem', fontWeight: 800 }}>{title} ({items.length})</h3>
        {items.map((item, idx) => {
          const summary = getSummary(item);
          return (
            <div key={item.id} className="admin-list-item" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  {summary.thumb ? (
                    <img src={summary.thumb} alt={summary.title} style={{ width: 48, height: 36, objectFit: 'contain', borderRadius: '0.4rem', background: '#f8fafc' }} />
                  ) : null}
                  <div>
                    <strong>{summary.title}</strong>
                    {summary.subtitle ? (
                      <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>{summary.subtitle}</div>
                    ) : null}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="itpc-chip-btn"
                    onClick={() => {
                      if (editingId === item.id) {
                        setEditingId(null);
                      } else {
                        setEditingId(item.id);
                        setEditDraft({ ...item });
                      }
                    }}
                  >
                    {editingId === item.id ? 'Cancel' : 'Edit'}
                  </button>
                  <ReorderDeleteControls
                    canUp={idx > 0}
                    canDown={idx < items.length - 1}
                    onUp={() => handleMove(item.id, 'up')}
                    onDown={() => handleMove(item.id, 'down')}
                    onDelete={() => handleDelete(item.id)}
                  />
                </div>
              </div>

              {editingId === item.id && editDraft ? (
                <div style={{ marginTop: '0.9rem', paddingTop: '0.9rem', borderTop: '1px solid #e2e8f0' }}>
                  <div className="form-grid-2">{renderFields(editDraft, setEditDraft)}</div>
                  <button type="button" className="btn-gold" style={{ marginTop: '0.75rem' }} onClick={() => handleSaveEdit(item.id)}>
                    Save Changes
                  </button>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function AdminListsManager({
  services,
  solutions,
  values,
  trustItems,
  clientLogos,
  onRefresh,
  onNotify
}) {
  const [subTab, setSubTab] = useState('services');

  const subTabs = [
    ['services', `Services (${services.length})`],
    ['solutions', `Solutions (${solutions.length})`],
    ['values', `Values (${values.length})`],
    ['trust', `Trust Badges (${trustItems.length})`],
    ['logos', `Client Logos (${clientLogos.length})`]
  ];

  return (
    <div>
      <div className="admin-tabs" style={{ marginBottom: '1rem' }}>
        {subTabs.map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={`itpc-chip-btn${subTab === id ? ' active' : ''}`}
            onClick={() => setSubTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {subTab === 'services' ? (
        <ServicesListTab items={services} onRefresh={onRefresh} onNotify={onNotify} />
      ) : null}

      {subTab === 'solutions' ? (
        <GenericListTab
          table="solutions"
          title="Sector Solutions"
          items={solutions}
          emptyItem={{ title: '', description: '', bullets: [], cta_label: 'Know More', cta_href: '/services', image_url: '' }}
          onRefresh={onRefresh}
          onNotify={onNotify}
          getSummary={(item) => ({ title: item.title, subtitle: item.description, thumb: item.image_url })}
          renderFields={(item, setItem) => (
            <>
              <div>
                <label className="form-label">Title *</label>
                <input className="form-input" value={item.title || ''} onChange={(e) => setItem((p) => ({ ...p, title: e.target.value }))} />
              </div>
              <div>
                <label className="form-label">Button Label</label>
                <input className="form-input" value={item.cta_label || ''} onChange={(e) => setItem((p) => ({ ...p, cta_label: e.target.value }))} />
              </div>
              <div>
                <label className="form-label">Button Link</label>
                <input className="form-input" value={item.cta_href || ''} onChange={(e) => setItem((p) => ({ ...p, cta_href: e.target.value }))} />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Description</label>
                <textarea className="form-textarea" value={item.description || ''} onChange={(e) => setItem((p) => ({ ...p, description: e.target.value }))} />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Bullets (one per line)</label>
                <textarea
                  className="form-textarea"
                  value={Array.isArray(item.bullets) ? item.bullets.join('\n') : ''}
                  onChange={(e) =>
                    setItem((p) => ({
                      ...p,
                      bullets: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean)
                    }))
                  }
                />
              </div>
              <ImageUploadField
                label="Card Image"
                value={item.image_url}
                onChange={(url) => setItem((p) => ({ ...p, image_url: url }))}
                onError={(msg) => onNotify('error', msg)}
              />
            </>
          )}
        />
      ) : null}

      {subTab === 'values' ? (
        <GenericListTab
          table="company_values"
          title="Company Values"
          items={values}
          emptyItem={{ title: '', description: '', icon_url: '' }}
          onRefresh={onRefresh}
          onNotify={onNotify}
          getSummary={(item) => ({ title: item.title, subtitle: item.description, thumb: item.icon_url })}
          renderFields={(item, setItem) => (
            <>
              <div style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Title *</label>
                <input className="form-input" value={item.title || ''} onChange={(e) => setItem((p) => ({ ...p, title: e.target.value }))} />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Description</label>
                <textarea className="form-textarea" value={item.description || ''} onChange={(e) => setItem((p) => ({ ...p, description: e.target.value }))} />
              </div>
              <ImageUploadField
                label="Icon Image"
                value={item.icon_url}
                onChange={(url) => setItem((p) => ({ ...p, icon_url: url }))}
                onError={(msg) => onNotify('error', msg)}
              />
            </>
          )}
        />
      ) : null}

      {subTab === 'trust' ? (
        <GenericListTab
          table="trust_items"
          title="Trust Badges"
          items={trustItems}
          emptyItem={{ page_scope: 'home', label: '', icon_key: 'shield' }}
          onRefresh={onRefresh}
          onNotify={onNotify}
          getSummary={(item) => ({ title: item.label, subtitle: `Scope: ${item.page_scope} | Icon: ${item.icon_key}` })}
          renderFields={(item, setItem) => (
            <>
              <div>
                <label className="form-label">Label *</label>
                <input className="form-input" value={item.label || ''} onChange={(e) => setItem((p) => ({ ...p, label: e.target.value }))} />
              </div>
              <div>
                <label className="form-label">Page Scope</label>
                <select className="form-input" value={item.page_scope || 'home'} onChange={(e) => setItem((p) => ({ ...p, page_scope: e.target.value }))}>
                  <option value="home">Home Strip</option>
                  <option value="services">Services Strip</option>
                </select>
              </div>
              <div>
                <label className="form-label">Icon Style</label>
                <select className="form-input" value={item.icon_key || 'shield'} onChange={(e) => setItem((p) => ({ ...p, icon_key: e.target.value }))}>
                  <option value="shield">Shield</option>
                  <option value="clock">Clock</option>
                  <option value="check">Check Circle</option>
                  <option value="leaf">Leaf</option>
                  <option value="badge">Badge</option>
                </select>
              </div>
            </>
          )}
        />
      ) : null}

      {subTab === 'logos' ? (
        <GenericListTab
          table="client_logos"
          title="Client Logos"
          items={clientLogos}
          emptyItem={{ name: '', image_url: '' }}
          onRefresh={onRefresh}
          onNotify={onNotify}
          getSummary={(item) => ({ title: item.name, thumb: item.image_url })}
          renderFields={(item, setItem) => (
            <>
              <div style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Client Name *</label>
                <input className="form-input" value={item.name || ''} onChange={(e) => setItem((p) => ({ ...p, name: e.target.value }))} />
              </div>
              <ImageUploadField
                label="Logo Image"
                value={item.image_url}
                onChange={(url) => setItem((p) => ({ ...p, image_url: url }))}
                onError={(msg) => onNotify('error', msg)}
              />
            </>
          )}
        />
      ) : null}
    </div>
  );
}
