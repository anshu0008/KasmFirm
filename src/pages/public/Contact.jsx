import React, { useState } from 'react';
import { TextField, Button, Alert, CircularProgress } from '@mui/material';
import { emailService } from '../../services/email/emailService';
import { api } from '../../services/api';
import { validateEmailFormat, verifyClientEmailAsync } from '../../utils/emailValidator';
import confetti from 'canvas-confetti';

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
    verifying: false,
    error: null,
  });

  const [loading, setLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState(''); // 'verifying' | 'sending' | ''
  const [success, setSuccess] = useState(false);
  const [resultMessage, setResultMessage] = useState('');
  const [error, setError] = useState(null);

  // Real-time / on-blur validation
  const handleEmailBlur = () => {
    if (!formData.email) {
      setEmailStatus({ checked: false, isValid: false, verifying: false, error: null });
      return;
    }
    const val = validateEmailFormat(formData.email);
    setEmailStatus({
      checked: true,
      isValid: val.isValid,
      verifying: false,
      error: val.error,
    });
  };

  const handleEmailChange = (e) => {
    const val = e.target.value;
    setFormData({ ...formData, email: val });
    if (emailStatus.checked || emailStatus.error) {
      const check = validateEmailFormat(val);
      setEmailStatus({
        checked: true,
        isValid: check.isValid,
        verifying: false,
        error: check.error,
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      setError('Please fill in your Name, Email, and Message.');
      return;
    }

    // 1. Initial format check
    const formatCheck = validateEmailFormat(formData.email);
    if (!formatCheck.isValid) {
      setError(formatCheck.error || 'Please enter a valid client email address.');
      setEmailStatus({ checked: true, isValid: false, verifying: false, error: formatCheck.error });
      return;
    }

    setLoading(true);
    setLoadingStage('verifying');
    setError(null);
    setEmailStatus((prev) => ({ ...prev, verifying: true }));

    try {
      // 2. Perform verification with circular loader
      const verification = await verifyClientEmailAsync(formData.email);
      setEmailStatus({
        checked: true,
        isValid: verification.isValid,
        verifying: false,
        error: verification.error,
      });

      if (!verification.isValid) {
        setError(verification.error || 'Email verification failed. Please enter a valid corporate or personal email.');
        setLoading(false);
        setLoadingStage('');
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
      const res = await emailService.sendContactInquiry({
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

  const offices = [
    {
      city: 'Andheri West (Corporate Headquarters)',
      address: '402, Lotus Corporate Park, Off Western Express Highway, Andheri (East), Mumbai, Maharashtra 400063',
      phone: '+91 (022) 4890-0123',
      email: 'mumbai@kasmco.in',
      hours: 'Mon – Fri: 9:30 AM – 6:30 PM | Sat: 10:00 AM – 2:00 PM',
      icon: 'corporate_fare',
    },
    {
      city: 'Vashi, Navi Mumbai (Direct Tax & Audit Wing)',
      address: '704, Real Tech Park, Sector 30A, Vashi, Navi Mumbai, Maharashtra 400703',
      phone: '+91 (022) 2781-4560',
      email: 'vashi@kasmco.in',
      hours: 'Mon – Fri: 9:30 AM – 6:30 PM',
      icon: 'account_balance',
    },
    {
      city: 'Thane (SME & Corporate Law Practice)',
      address: 'B-301, Road No. 16, Wagle Industrial Estate, Thane (West), Maharashtra 400604',
      phone: '+91 (022) 2582-8990',
      email: 'thane@kasmco.in',
      hours: 'Mon – Fri: 9:30 AM – 6:30 PM',
      icon: 'domain',
    },
  ];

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
          <div className="lg:col-span-7 bg-white p-8 sm:p-10 rounded-2xl border border-[#e3e1eb] luxury-card-shadow space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-[#131b2e]">Send a Direct Inquiry</h2>
              <p className="text-xs text-[#565e74] mt-1">
                Our engagement team reviews all inquiries within 24 business hours.
              </p>
            </div>

            {error && <Alert severity="error">{error}</Alert>}

            {success ? (
              <div className="p-8 bg-emerald-50 border border-emerald-200 rounded-2xl text-center space-y-4">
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
                      setEmailStatus({ checked: false, isValid: false, verifying: false, error: null });
                    }}
                    className="border-emerald-700 text-emerald-800 text-xs font-bold"
                  >
                    Send Another Inquiry
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <TextField
                    id="contact-name"
                    label="Your Name *"
                    fullWidth
                    size="small"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                  <div className="relative">
                    <TextField
                      id="contact-email"
                      label="Official Email Address *"
                      type="email"
                      fullWidth
                      size="small"
                      value={formData.email}
                      onChange={handleEmailChange}
                      onBlur={handleEmailBlur}
                      error={emailStatus.checked && !emailStatus.isValid}
                      helperText={
                        emailStatus.checked
                          ? emailStatus.isValid
                            ? '✓ Verified valid email format'
                            : emailStatus.error
                          : ''
                      }
                      slotProps={{
                        formHelperText: {
                          className: emailStatus.isValid ? '!text-emerald-600 font-medium' : '!text-rose-600 font-medium',
                        },
                        input: {
                          endAdornment: emailStatus.checked && formData.email && (
                            <span className="flex items-center">
                              {emailStatus.isValid ? (
                                <span className="material-symbols-outlined text-emerald-500 text-lg" title="Valid email format">
                                  check_circle
                                </span>
                              ) : (
                                <span className="material-symbols-outlined text-rose-500 text-lg" title={emailStatus.error}>
                                  cancel
                                </span>
                              )}
                            </span>
                          ),
                        },
                      }}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <TextField
                    id="contact-phone"
                    label="Phone Number"
                    fullWidth
                    size="small"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                  <TextField
                    id="contact-subject"
                    label="Subject / Topic"
                    fullWidth
                    size="small"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  />
                </div>

                <TextField
                  id="contact-message"
                  label="Message / Requirements *"
                  multiline
                  rows={4}
                  fullWidth
                  size="small"
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  required
                />

                <Button
                  id="contact-submit-btn"
                  type="submit"
                  variant="contained"
                  disabled={loading}
                  fullWidth
                  className="bg-[#00288e] hover:bg-[#1e40af] text-white py-3 rounded-lg font-bold shadow transition-all flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <div className="flex items-center gap-2">
                      <CircularProgress size={18} color="inherit" />
                      <span>
                        {loadingStage === 'verifying'
                          ? 'Verifying client email...'
                          : 'Submitting inquiry...'}
                      </span>
                    </div>
                  ) : (
                    'Submit Inquiry'
                  )}
                </Button>
              </form>
            )}
          </div>

          {/* Right Col: Office Locations Details */}
          <div className="lg:col-span-5 space-y-6">
            <h3 className="text-xl font-bold text-[#131b2e] flex items-center gap-2">
              <span className="material-symbols-outlined text-[#00288e]">location_on</span>
              Mumbai Office Locations
            </h3>

            <div className="space-y-4">
              {offices.map((off, index) => (
                <div
                  key={index}
                  className="bg-white p-6 rounded-2xl border border-[#e3e1eb] luxury-card-shadow space-y-3"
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
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
