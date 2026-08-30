import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  TextField,
  Button,
  MenuItem,
  Alert,
  CircularProgress,
} from '@mui/material';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export const AdminNewsletterEditor = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isEditMode = Boolean(id && id !== 'new');

  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [introduction, setIntroduction] = useState('');
  const [content, setContent] = useState('');
  const [audience, setAudience] = useState('All Active Subscribers');
  const [status, setStatus] = useState('Draft');
  const [scheduledAt, setScheduledAt] = useState(
    new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0]
  );
  const [insights, setInsights] = useState([]);
  const [selectedInsightId, setSelectedInsightId] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPrereqs = async () => {
      const insList = await api.insights.getAll(true);
      setInsights(insList);

      if (isEditMode && id) {
        const allNl = await api.newsletters.getAll();
        const found = allNl.find((n) => n.id === id);
        if (found) {
          setTitle(found.title || found.subject);
          setSubject(found.subject);
          setIntroduction(found.introduction || '');
          setContent(found.content);
          setStatus(found.status);
          setAudience(found.audience);
          if (found.scheduledAt) {
            setScheduledAt(found.scheduledAt.split('T')[0]);
          }
        }
      } else {
        setTitle('Weekly Financial Advisory Brief');
        setIntroduction('Key updates on corporate tax, FEMA compliances, and RBI regulatory circulars.');
        setContent(`Dear Client & Partner,

Welcome to this week's edition of the KASM & Co. Financial Advisory Brief.

In this dispatch, our direct tax desk evaluates the recent rulings issued by the appellate tribunals and provides concrete steps for compliance managers.

Best regards,
Editorial Practice Desk
KASM & Co. Chartered Accountants`);
      }
    };
    fetchPrereqs();
  }, [id, isEditMode]);

  const handleInjectInsight = () => {
    const found = insights.find((i) => i.id === selectedInsightId);
    if (!found) return;

    const block = `
--------------------------------------------------
FEATURED STATUTORY MEMO: ${found.title.toUpperCase()}
Category: ${found.category} | Author: ${found.author.name} (${found.author.role})

"${found.firmTake}"

Read the full analysis & implications:
https://kasmco.in/insights/${found.slug}
--------------------------------------------------
`;
    setContent((prev) => prev + '\n' + block);
  };

  const handleSave = async (sendNow = false) => {
    if (!subject.trim() || !content.trim()) {
      setError('Please provide a Subject line and Email Body.');
      return;
    }

    setLoading(true);
    setError(null);

    const payload = {
      title: title.trim() || subject.trim(),
      subject: subject.trim(),
      introduction: introduction.trim(),
      content: content.trim(),
      status: sendNow ? 'Sent' : status,
      audience,
      scheduledAt: status === 'Scheduled' ? new Date(scheduledAt).toISOString() : undefined,
      sentAt: sendNow ? new Date().toISOString() : undefined,
      recipientCount: 428,
      openRate: sendNow ? 68.4 : undefined,
      clickRate: sendNow ? 24.2 : undefined,
      createdBy: user?.name || 'Managing Partner',
    };

    try {
      if (isEditMode && id) {
        await api.newsletters.update(id, payload);
      } else {
        await api.newsletters.create(payload);
      }
      navigate('/admin/newsletters');
    } catch (err) {
      setError(err?.message || 'Failed to save newsletter');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-16 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <div className="text-xs text-[#565e74] flex items-center gap-1">
            <Link to="/admin/newsletters" className="hover:text-[#00288e]">Newsletters</Link>
            <span>/</span>
            <span>{isEditMode ? 'Edit Campaign' : 'Compose Campaign'}</span>
          </div>
          <h1 className="text-2xl font-extrabold text-[#131b2e] tracking-tight">
            {isEditMode ? 'Edit Dispatch Campaign' : 'Compose Newsletter Dispatch'}
          </h1>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outlined"
            onClick={() => navigate('/admin/newsletters')}
            className="border-slate-300 text-slate-700 text-xs font-bold"
          >
            Discard
          </Button>
          <Button
            variant="contained"
            onClick={() => handleSave(false)}
            disabled={loading}
            className="bg-[#00288e] text-white text-xs font-bold px-4 rounded-lg"
          >
            {loading ? <CircularProgress size={16} color="inherit" /> : 'Save Campaign'}
          </Button>
          <Button
            variant="contained"
            color="success"
            onClick={() => handleSave(true)}
            disabled={loading}
            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 rounded-lg"
            startIcon={<span className="material-symbols-outlined text-sm">send</span>}
          >
            Dispatch Now
          </Button>
        </div>
      </div>

      {error && <Alert severity="error">{error}</Alert>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Content & Preview */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-[#e3e1eb] luxury-card-shadow space-y-4">
            <h2 className="text-sm font-bold text-[#131b2e] uppercase tracking-wider">
              1. Email Header & Subject
            </h2>

            <TextField
              id="nl-title"
              label="Campaign Title (Internal Reference)"
              fullWidth
              size="small"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Q3 Statutory & Advance Tax Update"
            />

            <TextField
              id="nl-subject"
              label="Email Subject Line *"
              fullWidth
              size="small"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Critical IT Department Notification & Due Dates for FY 24-25"
              required
            />

            <TextField
              id="nl-intro"
              label="Preview Text / Introduction"
              fullWidth
              size="small"
              value={introduction}
              onChange={(e) => setIntroduction(e.target.value)}
              placeholder="Short text appearing next to the subject in client inboxes"
            />
          </div>

          <div className="bg-white p-6 rounded-2xl border border-[#e3e1eb] luxury-card-shadow space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#131b2e] uppercase tracking-wider">
                2. Body & Markdown Content
              </h2>
              <span className="text-xs text-[#565e74]">Markdown & standard styling supported</span>
            </div>

            <TextField
              id="nl-content"
              multiline
              rows={14}
              fullWidth
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Draft your firm's commentary, statutory links, and analysis..."
              className="font-mono text-sm"
            />
          </div>
        </div>

        {/* Right Col: Settings & Article Injector */}
        <div className="space-y-6">
          {/* Dispatch Settings */}
          <div className="bg-white p-6 rounded-2xl border border-[#e3e1eb] luxury-card-shadow space-y-4">
            <h2 className="text-sm font-bold text-[#131b2e] uppercase tracking-wider">
              Dispatch Settings
            </h2>

            <div className="space-y-4">
              <TextField
                id="nl-status"
                select
                label="Campaign Status"
                size="small"
                fullWidth
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <MenuItem value="Draft">Draft</MenuItem>
                <MenuItem value="Scheduled">Scheduled</MenuItem>
                <MenuItem value="Sent">Sent</MenuItem>
              </TextField>

              <TextField
                id="nl-audience"
                select
                label="Target Segment"
                size="small"
                fullWidth
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
              >
                <MenuItem value="All Active Subscribers">All Active Subscribers</MenuItem>
                <MenuItem value="Corporate Clients">Corporate Clients</MenuItem>
                <MenuItem value="HNWIs & NRIs">HNWIs & NRIs</MenuItem>
                <MenuItem value="Startups & SMEs">Startups & SMEs</MenuItem>
              </TextField>

              <TextField
                id="nl-schedule-date"
                type="date"
                label="Scheduled Date"
                size="small"
                fullWidth
                slotProps={{ inputLabel: { shrink: true } }}
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
                disabled={status !== 'Scheduled'}
              />
            </div>
          </div>

          {/* Quick Insert Article Feature */}
          <div className="bg-[#f4f2fc] p-6 rounded-2xl border border-[#e3e1eb] space-y-3">
            <div className="flex items-center justify-between">
              <div className="font-bold text-xs uppercase tracking-wider text-[#00288e]">
                Embed Published Insight
              </div>
              <span className="text-[11px] text-[#565e74]">Auto-formats title, take & link</span>
            </div>
            <div className="flex flex-col gap-2">
              <TextField
                select
                size="small"
                fullWidth
                value={selectedInsightId}
                onChange={(e) => setSelectedInsightId(e.target.value)}
                label="Select Published Article"
                className="bg-white"
              >
                {insights.map((ins) => (
                  <MenuItem key={ins.id} value={ins.id}>
                    [{ins.category}] {ins.title}
                  </MenuItem>
                ))}
              </TextField>
              <Button
                variant="contained"
                onClick={handleInjectInsight}
                disabled={!selectedInsightId}
                className="bg-[#00288e] text-white text-xs font-bold py-2 rounded-lg"
              >
                Insert Snippet into Body
              </Button>
            </div>
          </div>

          {/* Email Preview Card */}
          <div className="bg-white p-5 rounded-2xl border border-[#e3e1eb] luxury-card-shadow space-y-3">
            <div className="text-xs font-bold text-[#565e74] uppercase tracking-wider">
              Inbox Header Mock
            </div>
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs space-y-1">
              <div className="text-slate-800 font-bold truncate">
                {subject || 'Subject line preview will appear here'}
              </div>
              <div className="text-slate-500 truncate">
                {introduction || 'Introductory snippet preview text...'}
              </div>
              <div className="text-[11px] text-slate-400 pt-1 border-t border-slate-200 flex items-center justify-between">
                <span>From: KASM & Co. Insights</span>
                <span>To: {audience}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
