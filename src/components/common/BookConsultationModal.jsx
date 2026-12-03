import React, { useState } from 'react';
import {
  KasmAlert,
  KasmBox,
  KasmButton,
  KasmDropdownInput,
  KasmGrid,
  KasmIcon,
  KasmInput,
  KasmModal,
  KasmStack,
  KasmTypography,
} from './package';
import { initialServices } from '../../data/mockData';
import { api } from '../../services/api';
import { validateEmailFormat, verifyClientEmailAsync } from '../../utils/emailValidator';
import confetti from 'canvas-confetti';

const serviceOptions = [
  ...initialServices.map((service) => ({
    label: `${service.title} (${service.badge})`,
    value: service.title,
  })),
  { label: 'General Financial Advisory & Other', value: 'General Financial Advisory' },
];

const timeOptions = [
  { label: 'Morning · 10 AM – 12 PM', value: '10:00 AM' },
  { label: 'Afternoon · 2 PM – 4 PM', value: '02:00 PM' },
  { label: 'Evening · 5 PM – 7 PM', value: '05:00 PM' },
];

export const BookConsultationModal = ({
  open,
  onClose,
  preselectedService,
  partner = null,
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
  const [loadingStage, setLoadingStage] = useState('');
  const [result, setResult] = useState(null);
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

  const handleEmailChange = (event) => {
    const val = event.target.value;
    setFormData({ ...formData, email: val });
    if (emailStatus.checked || fieldErrors.email) {
      const message = applyEmailCheck(val);
      setFieldErrors((current) => ({ ...current, email: message }));
    }
  };

  const focusField = (id) => {
    document.getElementById(id)?.focus();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const name = formData.fullName.trim();
    const phone = formData.phone.trim();
    const nextErrors = {
      fullName: name.length >= 2 && name.length <= 120 ? '' : 'Enter your full name.',
      email: formData.email.trim() ? applyEmailCheck(formData.email) : 'Enter your email address.',
      phone: phone.length >= 7 && phone.length <= 30 ? '' : 'Enter a phone number between 7 and 30 characters.',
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

      const ticket = await api.consultations.submit({
        fullName: name,
        email: verification.cleanEmail,
        phone,
        company: formData.company,
        serviceInterestedIn: formData.serviceInterestedIn,
        preferredDate: formData.preferredDate,
        preferredTime: formData.preferredTime,
        message: formData.message,
        kind: partner ? 'personal' : 'general',
        requestedLeaderId: partner?.id || null,
      });

      // The server saved the ticket and sent the mail in one step. Demo mode has no server.
      const notice = ticket.notice || {
        firmSent: false,
        clientSent: false,
        message: 'Demo mode: the request was recorded here, but no email was sent.',
      };

      setResult({ ticketId: ticket.id, ...notice });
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
    setResult(null);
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
  const emailHelper = fieldErrors.email
    || (emailInvalid ? emailStatus.error : undefined)
    || (emailStatus.checked && emailStatus.isValid ? 'Valid email format' : undefined);

  const mailed = Boolean(result?.firmSent && result?.clientSent);
  const dialogContent = result ? (
    <KasmGrid size={{ xs: 12 }}>
      <KasmStack spacing={2} sx={{ textAlign: 'center', py: 2 }}>
        <KasmAlert severity={mailed ? 'success' : 'warning'}>
          {mailed
            ? `Your ${formData.serviceInterestedIn} request is open. We emailed you and the firm.`
            : `Your request was recorded${result.ticketId ? ` as ${result.ticketId}` : ''}, but the notice could not be sent. ${result.message || ''}`}
        </KasmAlert>
        <KasmBox sx={{ width: 48, height: 48, borderRadius: '50%', bgcolor: 'success.light', color: 'success.main', display: 'grid', placeItems: 'center', mx: 'auto' }}>
          <KasmIcon name="badge-check" size={24} />
        </KasmBox>
        <KasmTypography>
          Thank you, <strong>{formData.fullName}</strong>. {partner
            ? `Your request for ${partner.name} is recorded for ${formData.serviceInterestedIn}.`
            : `The enquiry is in the open queue for ${formData.serviceInterestedIn}.`}
        </KasmTypography>
        <KasmStack spacing={0.5} sx={{ textAlign: 'left', p: 2, borderRadius: 1, bgcolor: 'grey.40', border: 1, borderColor: 'divider' }}>
          <KasmTypography variant="caption"><strong>Verified Client Email:</strong> {formData.email}</KasmTypography>
          <KasmTypography variant="caption"><strong>Contact Number:</strong> {formData.phone}</KasmTypography>
          {formData.preferredDate && (
            <KasmTypography variant="caption"><strong>Preferred Window:</strong> {formData.preferredDate} at {formData.preferredTime}</KasmTypography>
          )}
          <KasmTypography variant="caption"><strong>Ticket:</strong> {result.ticketId || 'Recorded'}{partner ? ` · for ${partner.name}` : ' · Open'}</KasmTypography>
        </KasmStack>
        <KasmBox>
          <KasmButton variant="contained" onClick={handleResetAndClose}>Done</KasmButton>
        </KasmBox>
      </KasmStack>
    </KasmGrid>
  ) : (
    <KasmGrid size={{ xs: 12 }}>
      <KasmBox component="form" id="consultation-booking-form" onSubmit={handleSubmit} noValidate>
        <KasmStack spacing={2}>
          {partner && (
            <KasmAlert severity="info">
              You are asking for a consultation with {partner.name}. Your request goes to {partner.name} first.
            </KasmAlert>
          )}
          <KasmStack spacing={2} aria-label="Your details">
            <KasmTypography variant="caption" sx={{ fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'text.secondary' }}>
              Your details
            </KasmTypography>
            <KasmGrid container columnSpacing={2} rowSpacing={2}>
              <KasmGrid size={{ xs: 12, sm: 6 }}>
                <KasmInput id="consultation-name-input" name="fullName" label="Full Name" required fullWidth autoComplete="name" placeholder="e.g. Vikram Mehta" value={formData.fullName} error={Boolean(fieldErrors.fullName)} helperText={fieldErrors.fullName || undefined} onChange={(event) => {
                  const fullName = event.target.value;
                  setFormData({ ...formData, fullName });
                  if (fieldErrors.fullName) {
                    setFieldErrors((current) => ({ ...current, fullName: fullName.trim() ? '' : 'Enter your full name.' }));
                  }
                }}
                />
              </KasmGrid>
              <KasmGrid size={{ xs: 12, sm: 6 }}>
                <KasmInput
                  id="consultation-email-input"
                  name="email"
                  type="email"
                  label="Business Email"
                  required
                  fullWidth
                  autoComplete="email"
                  placeholder="vikram@company.com"
                  value={formData.email}
                  onChange={handleEmailChange}
                  onBlur={handleEmailBlur}
                  error={emailInvalid || Boolean(fieldErrors.email)}
                  helperText={emailHelper}
                  endAdornment={emailStatus.checked && formData.email ? (
                    <KasmBox sx={{ color: emailStatus.isValid ? 'success.main' : 'error.main', display: 'flex' }}>
                      <KasmIcon name={emailStatus.isValid ? 'circle-check' : 'circle-x'} size={16} />
                    </KasmBox>
                  ) : null}
                />
              </KasmGrid>
              <KasmGrid size={{ xs: 12, sm: 6 }}>
                <KasmInput id="consultation-phone-input" name="phone" type="tel" label="Phone / WhatsApp" required fullWidth autoComplete="tel" placeholder="+91 98200 00000" value={formData.phone} error={Boolean(fieldErrors.phone)} helperText={fieldErrors.phone || undefined} onChange={(event) => {
                  const phone = event.target.value;
                  setFormData({ ...formData, phone });
                  if (fieldErrors.phone) {
                    setFieldErrors((current) => ({ ...current, phone: phone.trim() ? '' : 'Enter your phone number.' }));
                  }
                }}
                />
              </KasmGrid>
              <KasmGrid size={{ xs: 12, sm: 6 }}>
                <KasmInput id="consultation-company-input" name="company" label="Company / Enterprise" fullWidth autoComplete="organization" placeholder="e.g. Apex Technologies LLP" value={formData.company} onChange={(event) => setFormData({ ...formData, company: event.target.value })} />
              </KasmGrid>
            </KasmGrid>
          </KasmStack>

          <KasmStack spacing={2} aria-label="Consultation preferences">
            <KasmTypography variant="caption" sx={{ fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'text.secondary' }}>
              Consultation preferences
            </KasmTypography>
            <KasmDropdownInput
              id="consultation-service-select"
              name="serviceInterestedIn"
              label="Area of Consultation"
              value={formData.serviceInterestedIn}
              options={serviceOptions}
              placeholder="Select a practice area"
              onChange={(event) => setFormData({ ...formData, serviceInterestedIn: event.target.value })}
            />
            <KasmGrid container columnSpacing={2} rowSpacing={2}>
              <KasmGrid size={{ xs: 12, sm: 6 }}>
                <KasmInput id="consultation-date-input" name="preferredDate" type="date" label="Preferred Date" fullWidth value={formData.preferredDate} onChange={(event) => setFormData({ ...formData, preferredDate: event.target.value })} />
              </KasmGrid>
              <KasmGrid size={{ xs: 12, sm: 6 }}>
                <KasmDropdownInput
                  id="consultation-time-select"
                  name="preferredTime"
                  label="Preferred Time Window"
                  value={formData.preferredTime}
                  options={timeOptions}
                  placeholder="Select a time window"
                  onChange={(event) => setFormData({ ...formData, preferredTime: event.target.value })}
                />
              </KasmGrid>
            </KasmGrid>
            <KasmInput id="consultation-message-input" name="message" label="Brief Description of Your Requirements" multiline minRows={3} fullWidth value={formData.message} onChange={(event) => setFormData({ ...formData, message: event.target.value })} placeholder="Share any key context, e.g. upcoming FDI inflow, pending IT scrutiny, incorporation timeline." />
          </KasmStack>

          {submitError && <KasmAlert severity="error">{submitError}</KasmAlert>}
          <KasmButton id="consultation-submit-button" type="submit" variant="contained" fullWidth loading={loading} aria-busy={loading} startIcon={<KasmIcon name="send" size={18} />}>
            {loading
              ? (loadingStage === 'verifying' ? 'Verifying client email...' : 'Saving your request and sending notices...')
              : 'Confirm Consultation Booking'}
          </KasmButton>
          <KasmTypography sx={{ textAlign: 'center', fontSize: 11, color: 'text.disabled', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.5 }}>
            <KasmIcon name="lock" size={14} />
            100% confidential. Governed by ICAI professional standards and non-disclosure covenants.
          </KasmTypography>
        </KasmStack>
      </KasmBox>
    </KasmGrid>
  );

  return (
    <KasmModal
      open={open}
      handleClose={handleResetAndClose}
      title={result ? (mailed ? 'Consultation request recorded' : 'Request recorded') : 'Schedule a Strategic Financial Advisory'}
      secondaryHeader={result ? '' : 'Direct consultation with our Chartered Accountants on tax, audit, FEMA, or incorporation.'}
      maxWidth="sm"
      actionShow={false}
      dialogContent={dialogContent}
    />
  );
};
