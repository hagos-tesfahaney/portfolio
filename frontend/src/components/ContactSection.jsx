import { useState } from 'react';
import { AlertCircle, CheckCircle2, Mail, MapPin, Phone, Send } from 'lucide-react';
import { api } from '../api/client';
import { mapServerValidationErrors, validateContactForm } from '../utils/validation';
import { GitHubIcon, LinkedInIcon } from './TechIcons';
import styles from './ContactSection.module.css';

export default function ContactSection({ settings }) {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [status, setStatus] = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);

  const email = settings?.contact_email || 'hagoskebedom2002@gmail.com';
  const phone = settings?.contact_phone || '+251975562230';
  const location = settings?.location || 'Addis Ababa, Ethiopia';

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { isValid, errors, data } = validateContactForm(form);
    if (!isValid) {
      setFieldErrors(errors);
      setStatus({ type: '', text: '' });
      return;
    }

    setSubmitting(true);
    setFieldErrors({});
    setStatus({ type: '', text: '' });

    try {
      const res = await api.submitContact(data);
      setStatus({
        type: 'success',
        text: res.message || 'Message sent successfully! I will get back to you soon.',
      });
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      const serverFieldErrors = mapServerValidationErrors(err);
      if (Object.keys(serverFieldErrors).length > 0) {
        setFieldErrors(serverFieldErrors);
        setStatus({ type: '', text: '' });
      } else {
        setStatus({
          type: 'error',
          text:
            err.message ||
            'Could not submit right now. Ensure the backend API & MySQL are running.',
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="section section-warm">
      <div className="container">
        <div className={styles.header}>
          <h2 className="section-title">GET IN TOUCH</h2>
          <p className={styles.subtitle}>
            Whether you&apos;re looking to build a product, collaborate on a project, explore AI
            integration, or discuss an engineering opportunity, I&apos;d love to hear from you.
            Let&apos;s turn good ideas into meaningful solutions.
          </p>
        </div>

        <div className={styles.grid}>
          <div className={styles.infoCard}>
            <h3 className={styles.infoTitle}>Get in touch directly</h3>
            <p className={styles.infoText}>
              I&apos;m currently{' '}
              {settings?.availability_text?.toLowerCase() || 'open to opportunities'} — freelance
              builds, full-time roles, and technical collaborations.
            </p>

            <div className={styles.row}>
              <div className={styles.rowIcon}>
                <Mail size={20} />
              </div>
              <div>
                <div className={styles.rowLabel}>Email</div>
                <a href={`mailto:${email}`} className={styles.rowValue}>
                  {email}
                </a>
              </div>
            </div>

            <div className={styles.row}>
              <div className={styles.rowIcon}>
                <Phone size={20} />
              </div>
              <div>
                <div className={styles.rowLabel}>Phone</div>
                <a href={`tel:${phone.replace(/\s+/g, '')}`} className={styles.rowValue}>
                  {phone}
                </a>
              </div>
            </div>

            <div className={styles.row}>
              <div className={styles.rowIcon}>
                <MapPin size={20} />
              </div>
              <div>
                <div className={styles.rowLabel}>Location</div>
                <div className={styles.rowValue}>{location}</div>
              </div>
            </div>

            <div className={styles.socials}>
              {settings?.github_url && (
                <a
                  href={settings.github_url}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-outline btn-sm"
                >
                  <GitHubIcon size={16} /> GitHub
                </a>
              )}
              {settings?.linkedin_url && (
                <a
                  href={settings.linkedin_url}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-outline btn-sm"
                >
                  <LinkedInIcon size={16} /> LinkedIn
                </a>
              )}
            </div>
          </div>

          <form className={styles.form} onSubmit={handleSubmit} noValidate>
            {status.text && (
              <div
                className={`alert ${
                  status.type === 'success' ? 'alert-success' : 'alert-error'
                }`}
              >
                {status.type === 'success' ? (
                  <CheckCircle2 size={18} />
                ) : (
                  <AlertCircle size={18} />
                )}
                <span>{status.text}</span>
              </div>
            )}

            <div className="form-row">
              <div className="field">
                <label htmlFor="contact-name">Your Name</label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  placeholder="Abebe Kebede"
                  className={fieldErrors.name ? 'field-invalid' : ''}
                  value={form.name}
                  onChange={handleChange}
                />
                {fieldErrors.name && <span className="field-error">{fieldErrors.name}</span>}
              </div>
              <div className="field">
                <label htmlFor="contact-email">Email Address</label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  placeholder="abebe@example.com"
                  className={fieldErrors.email ? 'field-invalid' : ''}
                  value={form.email}
                  onChange={handleChange}
                />
                {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
              </div>
            </div>

            <div className="field">
              <label htmlFor="contact-subject">Subject</label>
              <input
                id="contact-subject"
                name="subject"
                type="text"
                placeholder="Full-stack web app / AI integration"
                className={fieldErrors.subject ? 'field-invalid' : ''}
                value={form.subject}
                onChange={handleChange}
              />
              {fieldErrors.subject && <span className="field-error">{fieldErrors.subject}</span>}
            </div>

            <div className="field">
              <label htmlFor="contact-message">Message</label>
              <textarea
                id="contact-message"
                name="message"
                placeholder="Tell me about your project, timeline, and goals..."
                className={fieldErrors.message ? 'field-invalid' : ''}
                value={form.message}
                onChange={handleChange}
              />
              {fieldErrors.message && <span className="field-error">{fieldErrors.message}</span>}
            </div>

            <div>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Sending...' : 'Send Message'}
                <Send size={16} />
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
