import React, { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  KasmAlert,
  KasmBox,
  KasmButton,
  KasmChip,
  KasmDropdownInput,
  KasmGrid,
  KasmIcon,
  KasmInput,
  KasmSectionCard,
  KasmStack,
  KasmTabs,
  KasmTypography,
} from '../../components/common/package';

import { NewsletterBodyEditor } from '../../components/newsletters/NewsletterBodyEditor';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { formatFileSize } from '../../services/consultations/documents';
import { LETTER_ACCEPT, validateLetterFile } from '../../services/newsletters/files';
import {
  CADENCE_LABELS,
  MONTH_DAYS,
  WEEKDAYS,
  formatIst,
  istDateAndTime,
  nextSendAt,
} from '../../services/newsletters/schedule';
import {
  useAttachNewsletterFile,
  useCreateNewsletter,
  useNewsletter,
  useRemoveNewsletterFile,
  useSendNewsletter,
  useUpdateNewsletter,
} from '../../services/query/useApiQueries';
import { useInsights } from '../../services/query/useInsights';
import { EditorSkeleton } from '../../components/ui/Skeleton';

const cadenceOptions = Object.entries(CADENCE_LABELS).map(([value, label]) => ({ value, label }));

const weekdayOptions = WEEKDAYS.map((label, index) => ({ value: String(index), label }));
const monthDayOptions = MONTH_DAYS.map((day) => ({ value: String(day), label: String(day) }));
const audienceOptions = ['All Active Subscribers', 'Corporate Clients', 'HNWIs & NRIs', 'Startups & SMEs'].map((value) => ({ label: value, value }));

const sampleBody = `Dear Client & Partner,

Welcome to this week's edition of the KASM & Co. Financial Advisory Brief.

In this dispatch, our direct tax desk evaluates the recent rulings issued by the appellate tribunals and provides concrete steps for compliance managers.

Best regards,
Editorial Practice Desk
KASM & Co. Chartered Accountants`;

