import React, { useState } from 'react';
import { Button, Card } from '@mui/material';
import {
  KasmAlert,
  KasmBox,
  KasmDropdownInput,
  KasmIcon,
  KasmInput,
  KasmStack,
  KasmTypography,
} from '../../components/common/package';
import { api } from '../../services/api';
import { offices } from '../../data/mockData';
import { validateEmailFormat, verifyClientEmailAsync } from '../../utils/emailValidator';
import confetti from 'canvas-confetti';
import {
  PublicBand,
  PublicPage,
  marketingCardHoverSx,
  marketingCardPadding,
  marketingCardSx,
  publicGaps,
  publicHeaderSx,
} from '../../components/layout/publicRhythm';

const SUBJECT_OPTIONS = [
  { label: 'General Advisory Inquiry', value: 'General Advisory Inquiry' },
  { label: 'Direct Tax Advisory', value: 'Direct Tax Advisory' },
  { label: 'GST & Indirect Tax', value: 'GST & Indirect Tax' },
  { label: 'Statutory Audit & Assurance', value: 'Statutory Audit & Assurance' },
  { label: 'FEMA / Cross-border', value: 'FEMA / Cross-border' },
  { label: 'Corporate Finance', value: 'Corporate Finance' },
  { label: 'Other', value: 'Other' },
];

