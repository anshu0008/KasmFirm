import React, { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  TextField,
  Button,
  MenuItem,
  Alert,
  CircularProgress,
} from '@mui/material';
import { useAuth } from '../../context/AuthContext';
import {
  useCreateNewsletter,
  useNewsletter,
  useSendNewsletter,
  useUpdateNewsletter,
} from '../../services/query/useApiQueries';
import { useInsights } from '../../services/query/useInsights';
import { EditorSkeleton } from '../../components/ui/Skeleton';

export const AdminNewsletterEditor = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, hasPermission } = useAuth();
  const canBroadcast = hasPermission('broadcast_newsletters');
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
  const [selectedInsightId, setSelectedInsightId] = useState('');
  const [error, setError] = useState(null);
  const formHydratedId = useRef(null);
  const { data: insights = [] } = useInsights({ publishedOnly: true });
  const newsletterQuery = useNewsletter(isEditMode ? id : undefined);
  const createNewsletter = useCreateNewsletter();
  const updateNewsletter = useUpdateNewsletter();
  const sendNewsletter = useSendNewsletter();
  const loading = createNewsletter.isPending || updateNewsletter.isPending || sendNewsletter.isPending;

  useEffect(() => {
    if (isEditMode && id) {
      const found = newsletterQuery.data;
      if (!found || formHydratedId.current === id) return;
      formHydratedId.current = id;
      setTitle(found.title || found.subject);
      setSubject(found.subject);
      setIntroduction(found.previewText || found.introduction || '');
      setContent(found.contentText || found.content || '');
      setStatus(found.status);
      setAudience(found.audience);
      if (found.scheduledAt) {
        setScheduledAt(found.scheduledAt.split('T')[0]);
      }
      return;
    }

    if (formHydratedId.current === 'new') return;
    formHydratedId.current = 'new';
    setTitle('Weekly Financial Advisory Brief');
    setIntroduction('Key updates on corporate tax, FEMA compliances, and RBI regulatory circulars.');
    setContent(`Dear Client & Partner,

Welcome to this week's edition of the KASM & Co. Financial Advisory Brief.

In this dispatch, our direct tax desk evaluates the recent rulings issued by the appellate tribunals and provides concrete steps for compliance managers.

Best regards,
Editorial Practice Desk
KASM & Co. Chartered Accountants`);
  }, [id, isEditMode, newsletterQuery.data]);

  const handleInjectInsight = () => {
    const found = insights.find((i) => i.id === selectedInsightId);
    if (!found) return;

    const authorName = typeof found.author === 'object' ? found.author.name : found.author;
    const authorRole = typeof found.author === 'object' ? found.author.role : 'KASM & Co.';
    const block = `
--------------------------------------------------
FEATURED STATUTORY MEMO: ${found.title.toUpperCase()}
Category: ${found.category} | Author: ${authorName} (${authorRole})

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

    setError(null);

    const payload = {
      title: title.trim() || subject.trim(),
      subject: subject.trim(),
      previewText: introduction.trim(),
      contentText: content.trim(),
      status: sendNow ? 'Draft' : status,
      audience,
      scheduledAt: status === 'Scheduled' ? new Date(scheduledAt).toISOString() : undefined,
      createdBy: user?.name || 'Managing Partner',
    };

    try {
      const saved = isEditMode && id
        ? await updateNewsletter.mutateAsync({ id, updates: payload })
        : await createNewsletter.mutateAsync(payload);
      if (sendNow) {
        if (!canBroadcast) throw new Error('You do not have permission to broadcast newsletters.');
        await sendNewsletter.mutateAsync(saved.id);
      }
      navigate('/admin/newsletters');
    } catch (err) {
      setError(err?.message || 'Failed to save newsletter');
    }
  };

  if (isEditMode && newsletterQuery.isLoading) {
    return <EditorSkeleton />;
  }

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
            disabled={loading || !canBroadcast}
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
