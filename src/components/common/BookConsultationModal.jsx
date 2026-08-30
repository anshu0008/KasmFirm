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
import { emailService } from '../../services/email/emailService';
import { validateEmailFormat, verifyClientEmailAsync } from '../../utils/emailValidator';
import confetti from 'canvas-confetti';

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
  const [resultMessage, setResultMessage] = useState('');
  const [error, setError] = useState(null);

  const handleEmailBlur = () => {
    if (!formData.email) {
      setEmailStatus({ checked: false, isValid: false, error: null });
      return;
    }
    const val = validateEmailFormat(formData.email);
    setEmailStatus({
      checked: true,
      isValid: val.isValid,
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
        error: check.error,
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.fullName || !formData.email || !formData.phone) {
      setError('Please fill in your Full Name, Email, and Phone number.');
      return;
    }

    // 1. Initial format check
    const formatCheck = validateEmailFormat(formData.email);
    if (!formatCheck.isValid) {
      setError(formatCheck.error || 'Please enter a valid business or personal email address.');
      setEmailStatus({ checked: true, isValid: false, error: formatCheck.error });
      return;
    }

    setLoading(true);
    setLoadingStage('verifying');
    setError(null);

    try {
      // 2. Perform verification with circular progress loader
      const verification = await verifyClientEmailAsync(formData.email);
      setEmailStatus({
        checked: true,
        isValid: verification.isValid,
        error: verification.error,
      });

      if (!verification.isValid) {
        setError(verification.error || 'Email verification failed. Please check the address entered.');
        setLoading(false);
        setLoadingStage('');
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
      const res = await emailService.sendConsultationEmail({
        from_name: formData.fullName,
        from_email: verification.cleanEmail,
        phone: formData.phone,
        company: formData.company,
        service: formData.serviceInterestedIn,
        preferred_date: formData.preferredDate,
        preferred_time: formData.preferredTime,
        message: formData.message,
      });

      setResultMessage(res.message);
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
      setError(err?.message || 'An unexpected error occurred while scheduling. Please check your email or call our office directly.');
    } finally {
      setLoading(false);
      setLoadingStage('');
    }
  };

  const handleResetAndClose = () => {
    setSuccess(false);
    setError(null);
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

  return (
    <Dialog
      open={open}
      onClose={handleResetAndClose}
      maxWidth="sm"
      fullWidth
      slotProps={{
        paper: {
          style: {
            borderRadius: 16,
            padding: 8,
          },
        },
      }}
    >
      <div className="relative p-6 sm:p-8">
        <button
          id="close-consultation-modal"
          onClick={handleResetAndClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 p-2 rounded-full hover:bg-slate-100 transition-colors"
          aria-label="Close modal"
        >
          <span className="material-symbols-outlined text-2xl">close</span>
        </button>

        {success ? (
          <div className="py-8 text-center space-y-4">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
              <span className="material-symbols-outlined text-3xl">verified</span>
            </div>
            <h3 className="text-2xl font-bold text-[#131b2e]">Consultation Request Confirmed</h3>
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
                className="bg-[#00288e] text-white px-8 py-2.5 rounded-lg font-semibold shadow"
              >
                Done
              </Button>
            </div>
          </div>
        ) : (
          <div>
            <div className="mb-6">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-[#dae2fd] text-[#00288e] text-xs font-bold uppercase tracking-wider mb-2">
                <span className="material-symbols-outlined text-sm">calendar_month</span>
                Partner Consultation
              </div>
              <h2 className="text-2xl font-bold text-[#131b2e] tracking-tight">
                Schedule a Strategic Financial Advisory
              </h2>
              <p className="text-sm text-[#444653] mt-1">
                Direct consultation with our Chartered Accountants on tax, audit, FEMA, or incorporation.
              </p>
            </div>

            {error && (
              <Alert severity="error" className="mb-4">
                {error}
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TextField
                  id="consultation-name-input"
                  label="Full Name *"
                  fullWidth
                  size="small"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  placeholder="e.g. Vikram Mehta"
                  required
                />
                <div>
                  <TextField
                    id="consultation-email-input"
                    label="Business Email *"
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
                              <span className="material-symbols-outlined text-emerald-500 text-lg" title="Valid format">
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
                    placeholder="vikram@company.com"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TextField
                  id="consultation-phone-input"
                  label="Phone / WhatsApp *"
                  fullWidth
                  size="small"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+91 98200 00000"
                  required
                />
                <TextField
                  id="consultation-company-input"
                  label="Company / Enterprise"
                  fullWidth
                  size="small"
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  placeholder="e.g. Apex Technologies LLP"
                />
              </div>

              <TextField
                id="consultation-service-select"
                select
                label="Area of Consultation"
                fullWidth
                size="small"
                value={formData.serviceInterestedIn}
                onChange={(e) => setFormData({ ...formData, serviceInterestedIn: e.target.value })}
              >
                {initialServices.map((service) => (
                  <MenuItem key={service.id} value={service.title}>
                    {service.title} ({service.badge})
                  </MenuItem>
                ))}
                <MenuItem value="General Financial Advisory">General Financial Advisory & Other</MenuItem>
              </TextField>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TextField
                  id="consultation-date-input"
                  label="Preferred Date"
                  type="date"
                  fullWidth
                  size="small"
                  slotProps={{ inputLabel: { shrink: true } }}
                  value={formData.preferredDate}
                  onChange={(e) => setFormData({ ...formData, preferredDate: e.target.value })}
                />
                <TextField
                  id="consultation-time-select"
                  select
                  label="Preferred Time Window"
                  fullWidth
                  size="small"
                  value={formData.preferredTime}
                  onChange={(e) => setFormData({ ...formData, preferredTime: e.target.value })}
                >
                  <MenuItem value="10:00 AM">Morning (10:00 AM - 12:00 PM)</MenuItem>
                  <MenuItem value="02:00 PM">Afternoon (02:00 PM - 04:00 PM)</MenuItem>
                  <MenuItem value="05:00 PM">Evening (05:00 PM - 07:00 PM)</MenuItem>
                </TextField>
              </div>

              <TextField
                id="consultation-message-input"
                label="Brief Description of Your Requirements"
                multiline
                rows={3}
                fullWidth
                size="small"
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                placeholder="Share any key context (e.g. upcoming FDI inflow, pending IT scrutiny, incorporation timeline)..."
              />

              <div className="pt-2">
                <Button
                  id="consultation-submit-button"
                  type="submit"
                  variant="contained"
                  fullWidth
                  disabled={loading}
                  className="bg-[#00288e] hover:bg-[#1e40af] text-white py-3 rounded-lg font-bold shadow-md transition-all flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <div className="flex items-center gap-2">
                      <CircularProgress size={18} color="inherit" />
                      <span>
                        {loadingStage === 'verifying'
                          ? 'Verifying client email...'
                          : 'Confirming booking...'}
                      </span>
                    </div>
                  ) : (
                    <>
                      <span className="material-symbols-outlined text-lg">send</span>
                      <span>Confirm Consultation Booking</span>
                    </>
                  )}
                </Button>
                <p className="text-center text-xs text-[#757785] mt-2.5">
                  100% Confidential. Governed by ICAI Professional Standards & Non-Disclosure Covenants.
                </p>
              </div>
            </form>
          </div>
        )}
      </div>
    </Dialog>
  );
};