export const AdminNewsletterEditor = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { hasPermission } = useAuth();
  const canBroadcast = hasPermission('broadcast_newsletters');
  const isEditMode = Boolean(id && id !== 'new');

  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [introduction, setIntroduction] = useState('');
  const [content, setContent] = useState('');
  const [audience, setAudience] = useState('All Active Subscribers');
  const [selectedInsightId, setSelectedInsightId] = useState('');
  const [error, setError] = useState(null);

  const [tab, setTab] = useState('write');
  const [pendingFile, setPendingFile] = useState(null);
  const [fileError, setFileError] = useState('');
  const [existingFile, setExistingFile] = useState(null);
  const [removeExisting, setRemoveExisting] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const fileInput = useRef(null);

  const [cadence, setCadence] = useState('none');
  const [onceDate, setOnceDate] = useState('');
  const [weekday, setWeekday] = useState('5');
  const [monthDay, setMonthDay] = useState('1');
  const [sendTime, setSendTime] = useState('10:00');
  const [loaded, setLoaded] = useState(null);

  const formHydratedId = useRef(null);
  const savedIdRef = useRef(null);
  const { data: insights = [] } = useInsights({ publishedOnly: true });
  const newsletterQuery = useNewsletter(isEditMode ? id : undefined);
  const createNewsletter = useCreateNewsletter();
  const updateNewsletter = useUpdateNewsletter();
  const sendNewsletter = useSendNewsletter();
  const attachFile = useAttachNewsletterFile();
  const removeFile = useRemoveNewsletterFile();
  const loading = createNewsletter.isPending
    || updateNewsletter.isPending
    || sendNewsletter.isPending
    || attachFile.isPending
    || removeFile.isPending;

  useEffect(() => {
    if (isEditMode && id) {
      const found = newsletterQuery.data;
      if (!found || formHydratedId.current === id) return;
      formHydratedId.current = id;
      setLoaded(found);
      setTitle(found.title || found.subject);
      setSubject(found.subject);
      setIntroduction(found.previewText || found.introduction || '');
      setContent(found.contentText || found.content || '');
      setAudience(found.audience);
      if (found.attachmentPath) {
        setExistingFile({ path: found.attachmentPath, name: found.attachmentName, size: found.attachmentSize });
      }
      const scheduled = istDateAndTime(found.scheduledAt);
      const hasSchedule = found.status === 'Scheduled' || found.cadence;
      setCadence(found.cadence || (hasSchedule && found.scheduledAt ? 'once' : 'none'));
      setOnceDate(scheduled.date);
      setSendTime(found.sendTime || scheduled.time || '10:00');
      if (found.sendWeekday !== null) setWeekday(String(found.sendWeekday));
      if (found.sendDay) setMonthDay(String(found.sendDay));
      return;
    }
    if (formHydratedId.current === 'new') return;
    formHydratedId.current = 'new';
    setTitle('Weekly Financial Advisory Brief');
    setIntroduction('Key updates on corporate tax, FEMA compliances, and RBI regulatory circulars.');
    setContent(sampleBody);
  }, [id, isEditMode, newsletterQuery.data]);

  const scheduleFields = {
    cadence,
    date: onceDate,
    weekday,
    day: monthDay,
    time: sendTime,
  };
  const nextSend = cadence === 'none' ? null : nextSendAt(scheduleFields);
  const locked = loaded?.status === 'Sending';

  const scheduleUnchanged = Boolean(
    loaded
    && loaded.status === 'Scheduled'
    && loaded.scheduledAt
    && loaded.cadence === cadence
    && loaded.sendTime === sendTime
    && (cadence !== 'once' || istDateAndTime(loaded.scheduledAt).date === onceDate)
    && (cadence !== 'weekly' || loaded.sendWeekday === Number(weekday))
    && (cadence !== 'monthly' || loaded.sendDay === Number(monthDay)),
  );

  const buildSchedulePayload = () => {
    if (!canBroadcast) {
      // Without the broadcast permission the schedule is read-only, so it is sent back unchanged.
      return loaded
        ? {
          status: loaded.status,
          scheduledAt: loaded.scheduledAt || null,
          cadence: loaded.cadence,
          sendWeekday: loaded.sendWeekday,
          sendDay: loaded.sendDay,
          sendTime: loaded.sendTime,
        }
        : { status: 'Draft', scheduledAt: null, cadence: '', sendWeekday: null, sendDay: null, sendTime: '' };
    }
    if (cadence === 'none') {
      return {
        status: loaded?.status === 'Sent' ? 'Sent' : 'Draft',
        scheduledAt: null,
        cadence: '',
        sendWeekday: null,
        sendDay: null,
        sendTime: '',
      };
    }
    return {
      status: 'Scheduled',
      // Keep the stored moment when nothing about the schedule changed, so a late edit does
      // not skip a send that is due.
      scheduledAt: scheduleUnchanged ? loaded.scheduledAt : nextSend.toISOString(),
      cadence,
      sendWeekday: cadence === 'weekly' ? Number(weekday) : null,
      sendDay: cadence === 'monthly' ? Number(monthDay) : null,
      sendTime,
    };
  };

  const hasFile = Boolean(pendingFile || (existingFile && !removeExisting));
  const missing = [];
  if (!subject.trim()) missing.push('a subject line');
  if (!content.trim() && !hasFile) missing.push('a letter body or an uploaded file');
  if (canBroadcast && cadence !== 'none') {
    if (!nextSend) missing.push('a complete schedule');
    else if (cadence === 'once' && !scheduleUnchanged && nextSend <= new Date()) missing.push('a send time in the future');
  }

  const handleInjectInsight = () => {
    const found = insights.find((item) => item.id === selectedInsightId);
    if (!found) return;
    const authorName = typeof found.author === 'object' ? found.author.name : found.author;
    const authorRole = typeof found.author === 'object' ? found.author.role : 'KASM & Co.';
    const block = `
--------------------------------------------------
FEATURED STATUTORY MEMO: ${found.title.toUpperCase()}
Category: ${found.category} | Author: ${authorName} (${authorRole})

"${found.firmTake}"

Read the full analysis & implications:
https://kasm.co.in/insights/${found.slug}
--------------------------------------------------
`;
    setContent((prev) => `${prev}\n${block}`);
    setTab('write');
  };

  const handlePickFile = (picked) => {
    const problem = validateLetterFile(picked);
    setFileError(problem);
    if (!problem && picked) {
      setPendingFile(picked);
      setRemoveExisting(false);
    }
  };

  const handleDownloadExisting = async () => {
    setDownloading(true);
    try {
      const url = await api.newsletters.getAttachmentUrl(existingFile.path);
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (err) {
      setFileError(err?.message || 'Could not open the file.');
    } finally {
      setDownloading(false);
    }
  };

  const handleSave = async (sendNow = false) => {
    if (missing.length) {
      setError(`Still needed: ${missing.join('; ')}.`);
      return;
    }
    setError(null);
    const payload = {
      title: title.trim() || subject.trim(),
      subject: subject.trim(),
      previewText: introduction.trim(),
      contentText: content.trim(),
      audience,
      ...buildSchedulePayload(),
    };
    try {
      const targetId = savedIdRef.current || (isEditMode ? id : null);
      const saved = targetId
        ? await updateNewsletter.mutateAsync({ id: targetId, updates: payload })
        : await createNewsletter.mutateAsync(payload);
      savedIdRef.current = saved.id;

      try {
        if (pendingFile) {
          await attachFile.mutateAsync({ id: saved.id, file: pendingFile, previousPath: existingFile?.path || '' });
        } else if (removeExisting && existingFile) {
          await removeFile.mutateAsync({ id: saved.id, path: existingFile.path });
        }
      } catch (fileProblem) {
        setError(`The letter was saved, but the file was not: ${fileProblem?.message || 'upload failed'}. Save again to retry the upload.`);
        return;
      }

      if (sendNow) {
        if (!canBroadcast) throw new Error('You do not have permission to broadcast newsletters.');
        await sendNewsletter.mutateAsync(saved.id);
      }
      navigate('/admin/newsletters');
    } catch (err) {
      setError(err?.message || 'Failed to save newsletter');
    }
  };

  if (isEditMode && newsletterQuery.isLoading) return <EditorSkeleton />;

  const insightOptions = insights.map((item) => ({ label: `[${item.category}] ${item.title}`, value: item.id }));
  const scheduleLocked = !canBroadcast || locked;

  return (
    <KasmStack spacing={2} sx={{ pb: 8, maxWidth: 1280, mx: 'auto', width: '100%' }}>
      <KasmBox sx={{ display: 'flex', flexDirection: { xs: 'column', lg: 'row' }, justifyContent: 'space-between', gap: 2 }}>
        <KasmBox>
          <KasmTypography variant="caption" color="text.secondary">
            <KasmBox component={Link} to="/admin/newsletters" sx={{ color: 'inherit', textDecoration: 'none', '&:hover': { color: 'primary.main' } }}>Newsletters</KasmBox>
            {' / '}
            {isEditMode ? 'Edit Campaign' : 'Compose Campaign'}
          </KasmTypography>
          <KasmTypography component="h1" sx={{ fontSize: 24, fontWeight: 800 }}>
            {isEditMode ? 'Edit Dispatch Campaign' : 'Compose Newsletter Dispatch'}
          </KasmTypography>
        </KasmBox>
        <KasmStack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
          <KasmButton variant="outlined" onClick={() => navigate('/admin/newsletters')}>Discard</KasmButton>
          <KasmButton variant="contained" onClick={() => handleSave(false)} loading={loading} disabled={loading || locked}>
            {canBroadcast && cadence !== 'none' ? 'Save & Schedule' : 'Save Campaign'}
          </KasmButton>
          <KasmButton variant="contained" color="success" onClick={() => handleSave(true)} loading={loading} disabled={loading || locked || !canBroadcast} startIcon={<KasmIcon name="send" size={16} />}>
            Dispatch Now
          </KasmButton>
        </KasmStack>
      </KasmBox>

      {locked && <KasmAlert severity="info">This letter is being sent right now. It can be edited again once the send finishes.</KasmAlert>}
      {error && <KasmAlert severity="error" onClose={() => setError(null)}>{error}</KasmAlert>}

      <KasmGrid container spacing={2}>
        <KasmGrid size={{ xs: 12, lg: 8 }}>
          <KasmStack spacing={2}>
            <KasmSectionCard title="1. Email Header & Subject">
              <KasmStack spacing={2}>
                <KasmInput id="nl-title" name="title" label="Campaign Title (Internal Reference)" fullWidth size="small" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Q3 Statutory & Advance Tax Update" />
                <KasmInput id="nl-subject" name="subject" label="Email Subject Line *" fullWidth size="small" value={subject} onChange={(event) => setSubject(event.target.value)} placeholder="e.g. Critical IT Department Notification & Due Dates for FY 24-25" required />
                <KasmInput id="nl-intro" name="introduction" label="Preview Text / Introduction" fullWidth size="small" value={introduction} onChange={(event) => setIntroduction(event.target.value)} placeholder="Short text appearing next to the subject in client inboxes" />
              </KasmStack>
            </KasmSectionCard>

            <KasmSectionCard
              title="2. The Letter"
              subtitle="Write the letter here, or upload it as a PDF or Word file. The written text is the email message; an uploaded file is attached to it."
            >
              <KasmStack spacing={2}>
                <KasmTabs
                  items={[
                    { label: 'Write', value: 'write' },
                    { label: hasFile ? 'Upload a file (1 attached)' : 'Upload a file', value: 'upload' },
                  ]}
                  value={tab}
                  onChange={setTab}
                  size="small"
                  tabsProps={{ 'aria-label': 'Letter content' }}
                />
                {tab === 'write' ? (
                  <NewsletterBodyEditor value={content} onChange={setContent} disabled={locked} />
                ) : (
                  <KasmStack spacing={1.5}>
                    <input
                      ref={fileInput}
                      type="file"
                      accept={LETTER_ACCEPT}
                      hidden
                      onChange={(event) => {
                        handlePickFile(event.target.files?.[0] || null);
                        event.target.value = '';
                      }}
                    />
                    <KasmStack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ alignItems: { sm: 'center' } }}>
                      <KasmButton variant="outlined" onClick={() => fileInput.current?.click()} disabled={locked} startIcon={<KasmIcon name="upload" size={16} />}>
                        {hasFile ? 'Replace file' : 'Choose a PDF or Word file'}
                      </KasmButton>
                      <KasmTypography variant="caption" color="text.secondary">PDF or Word, up to 5 MB. Stored privately and attached to every email.</KasmTypography>
                    </KasmStack>
                    {fileError && <KasmAlert severity="error">{fileError}</KasmAlert>}
                    {pendingFile && (
                      <KasmStack direction="row" spacing={1.5} sx={{ alignItems: 'center', flexWrap: 'wrap', p: 1.5, border: 1, borderColor: 'divider', borderRadius: 0.5 }}>
                        <KasmTypography variant="body2" sx={{ fontWeight: 700 }}>{pendingFile.name} · {formatFileSize(pendingFile.size)}</KasmTypography>
                        <KasmChip label="Will upload when you save" size="small" color="warning" />
                        <KasmButton size="small" variant="text" onClick={() => setPendingFile(null)}>Remove</KasmButton>
                      </KasmStack>
                    )}
                    {!pendingFile && existingFile && !removeExisting && (
                      <KasmStack direction="row" spacing={1.5} sx={{ alignItems: 'center', flexWrap: 'wrap', p: 1.5, border: 1, borderColor: 'divider', borderRadius: 0.5 }}>
                        <KasmTypography variant="body2" sx={{ fontWeight: 700 }}>{existingFile.name} · {formatFileSize(existingFile.size)}</KasmTypography>
                        <KasmButton size="small" variant="outlined" onClick={handleDownloadExisting} loading={downloading}>Download</KasmButton>
                        <KasmButton size="small" variant="text" color="error" onClick={() => setRemoveExisting(true)} disabled={locked}>Remove</KasmButton>
                      </KasmStack>
                    )}
                    {removeExisting && existingFile && (
                      <KasmAlert severity="warning" onClose={() => setRemoveExisting(false)}>
                        {existingFile.name} will be removed when you save.
                      </KasmAlert>
                    )}
                    {!hasFile && !removeExisting && (
                      <KasmAlert severity="info">No file attached. The letter will go out as the written text only.</KasmAlert>
                    )}
                  </KasmStack>
                )}
              </KasmStack>
            </KasmSectionCard>
          </KasmStack>
        </KasmGrid>

        <KasmGrid size={{ xs: 12, lg: 4 }}>
          <KasmStack spacing={2}>
            <KasmSectionCard
              title="Schedule"
              headerActions={loaded ? (
                <KasmChip label={loaded.status} size="small" color={loaded.status === 'Sent' ? 'success' : loaded.status === 'Failed' ? 'error' : loaded.status === 'Scheduled' ? 'warning' : 'secondary'} />
              ) : null}
            >
              <KasmStack spacing={2}>
                {!canBroadcast && (
                  <KasmAlert severity="info">
                    Scheduling sends mail to subscribers, so it needs the broadcast permission. You can still write and save drafts.
                  </KasmAlert>
                )}
                <KasmDropdownInput id="nl-cadence" name="cadence" label="When should it go out?" size="small" placeholder="Choose a cadence" value={cadence} onChange={(event) => setCadence(event.target.value)} options={cadenceOptions} disabled={scheduleLocked} />
                {cadence === 'once' && (
                  <KasmInput id="nl-schedule-date" name="scheduledDate" type="date" label="Date" size="small" fullWidth placeholder="YYYY-MM-DD" value={onceDate} onChange={(event) => setOnceDate(event.target.value)} disabled={scheduleLocked} />
                )}
                {cadence === 'weekly' && (
                  <KasmDropdownInput id="nl-weekday" name="weekday" label="Day of the week" size="small" placeholder="Choose a weekday" value={weekday} onChange={(event) => setWeekday(event.target.value)} options={weekdayOptions} disabled={scheduleLocked} />
                )}
                {cadence === 'monthly' && (
                  <KasmDropdownInput id="nl-month-day" name="monthDay" label="Day of the month" size="small" placeholder="Choose a day" value={monthDay} onChange={(event) => setMonthDay(event.target.value)} options={monthDayOptions} disabled={scheduleLocked} />
                )}
                {cadence !== 'none' && (
                  <KasmInput id="nl-send-time" name="sendTime" type="time" label="Time (India time)" size="small" fullWidth placeholder="HH:MM" value={sendTime} onChange={(event) => setSendTime(event.target.value)} disabled={scheduleLocked} />
                )}
                {canBroadcast && cadence !== 'none' && (
                  nextSend ? (
                    <KasmAlert severity="success">
                      {scheduleUnchanged ? 'Next send' : 'First send'}: {formatIst(scheduleUnchanged ? loaded.scheduledAt : nextSend)} IST
                    </KasmAlert>
                  ) : (
                    <KasmAlert severity="warning">Fill in the schedule to see when it will go out.</KasmAlert>
                  )
                )}
                {(cadence === 'weekly' || cadence === 'monthly') && (
                  <KasmTypography variant="caption" color="text.secondary">
                    The letter goes out with whatever it contains at that moment. Edit it before the next send to change the message. Days 29 to 31 are not offered, so the date exists in every month. A check runs every 15 minutes, so a send can be up to 15 minutes late.
                  </KasmTypography>
                )}
                {loaded?.sentAt && (
                  <KasmTypography variant="caption" color="text.secondary">
                    Last sent {formatIst(loaded.sentAt)} IST to {loaded.recipientCount} subscriber{loaded.recipientCount === 1 ? '' : 's'}.
                  </KasmTypography>
                )}
                {loaded?.errorMessage && (
                  <KasmAlert severity={loaded.status === 'Failed' ? 'error' : 'warning'}>{loaded.errorMessage}</KasmAlert>
                )}
                {loaded?.status === 'Failed' && canBroadcast && (
                  <KasmTypography variant="caption" color="text.secondary">
                    A failed letter does not retry by itself. Choose a schedule and save to set it going again, or press Dispatch Now.
                  </KasmTypography>
                )}
                <KasmDropdownInput id="nl-audience" name="audience" label="Target Segment" size="small" placeholder="Select audience" value={audience} onChange={(event) => setAudience(event.target.value)} options={audienceOptions} />
              </KasmStack>
            </KasmSectionCard>

            <KasmSectionCard
              title="Embed Published Insight"
              subtitle="Auto-formats title, take & link"
              sx={{ bgcolor: 'background.default' }}
            >
              <KasmStack spacing={2}>
                <KasmDropdownInput name="selectedInsight" label="Select Published Article" placeholder="Choose a published article" value={selectedInsightId} onChange={(event) => setSelectedInsightId(event.target.value)} options={insightOptions.length ? insightOptions : [{ label: 'No published articles', value: '' }]} />
                <KasmButton variant="contained" onClick={handleInjectInsight} disabled={!selectedInsightId || locked}>Insert Snippet into Body</KasmButton>
              </KasmStack>
            </KasmSectionCard>

            <KasmSectionCard title="Inbox Header Mock">
              <KasmBox sx={{ p: 1.5, borderRadius: 0.5, border: 1, borderColor: 'divider', bgcolor: 'action.hover' }}>
                <KasmTypography variant="caption" sx={{ fontWeight: 800, display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{subject || 'Subject line preview will appear here'}</KasmTypography>
                <KasmTypography variant="caption" color="text.secondary" sx={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{introduction || 'Introductory snippet preview text...'}</KasmTypography>
                <KasmBox sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, pt: 1, mt: 1, borderTop: 1, borderColor: 'divider' }}>
                  <KasmTypography sx={{ fontSize: 11, color: 'text.disabled' }}>From: KASM & Co. Insights</KasmTypography>
                  <KasmTypography sx={{ fontSize: 11, color: 'text.disabled' }}>To: {audience}</KasmTypography>
                </KasmBox>
              </KasmBox>
            </KasmSectionCard>
          </KasmStack>
        </KasmGrid>
      </KasmGrid>
    </KasmStack>
  );
};
