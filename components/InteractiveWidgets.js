'use client';

import { useEffect, useState } from 'react';

export default function InteractiveWidgets() {
  const [emailOpen, setEmailOpen] = useState(false);
  const [emailTarget, setEmailTarget] = useState('sales1@itpc.ae');
  const [emailSubject, setEmailSubject] = useState('Web Enquiry');
  const [copyEmailLabel, setCopyEmailLabel] = useState('Copy Email');
  const [qeName, setQeName] = useState('');
  const [qeEmail, setQeEmail] = useState('');
  const [qeMsg, setQeMsg] = useState('');
  const [qeStatus, setQeStatus] = useState({ type: '', text: '' });
  const [qeSending, setQeSending] = useState(false);

  const [waOpen, setWaOpen] = useState(false);
  const [waMsg, setWaMsg] = useState(
    'Hello ITPC Team, I would like to inquire about your pest control services in the UAE.'
  );
  const [copyWaLabel, setCopyWaLabel] = useState('Copy Number');

  useEffect(() => {
    function handleDocumentClick(e) {
      const anchor = e.target.closest('a');
      if (!anchor) return;
      const href = anchor.getAttribute('href') || '';

      if (href.startsWith('mailto:')) {
        e.preventDefault();
        const clean = href.replace(/^mailto:/i, '');
        const [addr, qs] = clean.split('?');
        const qParams = new URLSearchParams(qs || '');
        setEmailTarget(addr || 'sales1@itpc.ae');
        setEmailSubject(qParams.get('subject') || 'Web Enquiry');
        setCopyEmailLabel('Copy Email');
        setQeStatus({ type: '', text: '' });
        setEmailOpen(true);
      } else if (href.includes('wa.me/971543260099') || href.includes('api.whatsapp.com/send?phone=971543260099')) {
        if (anchor.dataset.waDirect === 'true') return;
        e.preventDefault();
        setCopyWaLabel('Copy Number');
        setWaOpen((prev) => !prev);
      }
    }

    function handleOpenEmailEvent(e) {
      const detail = e.detail || {};
      setEmailTarget(detail.to || 'sales1@itpc.ae');
      setEmailSubject(detail.subject || 'Web Enquiry');
      setCopyEmailLabel('Copy Email');
      setQeStatus({ type: '', text: '' });
      setEmailOpen(true);
    }

    function handleOpenWaEvent() {
      setCopyWaLabel('Copy Number');
      setWaOpen((prev) => !prev);
    }

    document.addEventListener('click', handleDocumentClick);
    window.addEventListener('itpc:open-email', handleOpenEmailEvent);
    window.addEventListener('itpc:open-wa', handleOpenWaEvent);
    return () => {
      document.removeEventListener('click', handleDocumentClick);
      window.removeEventListener('itpc:open-email', handleOpenEmailEvent);
      window.removeEventListener('itpc:open-wa', handleOpenWaEvent);
    };
  }, []);

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(emailTarget);
      setCopyEmailLabel('Copied!');
    } catch {
      setCopyEmailLabel(emailTarget);
    }
  }

  async function handleCopyWa() {
    try {
      await navigator.clipboard.writeText('+971 54 326 0099');
      setCopyWaLabel('Copied!');
    } catch {
      setCopyWaLabel('+971 54 326 0099');
    }
  }

  async function handleQuickEmailSubmit(e) {
    e.preventDefault();
    if (!qeEmail.trim() || !qeMsg.trim()) {
      setQeStatus({ type: 'error', text: 'Please enter your email address and message.' });
      return;
    }
    setQeSending(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'direct-email',
          to: emailTarget,
          subject: emailSubject,
          firstName: qeName.trim(),
          email: qeEmail.trim(),
          message: qeMsg.trim()
        })
      });
      if (!res.ok) throw new Error('Failed');
      setQeStatus({
        type: 'success',
        text: `Message saved in database for ${emailTarget}! You can also click "Open in Gmail" above.`
      });
      setQeName('');
      setQeEmail('');
      setQeMsg('');
    } catch {
      setQeStatus({
        type: 'error',
        text: `Could not send right now. Use "Open in Gmail" or copy ${emailTarget}.`
      });
    } finally {
      setQeSending(false);
    }
  }

  const encodedWa = encodeURIComponent(waMsg.trim() || 'Hello ITPC Team, I need pest control assistance.');
  const gmailHref = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(emailTarget)}&su=${encodeURIComponent(emailSubject)}`;

  return (
    <>
      {/* Floating WhatsApp Button */}
      <button
        type="button"
        onClick={() => {
          setCopyWaLabel('Copy Number');
          setWaOpen((prev) => !prev);
        }}
        className="whatsapp-float"
        aria-label="Chat on WhatsApp"
      >
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.15 1.59 5.96L0 24l6.3-1.65a11.86 11.86 0 0 0 5.76 1.47h.01c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.45-8.44zm-8.46 18.34h-.01a9.87 9.87 0 0 1-5.04-1.38l-.36-.22-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.52-5.28c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.13 1.03 7 2.9a9.84 9.84 0 0 1 2.9 7c0 5.46-4.44 9.91-9.89 9.91zm5.43-7.42c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35z" />
        </svg>
      </button>

      {/* WhatsApp Chat Widget */}
      <div className={`wa-widget${waOpen ? ' open' : ''}`} role="dialog" aria-label="ITPC WhatsApp Support">
        <div className="wa-widget-head">
          <div>
            <strong>ITPC WhatsApp Support</strong>
            <span>+971 54 326 0099</span>
          </div>
          <button type="button" className="itpc-modal-close" onClick={() => setWaOpen(false)} aria-label="Close WhatsApp">
            &times;
          </button>
        </div>
        <div className="wa-widget-body">
          <textarea
            rows={3}
            value={waMsg}
            onChange={(e) => setWaMsg(e.target.value)}
            aria-label="WhatsApp message"
          />
          <a
            href={`https://api.whatsapp.com/send?phone=971543260099&text=${encodedWa}`}
            data-wa-direct="true"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-gold"
            style={{ width: '100%' }}
          >
            Start WhatsApp Chat
          </a>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <a
              href={`https://web.whatsapp.com/send?phone=971543260099&text=${encodedWa}`}
              data-wa-direct="true"
              target="_blank"
              rel="noopener noreferrer"
              className="itpc-chip-btn"
              style={{ flex: 1, justifyContent: 'center' }}
            >
              WhatsApp Web
            </a>
            <button
              type="button"
              onClick={handleCopyWa}
              className="itpc-chip-btn"
              style={{ flex: 1, justifyContent: 'center' }}
            >
              {copyWaLabel}
            </button>
          </div>
        </div>
      </div>

      {/* Email Action Modal */}
      <div
        className={`itpc-modal-backdrop${emailOpen ? ' open' : ''}`}
        onClick={(e) => {
          if (e.target === e.currentTarget) setEmailOpen(false);
        }}
      >
        <div className="itpc-modal" role="dialog" aria-modal="true" aria-labelledby="itpc-email-title">
          <div className="itpc-modal-header">
            <h3 id="itpc-email-title">Email Integrated Team Pest Control</h3>
            <button type="button" className="itpc-modal-close" onClick={() => setEmailOpen(false)} aria-label="Close">
              &times;
            </button>
          </div>
          <div className="itpc-modal-body">
            <p style={{ fontSize: '0.875rem', color: 'var(--color-silver-dark)', marginBottom: '0.75rem' }}>
              To: <strong style={{ color: 'var(--color-primary)' }}>{emailTarget}</strong>
            </p>
            <div className="itpc-modal-actions">
              <a href={gmailHref} target="_blank" rel="noopener noreferrer" className="itpc-chip-btn">
                Open in Gmail
              </a>
              <a
                href={`mailto:${emailTarget}?subject=${encodeURIComponent(emailSubject)}`}
                onClick={(e) => e.stopPropagation()}
                className="itpc-chip-btn"
              >
                Open Mail App
              </a>
              <button type="button" onClick={handleCopyEmail} className="itpc-chip-btn">
                {copyEmailLabel}
              </button>
            </div>
            <form onSubmit={handleQuickEmailSubmit} noValidate>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                <div>
                  <label className="form-label" htmlFor="qe-name">
                    Your Name
                  </label>
                  <input
                    id="qe-name"
                    type="text"
                    className="form-input"
                    placeholder="Your name"
                    value={qeName}
                    onChange={(e) => setQeName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="form-label" htmlFor="qe-email">
                    Your Email *
                  </label>
                  <input
                    id="qe-email"
                    type="email"
                    className="form-input"
                    placeholder="you@example.com"
                    value={qeEmail}
                    onChange={(e) => setQeEmail(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="form-label" htmlFor="qe-msg">
                    Message *
                  </label>
                  <textarea
                    id="qe-msg"
                    rows={3}
                    className="form-textarea"
                    placeholder="Write your pest control enquiry..."
                    value={qeMsg}
                    onChange={(e) => setQeMsg(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" className="btn-gold" style={{ width: '100%' }} disabled={qeSending}>
                  {qeSending ? 'Sending...' : 'Send Message'}
                </button>
              </div>
              {qeStatus.text ? (
                <div className={`form-status ${qeStatus.type}`} role="status">
                  {qeStatus.text}
                </div>
              ) : null}
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