const Field = ({ id, label, required, children }) => (
  <KasmStack spacing={0.75} sx={{ minWidth: 0 }}>
    <KasmTypography
      component="label"
      htmlFor={id}
      sx={{ display: 'block', fontSize: 12, fontWeight: 700 }}
    >
      {label}
      {required ? (
        <KasmBox component="span" sx={{ color: 'error.main', ml: 0.25 }} aria-hidden="true">
          *
        </KasmBox>
      ) : null}
    </KasmTypography>
    {children}
  </KasmStack>
);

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
  const [loadingStage, setLoadingStage] = useState('');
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

      const ticket = await api.consultations.submit({
        fullName: formData.name,
        email: verification.cleanEmail,
        phone: formData.phone || 'Not provided',
        company: formData.company || 'Direct Contact Form',
        serviceInterestedIn: formData.subject || 'General Advisory Inquiry',
        message: formData.message,
      });

      setResultMessage(
        ticket?.notice?.message
        || 'Your inquiry has been submitted. We will review your message and reply promptly.',
      );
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
  const emailHelperText =
    fieldErrors.email
    || (emailInvalid ? emailStatus.error : undefined)
    || (emailStatus.checked && emailStatus.isValid ? 'Valid email format' : undefined);

  return (
    <PublicPage>
      <PublicBand bleed sx={publicHeaderSx}>
        <KasmStack spacing={2} sx={{ maxWidth: 800, mx: 'auto', textAlign: 'center' }}>
          <KasmTypography
            sx={{
              alignSelf: 'center',
              bgcolor: 'secondary.light',
              color: 'primary.main',
              fontSize: 12,
              fontWeight: 800,
              px: 1.5,
              py: 0.5,
              borderRadius: 999,
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
            }}
          >
            Connect With Us
          </KasmTypography>
          <KasmTypography
            component="h1"
            sx={{ fontSize: { xs: 36, sm: 48 }, fontWeight: 800, lineHeight: 1.15, letterSpacing: '-0.03em' }}
          >
            Consult Our Senior Partners
          </KasmTypography>
          <KasmTypography sx={{ fontSize: 16, color: 'text.secondary', lineHeight: 1.7, maxWidth: 640, mx: 'auto' }}>
            Schedule a confidential meeting at our Civil Lines, Shankar Nagar, or VIP Road offices in Raipur or
            connect via secure teleconference.
          </KasmTypography>
        </KasmStack>
      </PublicBand>

      <KasmBox
        component="section"
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: '7fr 5fr' },
          gap: publicGaps.twoCol,
        }}
      >
        <Card
          elevation={0}
          component="section"
          sx={{ ...marketingCardSx, p: marketingCardPadding }}
        >
          <KasmStack direction="row" spacing={2} sx={{ alignItems: 'flex-start' }}>
            <KasmBox
              sx={{
                width: 48,
                height: 48,
                borderRadius: 2,
                bgcolor: 'secondary.light',
                color: 'primary.main',
                display: 'grid',
                placeItems: 'center',
                flexShrink: 0,
              }}
            >
              <KasmIcon name="messages-square" size={22} />
            </KasmBox>
            <KasmBox sx={{ minWidth: 0 }}>
              <KasmTypography component="h2" sx={{ fontSize: 24, fontWeight: 800, lineHeight: 1.25, letterSpacing: '-0.02em' }}>
                Send a Direct Inquiry
              </KasmTypography>
              <KasmTypography sx={{ fontSize: 14, color: 'text.secondary', mt: 0.5, lineHeight: 1.7 }}>
                A partner reviews every message within one business day.
              </KasmTypography>
            </KasmBox>
          </KasmStack>

          <KasmBox
            sx={{
              mt: 3,
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
              gap: 1.5,
            }}
          >
            {[
              ['clock', '24-hour review'],
              ['lock', 'Kept confidential'],
              ['users', 'Partner-led reply'],
            ].map(([icon, label]) => (
              <KasmStack
                key={label}
                direction="row"
                spacing={1}
                sx={{
                  alignItems: 'center',
                  borderRadius: 1.5,
                  bgcolor: 'action.hover',
                  border: 1,
                  borderColor: 'divider',
                  px: 1.5,
                  py: 1.25,
                }}
              >
                <KasmBox sx={{ color: 'primary.main' }}>
                  <KasmIcon name={icon} size={18} />
                </KasmBox>
                <KasmTypography sx={{ fontSize: 12, fontWeight: 700 }}>{label}</KasmTypography>
              </KasmStack>
            ))}
          </KasmBox>

          {error && (
            <KasmBox sx={{ mt: 3 }}>
              <KasmAlert severity="error">{error}</KasmAlert>
            </KasmBox>
          )}

          {success ? (
            <KasmStack
              spacing={2}
              sx={{
                mt: 3,
                p: 4,
                bgcolor: 'success.light',
                border: 1,
                borderColor: 'success.main',
                borderRadius: 2,
                textAlign: 'center',
                alignItems: 'center',
              }}
            >
              <KasmBox sx={{ color: 'success.dark' }}>
                <KasmIcon name="mail-check" size={40} />
              </KasmBox>
              <KasmTypography component="h3" sx={{ fontSize: 20, fontWeight: 800, lineHeight: 1.3, color: 'success.dark' }}>
                Message Delivered Successfully
              </KasmTypography>
              <KasmTypography sx={{ fontSize: 12, color: 'success.dark', maxWidth: 420, lineHeight: 1.7 }}>
                {resultMessage ||
                  'Thank you for reaching out. A Chartered Accountant from our advisory desk will review your message and contact you promptly.'}
              </KasmTypography>
              <KasmBox sx={{ pt: 1 }}>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => {
                    setSuccess(false);
                    setFormData({
                      name: '',
                      email: '',
                      phone: '',
                      company: '',
                      subject: 'General Advisory Inquiry',
                      message: '',
                    });
                    setEmailStatus({ checked: false, isValid: false, error: null });
                    setFieldErrors({ name: '', email: '', message: '' });
                  }}
                  sx={{ borderRadius: '4px', px: 2.5, py: 1, height: 'auto', fontWeight: 700 }}
                >
                  Send Another Inquiry
                </Button>
              </KasmBox>
            </KasmStack>
          ) : (
            <KasmBox component="form" onSubmit={handleSubmit} noValidate sx={{ mt: 3 }}>
              <KasmStack spacing={1.75}>
                <KasmBox
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                    gap: 1.75,
                    alignItems: 'start',
                  }}
                >
                  <Field id="contact-name" label="Your name" required>
                    <KasmInput
                      id="contact-name"
                      name="name"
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
                      required
                    />
                  </Field>
                  <Field id="contact-email" label="Official email" required>
                    <KasmInput
                      id="contact-email"
                      name="email"
                      type="email"
                      fullWidth
                      size="small"
                      autoComplete="email"
                      placeholder="vikram@company.com"
                      value={formData.email}
                      onChange={handleEmailChange}
                      onBlur={handleEmailBlur}
                      error={emailInvalid || Boolean(fieldErrors.email)}
                      helperText={emailHelperText}
                      endAdornment={
                        emailStatus.checked && formData.email ? (
                          <KasmBox sx={{ color: emailStatus.isValid ? 'success.main' : 'error.main' }}>
                            <KasmIcon name={emailStatus.isValid ? 'circle-check' : 'circle-x'} size={18} />
                          </KasmBox>
                        ) : undefined
                      }
                      required
                    />
                  </Field>
                  <Field id="contact-phone" label="Phone number">
                    <KasmInput
                      id="contact-phone"
                      name="phone"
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
                    <KasmInput
                      id="contact-company"
                      name="company"
                      fullWidth
                      size="small"
                      autoComplete="organization"
                      placeholder="e.g. Apex Technologies LLP"
                      value={formData.company}
                      onChange={(e) => setFormData((current) => ({ ...current, company: e.target.value }))}
                    />
                  </Field>
                </KasmBox>

                <Field id="contact-subject" label="Subject">
                  <KasmDropdownInput
                    id="contact-subject"
                    name="subject"
                    fullWidth
                    size="small"
                    options={SUBJECT_OPTIONS}
                    value={formData.subject}
                    placeholder="Select an inquiry topic"
                    onChange={(e) => setFormData((current) => ({ ...current, subject: e.target.value }))}
                  />
                </Field>

                <Field id="contact-message" label="How can we help?" required>
                  <KasmInput
                    id="contact-message"
                    name="message"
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
                    required
                  />
                </Field>

                <KasmBox
                  sx={{
                    pt: 0.5,
                    display: 'flex',
                    justifyContent: { xs: 'stretch', sm: 'flex-end' },
                    width: { xs: '100%', sm: 'auto' },
                    ml: { sm: 'auto' },
                  }}
                >
                  <Button
                    id="contact-submit-btn"
                    type="submit"
                    variant="contained"
                    disabled={loading}
                    fullWidth
                    startIcon={!loading ? <KasmIcon name="send" size={18} /> : undefined}
                    sx={{
                      borderRadius: '4px',
                      px: 3,
                      py: 1.25,
                      height: 'auto',
                      fontWeight: 700,
                      fontSize: 14,
                      whiteSpace: 'nowrap',
                      boxShadow: '0px 6px 16px rgba(0, 40, 142, 0.20)',
                    }}
                  >
                    {loading
                      ? (loadingStage === 'verifying' ? 'Verifying email…' : 'Sending inquiry…')
                      : 'Submit inquiry'}
                  </Button>
                </KasmBox>
              </KasmStack>
            </KasmBox>
          )}
        </Card>

        <KasmStack spacing={3}>
          <KasmStack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <KasmBox sx={{ color: 'primary.main' }}>
              <KasmIcon name="map-pin" size={20} />
            </KasmBox>
            <KasmTypography component="h3" sx={{lineHeight: 1.3,  fontSize: 20, fontWeight: 800 }}>
              Raipur Office Locations
            </KasmTypography>
          </KasmStack>

          <KasmStack spacing={2}>
            {offices.map((off) => (
              <Card
                key={off.id}
                elevation={0}
                component="article"
                sx={{ ...marketingCardHoverSx, p: marketingCardPadding }}
              >
                <KasmStack spacing={1.5}>
                  <KasmStack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                    <KasmBox
                      sx={{
                        width: 32,
                        height: 32,
                        borderRadius: 1,
                        bgcolor: 'secondary.light',
                        color: 'primary.main',
                        display: 'grid',
                        placeItems: 'center',
                      }}
                    >
                      <KasmIcon name={off.icon} size={18} />
                    </KasmBox>
                    <KasmTypography sx={{ fontWeight: 800, fontSize: 14 }}>{off.city}</KasmTypography>
                  </KasmStack>

                  <KasmTypography sx={{ fontSize: 12, color: 'text.secondary', lineHeight: 1.7 }}>
                    {off.address}
                  </KasmTypography>

                  <KasmStack
                    direction={{ xs: 'column', sm: 'row' }}
                    spacing={1}
                    sx={{
                      pt: 1,
                      borderTop: 1,
                      borderColor: 'divider',
                      alignItems: { xs: 'flex-start', sm: 'center' },
                      justifyContent: 'space-between',
                    }}
                  >
                    <KasmBox
                      component="a"
                      href={`tel:${off.phone}`}
                      sx={{
                        color: 'primary.main',
                        fontWeight: 700,
                        fontSize: 12,
                        textDecoration: 'none',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 0.5,
                        '&:hover': { textDecoration: 'underline' },
                      }}
                    >
                      <KasmIcon name="phone" size={12} />
                      {off.phone}
                    </KasmBox>
                    <KasmBox
                      component="a"
                      href={`mailto:${off.email}`}
                      sx={{
                        color: 'text.secondary',
                        fontSize: 12,
                        textDecoration: 'none',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 0.5,
                        '&:hover': { textDecoration: 'underline' },
                      }}
                    >
                      <KasmIcon name="mail" size={12} />
                      {off.email}
                    </KasmBox>
                  </KasmStack>
                </KasmStack>
              </Card>
            ))}
          </KasmStack>
        </KasmStack>
      </KasmBox>
    </PublicPage>
  );
};
