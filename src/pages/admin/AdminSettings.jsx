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
  Tooltip,
} from '@mui/material';
import { useAuth } from '../../context/AuthContext';
import { emailService } from '../../services/email/emailService';
import { supabaseClientManager } from '../../services/supabase/supabaseClient';
import { resendService } from '../../services/resend/resendService';
import { api } from '../../services/api';
import { validateEmailFormat } from '../../utils/emailValidator';

export const AdminSettings = () => {
  const { allowedEmails, updateAllowedEmails, user } = useAuth();
  const [emailList, setEmailList] = useState(allowedEmails);
  const [newEmail, setNewEmail] = useState('');
  const [toast, setToast] = useState(null);

  // Supabase Configuration State
  const [supabaseConfig, setSupabaseConfig] = useState({
    url: '',
    anonKey: '',
  });
  const [supabaseTesting, setSupabaseTesting] = useState(false);
  const [supabaseStatus, setSupabaseStatus] = useState(null);
  const [syncingData, setSyncingData] = useState(false);
  const [syncResult, setSyncResult] = useState(null);
  const [sqlCopied, setSqlCopied] = useState(false);

  // Resend API Configuration State
  const [resendConfig, setResendConfig] = useState({
    apiKey: '',
    fromEmail: 'KASM Briefings <newsletter@kasmco.in>',
  });
  const [resendTesting, setResendTesting] = useState(false);
  const [resendTestEmail, setResendTestEmail] = useState(user?.email || 'anshuagrawal437@gmail.com');
  const [resendTestResult, setResendTestResult] = useState(null);

  // EmailJS Configuration State
  const [emailConfig, setEmailConfig] = useState({
    serviceId: '',
    templateId: '',
    publicKey: '',
    firmRecipientEmail: 'contact@kasmco.in',
  });

  // Diagnostic Test State for EmailJS
  const [testEmail, setTestEmail] = useState(user?.email || 'anshuagrawal437@gmail.com');
  const [testLoading, setTestLoading] = useState(false);
  const [testResult, setTestResult] = useState(null);

  useEffect(() => {
    // Load EmailJS config
    setEmailConfig(emailService.getConfig());
    // Load Supabase config
    setSupabaseConfig(supabaseClientManager.getConfig());
    // Load Resend config
    setResendConfig(resendService.getConfig());

    // Auto-ping Supabase if configured
    if (supabaseClientManager.isConfigured()) {
      supabaseClientManager.testConnection().then(setSupabaseStatus);
    }
  }, []);

  // Supabase actions
  const handleSaveSupabaseConfig = (e) => {
    e.preventDefault();
    supabaseClientManager.saveConfig(supabaseConfig);
    setToast('Supabase connection settings saved.');
    handleTestSupabase();
  };

  const handleTestSupabase = async () => {
    setSupabaseTesting(true);
    setSupabaseStatus(null);
    try {
      const res = await supabaseClientManager.testConnection(supabaseConfig.url, supabaseConfig.anonKey);
      setSupabaseStatus(res);
    } catch (err) {
      setSupabaseStatus({ success: false, message: err.message });
    } finally {
      setSupabaseTesting(false);
    }
  };

  const handleCopySchemaSQL = () => {
    const sql = supabaseClientManager.getSupabaseSchemaSQL();
    navigator.clipboard.writeText(sql);
    setSqlCopied(true);
    setToast('PostgreSQL SQL Schema copied to clipboard! Paste into Supabase SQL Editor.');
    setTimeout(() => setSqlCopied(false), 3000);
  };

  const handleSyncToSupabase = async () => {
    setSyncingData(true);
    setSyncResult(null);
    try {
      const res = await api.syncLocalDataToSupabase();
      setSyncResult({
        success: true,
        message: `Successfully synchronized ${res.insights} insights, ${res.subscribers} subscribers, ${res.newsletters} newsletters, and ${res.consultations} consultations to Supabase DB.`,
      });
      setToast('Data synchronized with Supabase DB!');
    } catch (err) {
      setSyncResult({
        success: false,
        message: err.message || 'Sync failed. Ensure tables are created first using the SQL script.',
      });
    } finally {
      setSyncingData(false);
    }
  };

  // Resend actions
  const handleSaveResendConfig = (e) => {
    e.preventDefault();
    resendService.saveConfig(resendConfig);
    setToast('Resend email API settings saved.');
  };

  const handleTestResend = async (e) => {
    e.preventDefault();
    setResendTesting(true);
    setResendTestResult(null);
    try {
      const res = await resendService.sendTestEmail(resendTestEmail);
      setResendTestResult(res);
    } catch (err) {
      setResendTestResult({ success: false, message: err.message });
    } finally {
      setResendTesting(false);
    }
  };

  // Whitelist actions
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

  // EmailJS actions
  const handleSaveEmailConfig = (e) => {
    e.preventDefault();
    emailService.saveConfig(emailConfig);
    setToast('EmailJS gateway settings saved successfully.');
  };

  const handleRunDiagnosticTest = async (e) => {
    e.preventDefault();
    const check = validateEmailFormat(testEmail);
    if (!check.isValid) {
      setToast(check.error || 'Please enter a valid recipient email.');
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

  return (
    <div className="space-y-8 pb-20 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-[#131b2e] tracking-tight">
          System & Architecture Configuration
        </h1>
        <p className="text-xs text-[#565e74] mt-0.5">
          Manage Supabase PostgreSQL backend, Resend email broadcasting, EmailJS client dispatch gateway, and Google OAuth access.
        </p>
      </div>

      {/* ========================================================================= */}
      {/* 1. SUPABASE BACKEND CONFIGURATION CARD                                    */}
      {/* ========================================================================= */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#e3e1eb] luxury-card-shadow space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#00288e] text-2xl">database</span>
              <h3 className="font-bold text-base text-[#131b2e]">
                Supabase PostgreSQL Backend & Storage
              </h3>
            </div>
            <p className="text-xs text-[#565e74] mt-1">
              Connect to your Supabase project to persist consultations, insights, subscribers, and newsletters with Row Level Security (RLS).
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                supabaseStatus?.success ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400'
              }`}
            />
            <span
              className={`text-xs font-bold ${
                supabaseStatus?.success ? 'text-emerald-700' : 'text-amber-700'
              }`}
            >
              {supabaseStatus?.success ? 'Supabase Connected' : 'Local Fallback / Standby'}
            </span>
          </div>
        </div>

        <form onSubmit={handleSaveSupabaseConfig} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <TextField
              id="settings-supabase-url"
              label="Supabase Project URL *"
              size="small"
              fullWidth
              value={supabaseConfig.url}
              onChange={(e) => setSupabaseConfig({ ...supabaseConfig, url: e.target.value })}
              placeholder="https://xyzabcdefghijklm.supabase.co"
              helperText="Find in Supabase Dashboard > Project Settings > API"
            />
            <TextField
              id="settings-supabase-anon-key"
              label="Supabase Anon / Public Key *"
              size="small"
              fullWidth
              value={supabaseConfig.anonKey}
              onChange={(e) => setSupabaseConfig({ ...supabaseConfig, anonKey: e.target.value })}
              placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
              helperText="Public client key with safe Row Level Security"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2">
              <Button
                id="test-supabase-connection-btn"
                type="button"
                variant="outlined"
                disabled={supabaseTesting || !supabaseConfig.url}
                onClick={handleTestSupabase}
                className="border-[#00288e] text-[#00288e] text-xs font-bold py-1.5 px-3 rounded-lg hover:bg-[#dae2fd]/30"
              >
                {supabaseTesting ? (
                  <div className="flex items-center gap-1.5">
                    <CircularProgress size={14} color="inherit" />
                    <span>Pinging Supabase...</span>
                  </div>
                ) : (
                  'Test Connection'
                )}
              </Button>

              <Button
                id="copy-supabase-sql-btn"
                type="button"
                variant="outlined"
                onClick={handleCopySchemaSQL}
                className="border-slate-300 text-slate-700 text-xs font-bold py-1.5 px-3 rounded-lg hover:bg-slate-50 flex items-center gap-1"
              >
                <span className="material-symbols-outlined text-sm">{sqlCopied ? 'check' : 'content_copy'}</span>
                <span>{sqlCopied ? 'SQL Copied!' : 'Copy SQL Migration Schema'}</span>
              </Button>
            </div>

            <div className="flex items-center gap-2">
              <Button
                id="sync-local-to-supabase-btn"
                type="button"
                variant="outlined"
                disabled={syncingData || !supabaseClientManager.isConfigured()}
                onClick={handleSyncToSupabase}
                className="border-emerald-600 text-emerald-700 text-xs font-bold py-1.5 px-3 rounded-lg hover:bg-emerald-50"
              >
                {syncingData ? (
                  <div className="flex items-center gap-1.5">
                    <CircularProgress size={14} color="inherit" />
                    <span>Syncing Data...</span>
                  </div>
                ) : (
                  'Sync Local Data to Supabase'
                )}
              </Button>

              <Button
                id="save-supabase-settings-btn"
                type="submit"
                variant="contained"
                className="bg-[#00288e] text-white text-xs font-bold px-4 py-2 rounded-lg shadow-sm"
              >
                Save Supabase Credentials
              </Button>
            </div>
          </div>
        </form>

        {supabaseStatus && (
          <div
            className={`p-4 rounded-xl text-xs space-y-1.5 border ${
              supabaseStatus.success
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-rose-50 border-rose-200 text-rose-900'
            }`}
          >
            <div className="flex items-center gap-2 font-bold">
              <span className="material-symbols-outlined text-base">
                {supabaseStatus.success ? 'check_circle' : 'error'}
              </span>
              <span>{supabaseStatus.message}</span>
            </div>
            {supabaseStatus.tablesPending && (
              <p className="text-[11px] text-amber-800 font-medium pl-6">
                Tip: Click <strong>"Copy SQL Migration Schema"</strong> above, open your Supabase Dashboard &gt; SQL Editor, paste and click "Run" to initialize all tables and security policies.
              </p>
            )}
          </div>
        )}

        {syncResult && (
          <div
            className={`p-4 rounded-xl text-xs space-y-1 border ${
              syncResult.success
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-rose-50 border-rose-200 text-rose-900'
            }`}
          >
            <div className="flex items-center gap-2 font-bold">
              <span className="material-symbols-outlined text-base">
                {syncResult.success ? 'cloud_done' : 'error'}
              </span>
              <span>{syncResult.message}</span>
            </div>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* 2. RESEND EMAIL API GATEWAY CARD (For Newsletters)                        */}
      {/* ========================================================================= */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#e3e1eb] luxury-card-shadow space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#00288e] text-2xl">mark_email_read</span>
              <h3 className="font-bold text-base text-[#131b2e]">
                Resend Email API (Newsletter Broadcast Engine)
              </h3>
            </div>
            <p className="text-xs text-[#565e74] mt-1">
              Delivers executive financial briefings to active subscribers via Resend's high-deliverability email infrastructure.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                resendConfig.apiKey ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'
              }`}
            />
            <span className="text-xs font-bold text-[#131b2e]">
              {resendConfig.apiKey ? 'Resend Configured' : 'Preview Simulator Mode'}
            </span>
          </div>
        </div>

        <form onSubmit={handleSaveResendConfig} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <TextField
              id="settings-resend-api-key"
              label="Resend API Key"
              size="small"
              fullWidth
              type="password"
              value={resendConfig.apiKey}
              onChange={(e) => setResendConfig({ ...resendConfig, apiKey: e.target.value })}
              placeholder="re_123456789_abcdef..."
              helperText="Find in resend.com > API Keys"
            />
            <TextField
              id="settings-resend-from-email"
              label="Broadcast Sender Name & Address"
              size="small"
              fullWidth
              value={resendConfig.fromEmail}
              onChange={(e) => setResendConfig({ ...resendConfig, fromEmail: e.target.value })}
              placeholder="KASM Briefings <newsletter@kasmco.in>"
              helperText="Verified sending domain configured in Resend"
            />
          </div>

          <div className="flex justify-end">
            <Button
              id="save-resend-settings-btn"
              type="submit"
              variant="contained"
              className="bg-[#00288e] text-white text-xs font-bold px-4 py-2 rounded-lg shadow-sm"
            >
              Save Resend Gateway Settings
            </Button>
          </div>
        </form>

        <Divider />

        {/* Resend Test Email Trigger */}
        <div className="space-y-3 pt-1">
          <h4 className="font-bold text-xs uppercase tracking-wider text-[#565e74]">
            Send Test Briefing via Resend
          </h4>
          <form onSubmit={handleTestResend} className="flex gap-2">
            <TextField
              id="settings-resend-test-email"
              label="Test Recipient Email"
              size="small"
              fullWidth
              value={resendTestEmail}
              onChange={(e) => setResendTestEmail(e.target.value)}
              placeholder="test@example.com"
            />
            <Button
              id="send-resend-test-btn"
              type="submit"
              variant="outlined"
              disabled={resendTesting}
              className="border-[#00288e] text-[#00288e] hover:bg-[#dae2fd]/30 text-xs font-bold whitespace-nowrap px-4"
            >
              {resendTesting ? <CircularProgress size={16} color="inherit" /> : 'Send Test Briefing'}
            </Button>
          </form>

          {resendTestResult && (
            <div
              className={`p-3.5 rounded-xl text-xs flex items-center gap-2 border ${
                resendTestResult.success
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-rose-50 border-rose-200 text-rose-900'
              }`}
            >
              <span className="material-symbols-outlined text-base">
                {resendTestResult.success ? 'check_circle' : 'error'}
              </span>
              <span>{resendTestResult.message}</span>
            </div>
          )}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. EMAILJS DELIVERY GATEWAY (Consultations & Inquiries)                   */}
      {/* ========================================================================= */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#e3e1eb] luxury-card-shadow space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#00288e] text-2xl">forward_to_inbox</span>
              <h3 className="font-bold text-base text-[#131b2e]">
                EmailJS Delivery Gateway (Consultation Inquiries)
              </h3>
            </div>
            <p className="text-xs text-[#565e74] mt-1">
              Dispatches partner review notifications directly to the firm inbox. Client email verification is enforced prior to dispatch. Auto-replies can be handled directly via your EmailJS template settings.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-bold text-emerald-700">EmailJS Active</span>
          </div>
        </div>

        <form onSubmit={handleSaveEmailConfig} className="space-y-4">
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
              className="bg-[#00288e] text-white text-xs font-bold px-4 py-2 rounded-lg shadow-sm"
            >
              Save EmailJS Gateway Settings
            </Button>
          </div>
        </form>

        <Divider />

        {/* Live Gateway Diagnostics & Test Dispatch */}
        <div className="space-y-3 pt-1">
          <h4 className="font-bold text-xs uppercase tracking-wider text-[#565e74]">
            EmailJS Diagnostic Test
          </h4>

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
                    <span>Verifying...</span>
                  </div>
                ) : (
                  'Run Test Dispatch'
                )}
              </Button>
            </div>
          </form>

          {testResult && (
            <div
              className={`p-3.5 rounded-xl text-xs flex items-center gap-2 border ${
                testResult.success
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-rose-50 border-rose-200 text-rose-900'
              }`}
            >
              <span className="material-symbols-outlined text-base">
                {testResult.success ? 'check_circle' : 'error'}
              </span>
              <span>{testResult.message}</span>
            </div>
          )}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 4. GOOGLE OAUTH STAFF WHITELIST                                           */}
      {/* ========================================================================= */}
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
