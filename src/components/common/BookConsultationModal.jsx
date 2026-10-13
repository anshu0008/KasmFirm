import React, { useState } from 'react';
import {
  Dialog,
  TextField,
  Button,
  MenuItem,
  CircularProgress,
  Alert,
} from '@mui/material';
import { initialServices } from '../../data/mockData';
import { api } from '../../services/api';
import { validateEmailFormat, verifyClientEmailAsync } from '../../utils/emailValidator';
import confetti from 'canvas-confetti';

const Field = ({ id, labelId, label, required, children }) => (
  <div className="space-y-1.5 min-w-0">
    <label id={labelId} htmlFor={id} className="block text-xs font-semibold text-[#131b2e]">
      {label}
      {required && <span className="text-rose-600 ml-0.5" aria-hidden="true">*</span>}
    </label>
    {children}
  </div>
);

const compactControlSx = {
  '& .MuiSelect-select': { fontSize: 14, lineHeight: '20px', py: '8px' },
  '& input[type="date"]': { fontSize: 14, lineHeight: '20px', height: '20px' },
};

const SectionTitle = ({ children }) => (
  <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#565e74]">{children}</h3>
);

export const BookConsultationModal = ({
  open,
  onClose,
  preselectedService,
}) => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    company: '',
    serviceInterestedIn: preselectedService || 'Income Tax Advisory',
    preferredDate: '',
    preferredTime: '10:00 AM',
    message: '',
  });

  const [emailStatus, setEmailStatus] = useState({
    checked: false,
    isValid: false,
    error: null,
  });

  const [loading, setLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState(''); // 'verifying' | 'booking' | ''
  const [success, setSuccess] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({
    fullName: '',
    email: '',
    phone: '',
  });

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
    const val = e.target.value;
    setFormData({ ...formData, email: val });
    if (emailStatus.checked || fieldErrors.email) {
      const message = applyEmailCheck(val);
      setFieldErrors((current) => ({ ...current, email: message }));
    }
  };

  const focusField = (id) => {
    document.getElementById(id)?.focus();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {
      fullName: formData.fullName.trim() ? '' : 'Enter your full name.',
      email: formData.email.trim() ? applyEmailCheck(formData.email) : 'Enter your email address.',
      phone: formData.phone.trim() ? '' : 'Enter your phone number.',
    };
    setFieldErrors(nextErrors);
    setSubmitError(null);

    if (nextErrors.fullName || nextErrors.email || nextErrors.phone) {
      if (nextErrors.fullName) focusField('consultation-name-input');
      else if (nextErrors.email) focusField('consultation-email-input');
      else focusField('consultation-phone-input');
      return;
    }

    setLoading(true);
    setLoadingStage('verifying');

    try {
      // 2. Perform verification with circular progress loader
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
        focusField('consultation-email-input');
        return;
      }

      setLoadingStage('booking');

      // 3. Save to Database
      await api.consultations.submit({
        fullName: formData.fullName,
        email: verification.cleanEmail,
        phone: formData.phone,
        company: formData.company,
        serviceInterestedIn: formData.serviceInterestedIn,
        preferredDate: formData.preferredDate,
        preferredTime: formData.preferredTime,
        message: formData.message,
      });

      // 4. Trigger EmailJS dispatch to firm
      await api.notifications.sendConsultationEmail({
        from_name: formData.fullName,
        from_email: verification.cleanEmail,
        phone: formData.phone,
        company: formData.company,
        service: formData.serviceInterestedIn,
        preferred_date: formData.preferredDate,
        preferred_time: formData.preferredTime,
        message: formData.message,
      });

      setSuccess(true);
      try {
        confetti({
          particleCount: 60,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch {}
    } catch (err) {
      console.error(err);
      setSubmitError(err?.message || 'An unexpected error occurred while scheduling. Please check your email or call our office directly.');
    } finally {
      setLoading(false);
      setLoadingStage('');
    }
  };

  const handleResetAndClose = () => {
    setSuccess(false);
    setSubmitError(null);
    setFieldErrors({ fullName: '', email: '', phone: '' });
    setEmailStatus({ checked: false, isValid: false, error: null });
    setFormData({
      fullName: '',
      email: '',
      phone: '',
      company: '',
      serviceInterestedIn: 'Income Tax Advisory',
      preferredDate: '',
      preferredTime: '10:00 AM',
      message: '',
    });
    onClose();
  };

  const emailInvalid = emailStatus.checked && !emailStatus.isValid;

  return (
    <Dialog
      open={open}
      onClose={handleResetAndClose}
      maxWidth="sm"
      fullWidth
      aria-labelledby="consultation-modal-title"
      slotProps={{
        paper: {
          sx: {
            borderRadius: '20px',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            m: { xs: 1.5, sm: 4 },
            width: { xs: 'calc(100% - 24px)', sm: 'calc(100% - 64px)' },
            maxHeight: { xs: 'calc(100% - 24px)', sm: 'calc(100% - 64px)' },
          },
        },
      }}
    >
      <button
        id="close-consultation-modal"
        type="button"
        onClick={handleResetAndClose}
        className="absolute top-4 right-4 z-10 text-slate-400 hover:text-slate-700 w-9 h-9 flex items-center justify-center rounded-full hover:bg-slate-100 transition-colors"
        aria-label="Close modal"
      >
        <span className="material-symbols-outlined icon-action" aria-hidden="true">close</span>
      </button>

      {success ? (
        <div className="overflow-y-auto px-6 sm:px-8 py-10 text-center space-y-4">
          <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
            <span className="material-symbols-outlined icon-action" aria-hidden="true">verified</span>
          </div>
          <h2 id="consultation-modal-title" className="text-2xl font-bold text-[#131b2e]">
            Consultation Request Confirmed
          </h2>
          <p className="text-sm text-[#444653] max-w-md mx-auto leading-relaxed">
            Thank you, <strong>{formData.fullName}</strong>. Your consultation details for{' '}
            <span className="text-[#00288e] font-semibold">{formData.serviceInterestedIn}</span> have been delivered directly to our Senior Partners.
          </p>

          <div className="bg-[#f4f2fc] p-4 rounded-xl text-xs text-[#565e74] text-left max-w-md mx-auto space-y-1.5 border border-[#e3e1eb]">
            <div><strong>Verified Client Email:</strong> {formData.email}</div>
            <div><strong>Contact Number:</strong> {formData.phone}</div>
            {formData.preferredDate && <div><strong>Preferred Window:</strong> {formData.preferredDate} at {formData.preferredTime}</div>}
            <div><strong>Status:</strong> Priority Review Queue (Expected reply within 24 hours)</div>
          </div>
          <div className="pt-4">
            <Button
              variant="contained"
              onClick={handleResetAndClose}
              className="bg-[#00288e] text-white px-8 py-2.5 rounded-lg font-semibold"
            >
              Done
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="flex flex-col min-h-0">
          <header className="px-6 sm:px-8 pt-6 pb-5 pr-14 border-b border-[#eeedf7] bg-white">
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-[#dae2fd] text-[#00288e] text-[11px] font-bold uppercase tracking-wider mb-2.5">
              <span className="material-symbols-outlined icon-inline" aria-hidden="true">calendar_month</span>
              Partner Consultation
            </div>
            <h2 id="consultation-modal-title" className="text-xl sm:text-2xl font-bold text-[#131b2e] tracking-tight">
              Schedule a Strategic Financial Advisory
            </h2>
            <p className="text-sm text-[#565e74] mt-1">
              Direct consultation with our Chartered Accountants on tax, audit, FEMA, or incorporation.
            </p>
          </header>

          <div className="flex-1 min-h-0 overflow-y-auto px-6 sm:px-8 py-5 space-y-6">
            <section className="space-y-3.5" aria-label="Your details">
              <SectionTitle>Your details</SectionTitle>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3.5 items-start">
                <Field id="consultation-name-input" label="Full Name" required>
                  <TextField
                    id="consultation-name-input"
                    className="no-label"
                    fullWidth
                    size="small"
                    autoComplete="name"
                    value={formData.fullName}
                    onChange={(e) => {
                      const fullName = e.target.value;
                      setFormData({ ...formData, fullName });
                      if (fieldErrors.fullName) {
                        setFieldErrors((current) => ({
                          ...current,
                          fullName: fullName.trim() ? '' : 'Enter your full name.',
                        }));
                      }
                    }}
                    error={Boolean(fieldErrors.fullName)}
                    helperText={fieldErrors.fullName || undefined}
                    slotProps={{
                      formHelperText: { className: '!mx-0 !mt-1 text-[11px] font-medium' },
                    }}
                    placeholder="e.g. Vikram Mehta"
                    required
                  />
                </Field>
                <Field id="consultation-email-input" label="Business Email" required>
                  <TextField
                    id="consultation-email-input"
                    className="no-label"
                    type="email"
                    fullWidth
                    size="small"
                    autoComplete="email"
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
                        className: `!mx-0 !mt-1 text-[11px] font-medium ${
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
                    placeholder="vikram@company.com"
                    required
                  />
                </Field>
                <Field id="consultation-phone-input" label="Phone / WhatsApp" required>
                  <TextField
                    id="consultation-phone-input"
                    className="no-label"
                    type="tel"
                    fullWidth
                    size="small"
                    autoComplete="tel"
                    value={formData.phone}
                    onChange={(e) => {
                      const phone = e.target.value;
                      setFormData({ ...formData, phone });
                      if (fieldErrors.phone) {
                        setFieldErrors((current) => ({
                          ...current,
                          phone: phone.trim() ? '' : 'Enter your phone number.',
                        }));
                      }
                    }}
                    error={Boolean(fieldErrors.phone)}
                    helperText={fieldErrors.phone || undefined}
                    slotProps={{
                      formHelperText: { className: '!mx-0 !mt-1 text-[11px] font-medium' },
                    }}
                    placeholder="+91 98200 00000"
                    required
                  />
                </Field>
                <Field id="consultation-company-input" label="Company / Enterprise">
                  <TextField
                    id="consultation-company-input"
                    className="no-label"
                    fullWidth
                    size="small"
                    autoComplete="organization"
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    placeholder="e.g. Apex Technologies LLP"
                  />
                </Field>
              </div>
            </section>

            <section className="space-y-3.5" aria-label="Consultation preferences">
              <SectionTitle>Consultation preferences</SectionTitle>
              <Field
                id="consultation-service-select"
                labelId="consultation-service-label"
                label="Area of Consultation"
              >
                <TextField
                  id="consultation-service-select"
                  className="no-label"
                  select
                  fullWidth
                  size="small"
                  sx={compactControlSx}
                  value={formData.serviceInterestedIn}
                  onChange={(e) => setFormData({ ...formData, serviceInterestedIn: e.target.value })}
                  slotProps={{ select: { labelId: 'consultation-service-label' } }}
                >
                  {initialServices.map((service) => (
                    <MenuItem key={service.id} value={service.title}>
                      {service.title} ({service.badge})
                    </MenuItem>
                  ))}
                  <MenuItem value="General Financial Advisory">General Financial Advisory & Other</MenuItem>
                </TextField>
              </Field>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3.5">
                <Field id="consultation-date-input" label="Preferred Date">
                  <TextField
                    id="consultation-date-input"
                    className="no-label"
                    type="date"
                    fullWidth
                    size="small"
                    sx={compactControlSx}
                    value={formData.preferredDate}
                    onChange={(e) => setFormData({ ...formData, preferredDate: e.target.value })}
                  />
                </Field>
                <Field
                  id="consultation-time-select"
                  labelId="consultation-time-label"
                  label="Preferred Time Window"
                >
                  <TextField
                    id="consultation-time-select"
                    className="no-label"
                    select
                    fullWidth
                    size="small"
                    sx={compactControlSx}
                    value={formData.preferredTime}
                    onChange={(e) => setFormData({ ...formData, preferredTime: e.target.value })}
                    slotProps={{ select: { labelId: 'consultation-time-label' } }}
                  >
                    <MenuItem value="10:00 AM">Morning · 10 AM – 12 PM</MenuItem>
                    <MenuItem value="02:00 PM">Afternoon · 2 PM – 4 PM</MenuItem>
                    <MenuItem value="05:00 PM">Evening · 5 PM – 7 PM</MenuItem>
                  </TextField>
                </Field>
              </div>

              <Field id="consultation-message-input" label="Brief Description of Your Requirements">
                <TextField
                  id="consultation-message-input"
                  className="no-label"
                  multiline
                  minRows={3}
                  fullWidth
                  size="small"
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Share any key context, e.g. upcoming FDI inflow, pending IT scrutiny, incorporation timeline."
                />
              </Field>
            </section>
          </div>

          <footer className="px-6 sm:px-8 py-4 border-t border-[#eeedf7] bg-[#fbf8ff] space-y-3">
            {submitError && <Alert severity="error">{submitError}</Alert>}
            <Button
              id="consultation-submit-button"
              type="submit"
              variant="contained"
              fullWidth
              disabled={loading}
              aria-busy={loading}
              className="bg-[#00288e] hover:bg-[#1e40af] text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <CircularProgress size={18} color="inherit" />
                  <span>
                    {loadingStage === 'verifying'
                      ? 'Verifying client email...'
                      : 'Confirming booking...'}
                  </span>
                </span>
              ) : (
                <>
                  <span className="material-symbols-outlined icon-action" aria-hidden="true">send</span>
                  <span>Confirm Consultation Booking</span>
                </>
              )}
            </Button>
            <p className="text-center text-[11px] text-[#757785] mt-2.5 flex items-center justify-center gap-1">
              <span className="material-symbols-outlined icon-inline" aria-hidden="true">lock</span>
              100% confidential. Governed by ICAI professional standards and non-disclosure covenants.
            </p>
          </footer>
        </form>
      )}
    </Dialog>
  );
};
