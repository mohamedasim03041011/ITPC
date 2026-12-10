'use client';

import { useEffect, useState } from 'react';

const PEST_OPTIONS = ['Bed Bugs', 'Cockroaches', 'Rodent', 'Flies', 'Other Pests'];

export default function CallbackForm({ submitLabel = 'Get My Free Callback →', salesEmail = 'sales1@itpc.ae' }) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [serviceType, setServiceType] = useState('');
  const [pests, setPests] = useState([]);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successData, setSuccessData] = useState(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const serviceParam = params.get('service');
    if (serviceParam && !message) {
      setMessage(`Hello ITPC team, I would like a quote for ${serviceParam}.`);
    }
  }, []);

  function togglePest(val) {
    setPests((prev) => (prev.includes(val) ? prev.filter((item) => item !== val) : [...prev, val]));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg('');
    setSuccessData(null);

    if (!firstName.trim() || !phone.trim() || !email.trim() || !serviceType || pests.length === 0 || !message.trim()) {
      setErrorMsg('Please complete all required fields (*), select Commercial or Residential, and choose at least one pest type.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        serviceType,
        pests,
        message: message.trim()
      };
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Submission failed');
      }

      const summaryText = `Hello ITPC Team,\nName: ${payload.firstName} ${payload.lastName}\nPhone: ${payload.phone}\nEmail: ${payload.email}\nType: ${payload.serviceType}\nPests: ${payload.pests.join(', ')}\nMessage: ${payload.message}`;
      setSuccessData({
        firstName: payload.firstName,
        waUrl: `https://api.whatsapp.com/send?phone=971543260099&text=${encodeURIComponent(summaryText)}`,
        gmailUrl: `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(salesEmail)}&su=${encodeURIComponent('Web Enquiry - ' + payload.firstName)}&body=${encodeURIComponent(summaryText)}`
      });

      setFirstName('');
      setLastName('');
      setPhone('');
      setEmail('');
      setServiceType('');
      setPests([]);
      setMessage('');
    } catch (err) {
      setErrorMsg(err.message || `Could not submit right now. Please call +971 4 3300 951 or email ${salesEmail}.`);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="itpc-callback-form" onSubmit={handleSubmit} noValidate>
      <div className="cb-form-section-tag">01 &bull; Contact Details</div>
      <div className="form-grid-2">
        <div>
          <label className="form-label" htmlFor="cb-first">
            First name *
          </label>
          <input
            id="cb-first"
            name="firstName"
            type="text"
            className="form-input"
            placeholder="First name"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="form-label" htmlFor="cb-last">
            Last name
          </label>
          <input
            id="cb-last"
            name="lastName"
            type="text"
            className="form-input"
            placeholder="Last name"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
          />
        </div>
        <div>
          <label className="form-label" htmlFor="cb-phone">
            Phone *
          </label>
          <input
            id="cb-phone"
            name="phone"
            type="tel"
            className="form-input"
            placeholder="+971 ..."
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="form-label" htmlFor="cb-email">
            Email *
          </label>
          <input
            id="cb-email"
            name="email"
            type="email"
            className="form-input"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="form-full cb-form-section-tag" style={{ marginTop: '0.35rem' }}>
          02 &bull; Property &amp; Pest Coverage
        </div>

        <div className="form-full form-options-box">
          <span className="form-label">Select an option *</span>
          <div className="option-pills">
            {['Commercial', 'Residential'].map((opt) => (
              <label key={opt} className="option-item">
                <input
                  type="radio"
                  name="serviceType"
                  value={opt}
                  checked={serviceType === opt}
                  onChange={() => setServiceType(opt)}
                />{' '}
                {opt}
              </label>
            ))}
          </div>
        </div>

        <div className="form-full form-options-box">
          <span className="form-label">Type of Pest Removal *</span>
          <div className="option-pills">
            {PEST_OPTIONS.map((pest) => (
              <label key={pest} className="option-item">
                <input
                  type="checkbox"
                  name="pests"
                  value={pest}
                  checked={pests.includes(pest)}
                  onChange={() => togglePest(pest)}
                />{' '}
                {pest}
              </label>
            ))}
          </div>
        </div>

        <div className="form-full">
          <label className="form-label" htmlFor="cb-msg">
            Write a message *
          </label>
          <textarea
            id="cb-msg"
            name="message"
            rows={3}
            className="form-textarea"
            placeholder="Tell us about your property and pest issue..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
          />
        </div>

        <div className="form-full" style={{ marginTop: '0.35rem' }}>
          <button type="submit" className="btn-gold" style={{ width: '100%' }} disabled={submitting}>
            {submitting ? 'Submitting...' : submitLabel}
          </button>
        </div>
      </div>

      {errorMsg ? (
        <div className="form-status error" role="status">
          {errorMsg}
        </div>
      ) : null}

      {successData ? (
        <div className="form-status success" role="status">
          <div>
            Thank you, {successData.firstName}! Your inquiry has been saved to our database. Our Dubai team will call
            you back shortly, or send it directly below:
          </div>
          <div className="form-action-row">
            <a
              href={successData.waUrl}
              data-wa-direct="true"
              target="_blank"
              rel="noopener noreferrer"
              className="form-action-btn"
            >
              Send via WhatsApp
            </a>
            <a
              href={successData.gmailUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="form-action-btn"
            >
              Send via Gmail
            </a>
          </div>
        </div>
      ) : null}
    </form>
  );
}
