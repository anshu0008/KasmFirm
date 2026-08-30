import React, { useState, useEffect } from 'react';
import {
  TextField,
  Button,
  Chip,
  IconButton,
  Snackbar,
  Divider,
  CircularProgress,
  Alert,
} from '@mui/material';
import { useAuth } from '../../context/AuthContext';
import { emailService } from '../../services/email/emailService';
import { validateEmailFormat } from '../../utils/emailValidator';

export const AdminSettings = () => {
  const { allowedEmails, updateAllowedEmails, user } = useAuth();
  const [emailList, setEmailList] = useState(allowedEmails);
  const [newEmail, setNewEmail] = useState('');
  const [toast, setToast] = useState(null);

  // EmailJS Configuration State
  const [emailConfig, setEmailConfig] = useState({
    serviceId: '',
    templateId: '',
    publicKey: '',
    firmRecipientEmail: 'contact@kasmco.in',
  });

  // Diagnostic Test State
  const [testEmail, setTestEmail] = useState(user?.email || 'anshuagrawal437@gmail.com');
  const [testLoading, setTestLoading] = useState(false);
  const [testResult, setTestResult] = useState(null);

  useEffect(() => {
    const current = emailService.getConfig();
    setEmailConfig(current);
  }, []);

  const handleAddEmail = (e) => {
    e.preventDefault();
    const check = validateEmailFormat(newEmail);
    if (!check.isValid) {
      setToast(check.error || 'Please enter a valid email address.');
      return;
    }
    const clean = check.cleanEmail;
    if (emailList.includes(clean)) {
      setToast('Email already on whitelist.');
      return;
    }
    const updated = [...emailList, clean];
    setEmailList(updated);
    updateAllowedEmails(updated);
    setNewEmail('');
    setToast(`Added ${clean} to authorized whitelist`);
  };

  const handleRemoveEmail = (target) => {
    if (target === 'anshuagrawal437@gmail.com') {
      setToast('Cannot remove primary Managing Partner address.');
      return;
    }
    const updated = emailList.filter((e) => e !== target);
    setEmailList(updated);
    updateAllowedEmails(updated);
    setToast(`Removed ${target} from whitelist`);
  };

  const handleSaveEmailConfig = (e) => {
    e.preventDefault();
    emailService.saveConfig(emailConfig);
    setToast('EmailJS gateway settings saved successfully.');
  };

  const handleRunDiagnosticTest = async (e) => {
    e.preventDefault();
    const check = validateEmailFormat(testEmail);
    if (!check.isValid) {
      setToast(check.error || 'Please enter a valid recipient email to run the diagnostic test.');
      return;
    }

    setTestLoading(true);
    setTestResult(null);

    try {
      const res = await emailService.testDispatch(check.cleanEmail);
      setTestResult(res);
    } catch (err) {
      setTestResult({
        success: false,
        message: err?.message || 'Diagnostic execution failed.',
      });
    } finally {
      setTestLoading(false);
    }
  };

  const templateVariables = [
    { tag: '{{from_name}}', desc: 'Client / Inquirer full name' },
    { tag: '{{from_email}}', desc: 'Client / Inquirer verified email address' },
    { tag: '{{reply_to}}', desc: 'Direct reply-to header mapped to client email' },
    { tag: '{{to_name}}', desc: 'Firm engagement team / Partner title' },
    { tag: '{{to_email}}', desc: 'Recipient firm email address (contact@kasmco.in)' },
    { tag: '{{phone}}', desc: 'Client contact number' },
    { tag: '{{company}}', desc: 'Client entity / enterprise name' },
    { tag: '{{service}}', desc: 'Selected practice area (Income Tax, GST, Audit, FEMA, etc.)' },
    { tag: '{{subject}}', desc: 'Inquiry subject line' },
    { tag: '{{message}}', desc: 'Client message & requirements' },
    { tag: '{{preferred_date}}', desc: 'Requested appointment window' },
    { tag: '{{preferred_time}}', desc: 'Requested appointment time' },
    { tag: '{{ticket_id}}', desc: 'Unique inquiry tracking code (e.g. KASM-INQ-492102)' },
    { tag: '{{submission_date}}', desc: 'Timestamp of inquiry submission' },
  ];

  return (
    <div className="space-y-8 pb-16 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-[#131b2e] tracking-tight">
          System & Gateway Configuration
        </h1>
        <p className="text-xs text-[#565e74] mt-0.5">
          Manage Google OAuth staff access, EmailJS delivery gateway, client email validation, and ICAI firm credentials.
        </p>
      </div>

      {/* Staff Allowlist Card */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#e3e1eb] luxury-card-shadow space-y-4">
        <div>
          <h3 className="font-bold text-base text-[#131b2e] flex items-center gap-2">
            <span className="material-symbols-outlined text-[#00288e]">security</span>
            Google OAuth Staff Whitelist
          </h3>
          <p className="text-xs text-[#565e74] mt-1">
            Only Google accounts listed below are authorized to access the internal partner portal.
          </p>
        </div>

        <div className="space-y-2 pt-2">
          {emailList.map((em) => (
            <div
              key={em}
              className="flex items-center justify-between p-3 rounded-xl bg-[#fbf8ff] border border-slate-200 text-xs"
            >
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#00288e] text-base">verified_user</span>
                <span className="font-bold text-[#131b2e]">{em}</span>
                {em === 'anshuagrawal437@gmail.com' && (
                  <Chip label="Primary Managing Partner" size="small" color="primary" className="text-[10px] h-5" />
                )}
              </div>

              {em !== 'anshuagrawal437@gmail.com' && (
                <IconButton
                  size="small"
                  onClick={() => handleRemoveEmail(em)}
                  className="text-rose-500 hover:bg-rose-50"
                  title="Remove from Whitelist"
                >
                  <span className="material-symbols-outlined text-sm">delete</span>
                </IconButton>
              )}
            </div>
          ))}
        </div>

        <form onSubmit={handleAddEmail} className="flex gap-2 pt-2">
          <TextField
            id="settings-add-whitelist-email"
            label="Authorize New Google Email"
            size="small"
            fullWidth
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            placeholder="partner@kasmco.in"
          />
          <Button
            type="submit"
            variant="contained"
            className="bg-[#00288e] text-white text-xs font-bold whitespace-nowrap px-4"
          >
            Add to Whitelist
          </Button>
        </form>
      </div>

      {/* EmailJS Gateway Settings Card */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#e3e1eb] luxury-card-shadow space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-bold text-base text-[#131b2e] flex items-center gap-2">
              <span className="material-symbols-outlined text-[#00288e]">forward_to_inbox</span>
              Email Delivery Gateway Configuration
            </h3>
            <p className="text-xs text-[#565e74] mt-1">
              Dispatches partner review notifications directly to the firm inbox. Client email verification is enforced prior to dispatch. Auto-replies can be handled directly via your EmailJS template settings.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-bold text-emerald-700">Gateway Active</span>
          </div>
        </div>

        <form onSubmit={handleSaveEmailConfig} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <TextField
              id="settings-emailjs-service-id"
              label="EmailJS Service ID *"
              size="small"
              fullWidth
              value={emailConfig.serviceId}
              onChange={(e) => setEmailConfig({ ...emailConfig, serviceId: e.target.value })}
              placeholder="e.g. service_default or service_kasm"
              helperText="Find in EmailJS Dashboard > Email Services"
              required
            />
            <TextField
              id="settings-emailjs-public-key"
              label="EmailJS Public Key (User ID) *"
              size="small"
              fullWidth
              value={emailConfig.publicKey}
              onChange={(e) => setEmailConfig({ ...emailConfig, publicKey: e.target.value })}
              placeholder="e.g. pk_live_xxxx or your EmailJS public key"
              helperText="Find in EmailJS Dashboard > Account > API Keys"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <TextField
              id="settings-emailjs-template-id"
              label="Inquiry / Consultation Template ID *"
              size="small"
              fullWidth
              value={emailConfig.templateId}
              onChange={(e) => setEmailConfig({ ...emailConfig, templateId: e.target.value })}
              placeholder="e.g. template_consultation or template_inquiry"
              helperText="Email template configured in your EmailJS dashboard"
              required
            />
            <TextField
              id="settings-firm-recipient-email"
              label="Firm Recipient Inbox"
              size="small"
              fullWidth
              value={emailConfig.firmRecipientEmail || 'contact@kasmco.in'}
              onChange={(e) => setEmailConfig({ ...emailConfig, firmRecipientEmail: e.target.value })}
              placeholder="contact@kasmco.in"
              helperText="Passed as {{to_email}} in dispatch parameters"
            />
          </div>

          <div className="flex justify-end">
            <Button
              id="save-email-gateway-settings-btn"
              type="submit"
              variant="contained"
              className="bg-[#00288e] text-white text-xs font-bold px-6 py-2.5 rounded-lg shadow-sm"
              startIcon={<span className="material-symbols-outlined text-base">save</span>}
            >
              Save Gateway Configuration
            </Button>
          </div>
        </form>

        <Divider />

        {/* Live Gateway Diagnostics & Test Dispatch */}
        <div className="space-y-4 pt-2">
          <div>
            <h4 className="font-bold text-sm text-[#131b2e] flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[#00288e] text-base">network_check</span>
              Live Gateway Diagnostics & Dispatch Test
            </h4>
            <p className="text-xs text-[#565e74] mt-0.5">
              Validate recipient email format and verify EmailJS template parameters and gateway delivery in real-time.
            </p>
          </div>

          <form onSubmit={handleRunDiagnosticTest} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            <div className="sm:col-span-8">
              <TextField
                id="settings-test-email-input"
                label="Test Recipient Email"
                size="small"
                fullWidth
                type="email"
                value={testEmail}
                onChange={(e) => setTestEmail(e.target.value)}
                placeholder="youremail@example.com"
                required
              />
            </div>

            <div className="sm:col-span-4">
              <Button
                id="run-emailjs-diagnostic-test-btn"
                type="submit"
                variant="outlined"
                disabled={testLoading}
                fullWidth
                className="border-[#00288e] text-[#00288e] hover:bg-[#dae2fd]/30 text-xs font-bold py-2 rounded-lg"
              >
                {testLoading ? (
                  <div className="flex items-center gap-2">
                    <CircularProgress size={16} color="inherit" />
                    <span>Verifying & Sending...</span>
                  </div>
                ) : (
                  'Run Test Dispatch'
                )}
              </Button>
            </div>
          </form>

          {testResult && (
            <div className={`p-4 rounded-xl text-xs space-y-2 border ${testResult.success ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-rose-50 border-rose-200 text-rose-900'}`}>
              <div className="flex items-center gap-2 font-bold">
                <span className="material-symbols-outlined text-base">
                  {testResult.success ? 'check_circle' : 'error'}
                </span>
                <span>{testResult.message}</span>
              </div>
            </div>
          )}
        </div>

        <Divider />

        {/* EmailJS Template Variables Reference */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-xs uppercase tracking-wider text-[#565e74]">
              Supported EmailJS Template Variables Reference
            </h4>
            <span className="text-[11px] text-[#00288e] font-semibold">14 Parameters Ready</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            {templateVariables.map((v) => (
              <div
                key={v.tag}
                className="p-2.5 bg-[#fbf8ff] rounded-lg border border-slate-200 flex items-start gap-2"
              >
                <code className="text-[#00288e] font-bold bg-[#dae2fd]/50 px-1.5 py-0.5 rounded text-[11px] select-all">
                  {v.tag}
                </code>
                <span className="text-[#565e74] text-[11px] leading-tight mt-0.5">{v.desc}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Firm Registration Card */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#e3e1eb] luxury-card-shadow space-y-4">
        <h3 className="font-bold text-base text-[#131b2e]">Firm Registration & ICAI Credentials</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-3 bg-[#fbf8ff] rounded-xl border border-slate-200">
            <span className="text-[10px] uppercase font-bold text-[#565e74]">Firm Registration Number (FRN)</span>
            <div className="font-bold text-sm text-[#00288e]">148920W</div>
          </div>
          <div className="p-3 bg-[#fbf8ff] rounded-xl border border-slate-200">
            <span className="text-[10px] uppercase font-bold text-[#565e74]">Statutory Jurisdiction</span>
            <div className="font-bold text-sm text-[#131b2e]">Western India Regional Council (WIRC), Mumbai</div>
          </div>
        </div>
      </div>

      {/* Toast Notification */}
      <Snackbar
        open={Boolean(toast)}
        autoHideDuration={3500}
        onClose={() => setToast(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity="success" onClose={() => setToast(null)}>
          {toast}
        </Alert>
      </Snackbar>
    </div>
  );
};
