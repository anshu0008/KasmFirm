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
  MenuItem,
} from '@mui/material';
import { useAuth } from '../../context/AuthContext';
import { emailService } from '../../services/email/emailService';
import { supabaseClientManager } from '../../services/supabase/supabaseClient';
import { resendService } from '../../services/resend/resendService';
import { api } from '../../services/api';
import { validateEmailFormat } from '../../utils/emailValidator';
import { UserRoles, PermissionModules, DefaultRolePermissions } from '../../types';
import { Switch, FormControlLabel } from '@mui/material';

export const AdminSettings = () => {
  const {
    allowedEmails,
    updateAllowedEmails,
    user,
    isManagingPartner,
    staffMembers,
    addStaffMember,
    removeStaffMember,
    rolePermissions,
    toggleRolePermission,
    resetRolePermissions,
  } = useAuth();
  const [emailList, setEmailList] = useState(allowedEmails);
  const [newEmail, setNewEmail] = useState('');
  const [activeRoleTab, setActiveRoleTab] = useState(UserRoles.STAFF_ASSOCIATE);
  const [newStaff, setNewStaff] = useState({
    name: '',
    email: '',
    role: 'Associate CA',
  });
  const [staffLoading, setStaffLoading] = useState(false);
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
      {/* 4. STAFF MEMBERS & ROLE-BASED ACCESS CONTROL (RBAC)                       */}
      {/* ========================================================================= */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#e3e1eb] luxury-card-shadow space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-base text-[#131b2e] flex items-center gap-2">
              <span className="material-symbols-outlined text-[#00288e]">badge</span>
              Staff Directory & Role-Based Access Control (RBAC)
            </h3>
            <p className="text-xs text-[#565e74] mt-1">
              Configure partner roles, editorial privileges, and Google Workspace OAuth access control for firm personnel.
            </p>
          </div>

          <div className="flex items-center gap-1.5 bg-[#f4f2fc] px-3 py-1.5 rounded-xl border border-slate-200">
            <span className="text-[11px] text-[#565e74]">Your Active Role:</span>
            <Chip
              label={user?.role || 'Managing Partner'}
              size="small"
              className="text-[10px] h-5 font-bold bg-[#00288e] text-white"
            />
          </div>
        </div>

        {/* Roles & Permissions Reference Legend */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="p-3 bg-[#fbf8ff] rounded-xl border border-slate-200 space-y-1">
            <div className="font-bold text-[#00288e] flex items-center gap-1">
              <span className="material-symbols-outlined text-sm">admin_panel_settings</span>
              <span>Managing Partner</span>
            </div>
            <p className="text-[11px] text-[#565e74]">
              Full Super Admin: Unrestricted access to all dashboard analytics, insights, newsletters, subscribers, media, security, and staff whitelist.
            </p>
          </div>

          <div className="p-3 bg-[#fbf8ff] rounded-xl border border-slate-200 space-y-1">
            <div className="font-bold text-[#131b2e] flex items-center gap-1">
              <span className="material-symbols-outlined text-sm">edit_note</span>
              <span>Senior Partner</span>
            </div>
            <p className="text-[11px] text-[#565e74]">
              Partner Access: Full access to all business modules except Settings & Security configuration.
            </p>
          </div>

          <div className="p-3 bg-[#fbf8ff] rounded-xl border border-slate-200 space-y-1">
            <div className="font-bold text-slate-700 flex items-center gap-1">
              <span className="material-symbols-outlined text-sm">assignment_ind</span>
              <span>Associate CA</span>
            </div>
            <p className="text-[11px] text-[#565e74]">
              Staff Contributor: Strictly limited to Media Library and Insights & Articles authoring.
            </p>
          </div>
        </div>

        {/* Dynamic RBAC Permission Toggle Matrix */}
        <div className="p-4 sm:p-5 bg-[#fbf8ff] rounded-xl border border-slate-200 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
            <div>
              <h4 className="font-bold text-sm text-[#131b2e] flex items-center gap-1.5">
                <span className="material-symbols-outlined text-base text-[#00288e]">tune</span>
                Role Permission Management & Toggle Matrix
              </h4>
              <p className="text-[11px] text-[#565e74] mt-0.5">
                Configure live granular feature privileges and module access for each firm employee tier.
              </p>
            </div>
            {isManagingPartner && (
              <Button
                variant="outlined"
                size="small"
                onClick={() => {
                  resetRolePermissions();
                  setToast('Role permissions reset to default security matrix.');
                }}
                className="text-xs font-semibold border-slate-300 text-slate-700 hover:bg-slate-100 self-start sm:self-auto"
                startIcon={<span className="material-symbols-outlined text-xs">restart_alt</span>}
              >
                Reset to Default
              </Button>
            )}
          </div>

          {/* Role Tabs */}
          <div className="flex gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
            {Object.values(UserRoles).map((role) => {
              const isActive = activeRoleTab === role;
              return (
                <button
                  key={role}
                  type="button"
                  onClick={() => setActiveRoleTab(role)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
                    isActive
                      ? 'bg-[#00288e] text-white shadow-sm'
                      : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
                  }`}
                >
                  <span className="material-symbols-outlined text-sm">
                    {role === UserRoles.MANAGING_PARTNER
                      ? 'admin_panel_settings'
                      : role === UserRoles.SENIOR_PARTNER
                      ? 'edit_note'
                      : 'assignment_ind'}
                  </span>
                  <span>{role}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                      isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {(rolePermissions?.[role] || DefaultRolePermissions[role] || []).length} active
                  </span>
                </button>
              );
            })}
          </div>

          {/* Permissions Toggle List for Selected Role */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            {PermissionModules.map((module) => {
              const currentRolePerms = rolePermissions?.[activeRoleTab] || DefaultRolePermissions[activeRoleTab] || [];
              const isEnabled = currentRolePerms.includes(module.id);
              const isOwnerRole = activeRoleTab === UserRoles.MANAGING_PARTNER && (module.id === 'manage_settings' || module.id === 'manage_staff_roles');

              return (
                <div
                  key={module.id}
                  className={`p-3 rounded-xl border transition-colors flex items-start justify-between gap-3 ${
                    isEnabled
                      ? 'bg-white border-[#00288e]/20 shadow-xs'
                      : 'bg-slate-50 border-slate-200 opacity-75'
                  }`}
                >
                  <div className="min-w-0 pr-2">
                    <div className="flex items-center gap-2">
                      <span className={`font-bold text-xs ${isEnabled ? 'text-[#131b2e]' : 'text-slate-500'}`}>
                        {module.label}
                      </span>
                      {isEnabled && (
                        <span className="bg-emerald-100 text-emerald-800 text-[9px] font-bold px-1.5 py-0.5 rounded">
                          GRANTED
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#565e74] mt-0.5 leading-snug">
                      {module.description}
                    </p>
                    <code className="text-[10px] text-slate-400 font-mono mt-1 block">
                      ID: {module.id}
                    </code>
                  </div>

                  <div className="pt-0.5 flex-shrink-0">
                    <Switch
                      size="small"
                      checked={isEnabled}
                      disabled={!isManagingPartner || isOwnerRole}
                      onChange={() => {
                        toggleRolePermission(activeRoleTab, module.id);
                        setToast(`Updated ${activeRoleTab} permission: ${module.label}`);
                      }}
                      sx={{
                        '& .MuiSwitch-switchBase.Mui-checked': {
                          color: '#00288e',
                        },
                        '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                          backgroundColor: '#00288e',
                        },
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {!isManagingPartner && (
            <p className="text-[11px] text-amber-700 bg-amber-50 p-2.5 rounded-lg border border-amber-200">
              Note: Only Managing Partners have administrative authority to toggle role permissions.
            </p>
          )}
        </div>

        {/* Staff Members List */}
        <div className="space-y-3 pt-2">
          <h4 className="font-bold text-xs uppercase tracking-wider text-[#565e74]">
            Authorized Team Directory ({staffMembers.length} Members)
          </h4>

          <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
            {staffMembers.map((member) => (
              <div
                key={member.id}
                className="flex items-center justify-between p-3.5 bg-white hover:bg-[#fbf8ff] transition-colors text-xs"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={member.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'}
                    alt={member.name}
                    className="w-9 h-9 rounded-full object-cover border border-slate-200"
                  />
                  <div>
                    <div className="font-bold text-[#131b2e] flex items-center gap-2">
                      <span>{member.name}</span>
                      {member.email === 'anshuagrawal437@gmail.com' && (
                        <span className="bg-amber-100 text-amber-900 text-[9px] font-extrabold px-1.5 py-0.5 rounded">
                          PRIMARY OWNER
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-[#565e74]">{member.email}</div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Chip
                    label={member.role}
                    size="small"
                    className={`text-[10px] h-6 font-semibold ${
                      member.role === 'Managing Partner'
                        ? 'bg-[#00288e]/10 text-[#00288e]'
                        : member.role === 'Senior Partner'
                        ? 'bg-purple-100 text-purple-900'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  />

                  {member.email !== 'anshuagrawal437@gmail.com' && isManagingPartner && (
                    <IconButton
                      size="small"
                      onClick={() => removeStaffMember(member.id, member.email)}
                      className="text-rose-500 hover:bg-rose-50"
                      title="Revoke Staff Authorization"
                    >
                      <span className="material-symbols-outlined text-sm">delete</span>
                    </IconButton>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Add New Authorized Staff */}
        {isManagingPartner ? (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const check = validateEmailFormat(newStaff.email);
              if (!check.isValid) {
                setToast(check.error || 'Please enter a valid email.');
                return;
              }
              if (!newStaff.name.trim()) {
                setToast('Please enter the staff member name.');
                return;
              }
              setStaffLoading(true);
              try {
                await addStaffMember({
                  name: newStaff.name.trim(),
                  email: check.cleanEmail,
                  role: newStaff.role,
                  avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
                });
                setNewStaff({ name: '', email: '', role: 'Associate CA' });
                setToast(`Authorized ${newStaff.name} as ${newStaff.role}`);
              } catch (err) {
                setToast(err.message || 'Failed to add staff member.');
              } finally {
                setStaffLoading(false);
              }
            }}
            className="p-4 bg-[#fbf8ff] rounded-xl border border-slate-200 space-y-3"
          >
            <div className="font-bold text-xs text-[#131b2e]">Authorize & Invite New Personnel</div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <TextField
                id="staff-new-name"
                label="Full Name *"
                size="small"
                value={newStaff.name}
                onChange={(e) => setNewStaff({ ...newStaff, name: e.target.value })}
                placeholder="e.g. CA Ramesh Gupta"
                required
              />
              <TextField
                id="staff-new-email"
                label="Google Workspace Email *"
                size="small"
                type="email"
                value={newStaff.email}
                onChange={(e) => setNewStaff({ ...newStaff, email: e.target.value })}
                placeholder="ramesh.g@kasmco.in"
                required
              />
              <TextField
                id="staff-new-role"
                label="Assigned Role *"
                size="small"
                select
                value={newStaff.role}
                onChange={(e) => setNewStaff({ ...newStaff, role: e.target.value })}
              >
                <MenuItem value="Managing Partner">Managing Partner</MenuItem>
                <MenuItem value="Senior Partner">Senior Partner</MenuItem>
                <MenuItem value="Associate CA">Associate CA</MenuItem>
              </TextField>
            </div>
            <div className="flex justify-end">
              <Button
                type="submit"
                variant="contained"
                disabled={staffLoading}
                className="bg-[#00288e] text-white text-xs font-bold px-4 py-2 rounded-lg shadow-sm"
              >
                {staffLoading ? <CircularProgress size={16} color="inherit" /> : 'Authorize & Add to Whitelist'}
              </Button>
            </div>
          </form>
        ) : (
          <Alert severity="info" className="text-xs">
            Staff management and whitelist modifications require <strong>Managing Partner</strong> authorization.
          </Alert>
        )}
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
