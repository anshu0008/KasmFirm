import React, { useState } from 'react';
import { TextField, Button, Alert, CircularProgress } from '@mui/material';
import { api } from '../../services/api';
import { offices } from '../../data/mockData';
import { SurfaceCard } from '../../components/ui/SurfaceCard';
import { validateEmailFormat, verifyClientEmailAsync } from '../../utils/emailValidator';
import confetti from 'canvas-confetti';

const Field = ({ id, label, required, children }) => (
  <div className="space-y-1.5 min-w-0">
    <label htmlFor={id} className="block text-xs font-semibold text-[#131b2e]">
      {label}
      {required && <span className="text-rose-600 ml-0.5" aria-hidden="true">*</span>}
    </label>
    {children}
  </div>
);

const helperClass = '!mx-0 !mt-1 text-[11px] font-medium';

export const Contact = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    subject: 'General Advisory Inquiry',
    message: '',
  });

  const [emailStatus, setEmailStatus] = useState({
    checked: false,
    isValid: false,
    error: null,
  });
  const [fieldErrors, setFieldErrors] = useState({
    name: '',
    email: '',
    message: '',
  });

  const [loading, setLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState(''); // 'verifying' | 'sending' | ''
  const [success, setSuccess] = useState(false);
  const [resultMessage, setResultMessage] = useState('');
  const [error, setError] = useState(null);

  const applyEmailCheck = (value) => {
    if (!value.trim()) {
      setEmailStatus({ checked: false, isValid: false, error: null });
      return 'Enter your email address.';
    }
    const check = validateEmailFormat(value);
    setEmailStatus({
      checked: true,
      isValid: check.isValid,
      error: check.error,
    });
    return check.isValid ? '' : (check.error || 'Enter a valid email address.');
  };

  const handleEmailBlur = () => {
    if (!formData.email.trim()) {
      setEmailStatus({ checked: false, isValid: false, error: null });
      return;
    }
    const message = applyEmailCheck(formData.email);
    if (fieldErrors.email || message) {
      setFieldErrors((current) => ({ ...current, email: message }));
    }
  };

  const handleEmailChange = (e) => {
    const email = e.target.value;
    setFormData((current) => ({ ...current, email }));
    if (emailStatus.checked || fieldErrors.email) {
      const message = applyEmailCheck(email);
      setFieldErrors((current) => ({ ...current, email: message }));
    }
  };

  const focusField = (id) => {
    document.getElementById(id)?.focus();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {
      name: formData.name.trim() ? '' : 'Enter your name.',
      email: formData.email.trim() ? applyEmailCheck(formData.email) : 'Enter your email address.',
      message: formData.message.trim() ? '' : 'Tell us how we can help.',
    };
    setFieldErrors(nextErrors);
    setError(null);

    if (nextErrors.name || nextErrors.email || nextErrors.message) {
      if (nextErrors.name) focusField('contact-name');
      else if (nextErrors.email) focusField('contact-email');
      else focusField('contact-message');
      return;
    }

    setLoading(true);
    setLoadingStage('verifying');

    try {
      const verification = await verifyClientEmailAsync(formData.email);
      setEmailStatus({
        checked: true,
        isValid: verification.isValid,
        error: verification.error,
      });

      if (!verification.isValid) {
        const message = verification.error || 'Email verification failed. Please check the address entered.';
        setFieldErrors((current) => ({ ...current, email: message }));
        setLoading(false);
        setLoadingStage('');
        focusField('contact-email');
        return;
      }

      setLoadingStage('sending');

      // 3. Record inquiry in consultations database
      await api.consultations.submit({
        fullName: formData.name,
        email: verification.cleanEmail,
        phone: formData.phone || 'Not provided',
        company: formData.company || 'Direct Contact Form',
        serviceInterestedIn: formData.subject || 'General Advisory Inquiry',
        message: formData.message,
      });

      // 4. Dispatch EmailJS notification to firm
      const res = await api.notifications.sendContactInquiry({
        name: formData.name,
        email: verification.cleanEmail,
        phone: formData.phone,
        subject: formData.subject,
        message: formData.message,
      });

      setResultMessage(res.message);
      setSuccess(true);
      try {
        confetti({ particleCount: 50, spread: 60 });
      } catch {}
    } catch (err) {
      console.error('Contact submission error:', err);
      setError(err?.message || 'Failed to dispatch message. Please check the email entered and try again.');
    } finally {
      setLoading(false);
      setLoadingStage('');
    }
  };

  const emailInvalid = emailStatus.checked && !emailStatus.isValid;

  return (
    <div className="pb-20 space-y-16">
      {/* Header */}
      <section className="bg-gradient-to-b from-[#f4f2fc] to-[#fbf8ff] py-16 border-b border-[#e3e1eb]">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 text-center space-y-4">
          <span className="bg-[#dae2fd] text-[#00288e] text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
            Connect With Us
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-[#131b2e] tracking-tight">
            Consult Our Senior Partners
          </h1>
          <p className="text-base text-[#444653] leading-relaxed max-w-2xl mx-auto">
            Schedule a confidential meeting at our Mumbai, Navi Mumbai, or Thane offices or connect via secure teleconference.
          </p>
        </div>
      </section>

      {/* Main Grid: Form + Office Locations */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Left Col: Contact Form */}
          <SurfaceCard as="section" className="lg:col-span-7 p-6 sm:p-8 lg:p-10">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#dae2fd] text-[#00288e] flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined" aria-hidden="true">forum</span>
              </div>
              <div className="min-w-0">
                <h2 className="text-2xl font-bold text-[#131b2e] tracking-tight">Send a Direct Inquiry</h2>
                <p className="text-sm text-[#565e74] mt-1 leading-relaxed">
                  A partner reviews every message within one business day.
                </p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                ['schedule', '24-hour review'],
                ['lock', 'Kept confidential'],
                ['support_agent', 'Partner-led reply'],
              ].map(([icon, label]) => (
                <div key={label} className="flex items-center gap-2 rounded-xl bg-[#f4f2fc] border border-[#e3e1eb] px-3 py-2.5">
                  <span className="material-symbols-outlined text-[#00288e] text-lg" aria-hidden="true">{icon}</span>
                  <span className="text-xs font-semibold text-[#131b2e]">{label}</span>
                </div>
              ))}
            </div>

            {error && <Alert severity="error" className="!mt-6">{error}</Alert>}

            {success ? (
              <div className="mt-6 p-8 bg-emerald-50 border border-emerald-200 rounded-2xl text-center space-y-4">
                <span className="material-symbols-outlined text-4xl text-emerald-600">mark_email_read</span>
                <h3 className="text-xl font-bold text-emerald-900">Message Delivered Successfully</h3>
                <p className="text-xs text-emerald-700 max-w-md mx-auto leading-relaxed">
                  {resultMessage || 'Thank you for reaching out. A Chartered Accountant from our advisory desk will review your message and contact you promptly.'}
                </p>

                <div className="pt-2">
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={() => {
                      setSuccess(false);
                      setFormData({ name: '', email: '', phone: '', company: '', subject: 'General Advisory Inquiry', message: '' });
                      setEmailStatus({ checked: false, isValid: false, error: null });
                      setFieldErrors({ name: '', email: '', message: '' });
                    }}
                    className="border-emerald-700 text-emerald-800 text-xs font-bold"
                  >
                    Send Another Inquiry
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3.5 items-start">
                  <Field id="contact-name" label="Your name" required>
                    <TextField
                      id="contact-name"
                      className="no-label"
                      fullWidth
                      size="small"
                      autoComplete="name"
                      placeholder="e.g. Vikram Mehta"
                      value={formData.name}
                      onChange={(e) => {
                        const name = e.target.value;
                        setFormData((current) => ({ ...current, name }));
                        if (fieldErrors.name) {
                          setFieldErrors((current) => ({
                            ...current,
                            name: name.trim() ? '' : 'Enter your name.',
                          }));
                        }
                      }}
                      error={Boolean(fieldErrors.name)}
                      helperText={fieldErrors.name || undefined}
                      slotProps={{
                        formHelperText: { className: helperClass },
                      }}
                      required
                    />
                  </Field>
                  <Field id="contact-email" label="Official email" required>
                    <TextField
                      id="contact-email"
                      className="no-label"
                      type="email"
                      fullWidth
                      size="small"
                      autoComplete="email"
                      placeholder="vikram@company.com"
                      value={formData.email}
                      onChange={handleEmailChange}
                      onBlur={handleEmailBlur}
                      error={emailInvalid || Boolean(fieldErrors.email)}
                      helperText={
                        fieldErrors.email
                        || (emailInvalid ? emailStatus.error : undefined)
                        || (emailStatus.checked && emailStatus.isValid ? 'Valid email format' : undefined)
                      }
                      slotProps={{
                        formHelperText: {
                          className: `${helperClass} ${
                            emailStatus.checked && emailStatus.isValid && !fieldErrors.email ? '!text-emerald-700' : ''
                          }`,
                        },
                        input: {
                          endAdornment: emailStatus.checked && formData.email && (
                            <span
                              className={`material-symbols-outlined icon-inline ${emailStatus.isValid ? 'text-emerald-600' : 'text-rose-700'}`}
                              aria-hidden="true"
                            >
                              {emailStatus.isValid ? 'check_circle' : 'cancel'}
                            </span>
                          ),
                        },
                      }}
                      required
                    />
                  </Field>
                  <Field id="contact-phone" label="Phone number">
                    <TextField
                      id="contact-phone"
                      className="no-label"
                      type="tel"
                      fullWidth
                      size="small"
                      autoComplete="tel"
                      placeholder="+91 98200 00000"
                      value={formData.phone}
                      onChange={(e) => setFormData((current) => ({ ...current, phone: e.target.value }))}
                    />
                  </Field>
                  <Field id="contact-company" label="Company">
                    <TextField
                      id="contact-company"
                      className="no-label"
                      fullWidth
                      size="small"
                      autoComplete="organization"
                      placeholder="e.g. Apex Technologies LLP"
                      value={formData.company}
                      onChange={(e) => setFormData((current) => ({ ...current, company: e.target.value }))}
                    />
                  </Field>
                </div>

                <Field id="contact-subject" label="Subject">
                  <TextField
                    id="contact-subject"
                    className="no-label"
                    fullWidth
                    size="small"
                    value={formData.subject}
                    onChange={(e) => setFormData((current) => ({ ...current, subject: e.target.value }))}
                  />
                </Field>

                <Field id="contact-message" label="How can we help?" required>
                  <TextField
                    id="contact-message"
                    className="no-label"
                    multiline
                    minRows={4}
                    fullWidth
                    size="small"
                    placeholder="Share the filing, notice, or advisory question you want reviewed."
                    value={formData.message}
                    onChange={(e) => {
                      const message = e.target.value;
                      setFormData((current) => ({ ...current, message }));
                      if (fieldErrors.message) {
                        setFieldErrors((current) => ({
                          ...current,
                          message: message.trim() ? '' : 'Tell us how we can help.',
                        }));
                      }
                    }}
                    error={Boolean(fieldErrors.message)}
                    helperText={fieldErrors.message || undefined}
                    slotProps={{
                      formHelperText: { className: helperClass },
                    }}
                    required
                  />
                </Field>

                <div className="pt-1 flex sm:justify-end">
                  <Button
                    id="contact-submit-btn"
                    type="submit"
                    variant="contained"
                    disabled={loading}
                    className="w-full sm:w-auto bg-[#00288e] hover:bg-[#1e40af] text-white px-6 py-3 rounded-lg font-bold shadow"
                    startIcon={loading
                      ? <CircularProgress size={16} color="inherit" />
                      : <span className="material-symbols-outlined text-lg">send</span>}
                  >
                    {loading
                      ? (loadingStage === 'verifying' ? 'Verifying email…' : 'Sending inquiry…')
                      : 'Submit inquiry'}
                  </Button>
                </div>
              </form>
            )}
          </SurfaceCard>

          {/* Right Col: Office Locations Details */}
          <div className="lg:col-span-5 space-y-6">
            <h3 className="text-xl font-bold text-[#131b2e] flex items-center gap-2">
              <span className="material-symbols-outlined text-[#00288e]">location_on</span>
              Mumbai Office Locations
            </h3>

            <div className="space-y-4">
              {offices.map((off) => (
                <SurfaceCard
                  as="article"
                  key={off.id}
                  className="p-6 space-y-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#dae2fd] text-[#00288e] flex items-center justify-center">
                      <span className="material-symbols-outlined text-lg">{off.icon}</span>
                    </div>
                    <div className="font-bold text-sm text-[#131b2e]">{off.city}</div>
                  </div>

                  <p className="text-xs text-[#444653] leading-relaxed">
                    {off.address}
                  </p>

                  <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-2">
                    <a href={`tel:${off.phone}`} className="text-[#00288e] font-semibold flex items-center gap-1 hover:underline">
                      <span className="material-symbols-outlined text-xs">call</span>
                      {off.phone}
                    </a>
                    <a href={`mailto:${off.email}`} className="text-[#565e74] hover:underline flex items-center gap-1">
                      <span className="material-symbols-outlined text-xs">mail</span>
                      {off.email}
                    </a>
                  </div>
                </SurfaceCard>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
