import { useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';

export default function ContactForm() {
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setStatus('sending');
    setMessage('');
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form).entries());
    try {
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fields),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Your enquiry could not be sent.');
      setStatus('sent');
      setMessage('Thank you. Your enquiry has been received — our team will be in touch.');
      form.reset();
    } catch (error) {
      setStatus('error');
      setMessage(error.message || 'Something went wrong. Please call us directly.');
    }
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit}>
      <div className="form-heading"><span className="eyebrow">LET’S TALK GOLD</span><h3>How can we <em>help?</em></h3></div>
      <div className="form-fields">
        <label>Your name<input name="name" autoComplete="name" required maxLength="100" placeholder="e.g. Ananya Kumar" /></label>
        <label>Phone number<input name="phone" type="tel" autoComplete="tel" required maxLength="20" pattern="[+0-9\s\(\)\-]{7,20}" placeholder="+91 00000 00000" /></label>
        <label className="full-field">What would you like to know?<textarea name="message" rows="3" maxLength="2000" required placeholder="Tell us how we can help…" /></label>
        <label className="honeypot" aria-hidden="true">Website<input name="website" tabIndex="-1" autoComplete="off" /></label>
      </div>
      <button className="button button-gold form-submit" type="submit" disabled={status === 'sending'}>
        {status === 'sent' ? <><CheckCircle2 size={17} /> Enquiry received</> : <>Send an enquiry <ArrowRight size={16} /></>}
      </button>
      {message && <p className={`form-message ${status}`} role="status">{message}</p>}
    </form>
  );
}
