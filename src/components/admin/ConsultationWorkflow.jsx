import React, { useMemo, useRef, useState } from 'react';
import {
  KasmAlert,
  KasmBox,
  KasmButton,
  KasmDropdownInput,
  KasmGrid,
  KasmInput,
  KasmModal,
  KasmSectionCard,
  KasmSnackbar,
  KasmStack,
  KasmTypography,
} from '../common/package';

import { useAuth } from '../../context/AuthContext';
import { useAssignees, useConsultationAction } from '../../services/query/useApiQueries';
import { DOCUMENT_ACCEPT, formatFileSize, validateDocument } from '../../services/consultations/documents';
import { missingCompletionFields } from '../../services/consultations/ticketWorkflow';

const toDateInput = (value) => {
  if (!value) return '';
  const match = String(value).match(/^\d{4}-\d{2}-\d{2}/);
  return match ? match[0] : '';
};

export function useConsultationWorkflow() {
  const { user, hasPermission } = useAuth();
  const canManage = hasPermission('manage_consultations');
  const action = useConsultationAction();
  const assigneesQuery = useAssignees(canManage);
  const [dialog, setDialog] = useState(null);
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');
  const [note, setNote] = useState('');
  const [assigneeId, setAssigneeId] = useState('');
  const [confirmedDate, setConfirmedDate] = useState('');
  const [confirmedTime, setConfirmedTime] = useState('');
  const [reviewNotes, setReviewNotes] = useState('');
  const [followUpNotes, setFollowUpNotes] = useState('');
  const [file, setFile] = useState(null);
  const [fileError, setFileError] = useState('');

  const assignees = (assigneesQuery.data || []).filter((item) => item.role !== 'System Support');
  const assigneeOptions = useMemo(
    () => assignees.map((item) => ({ value: item.id, label: `${item.name} · ${item.role}` })),
    [assignees],
  );

  const closeDialog = () => {
    setDialog(null);
    setError('');
    setNote('');
    setAssigneeId('');
    setConfirmedDate('');
    setConfirmedTime('');
    setReviewNotes('');
    setFollowUpNotes('');
    setFile(null);
    setFileError('');
  };

  const chooseFile = (picked) => {
    const problem = validateDocument(picked);
    setFileError(problem);
    setFile(problem ? null : picked || null);
  };

  const runAction = async (ticket, nextAction, input) => {
    setError('');
    try {
      const result = await action.mutateAsync({
        id: ticket.id,
        action: nextAction,
        input: {
          ...input,
          actorStaffId: user?.staffId,
          actorName: user?.name,
        },
      });
      if (nextAction === 'assign') {
        setToast(input.assigneeStaffId === user?.staffId
          ? `${ticket.fullName} is now on your dashboard.`
          : `${ticket.fullName} was assigned.`);
      } else if (nextAction === 'claim') {
        if (result?.meetUrl) {
          setToast(result.clientMailed
            ? `Meet created and confirmation emailed to ${ticket.fullName}.`
            : `Meet created for ${ticket.fullName}. The calendar invite is on the employee calendar; the client notice could not be emailed.`);
        } else if (result?.meetReason === 'not_connected' || result?.meetReason === 'not_configured') {
          setToast(`The agreed time for ${ticket.fullName} is saved. Connect Google Calendar to send a Meet invite.`);
        } else {
          setToast(`The agreed time for ${ticket.fullName} is saved, but the Meet invite could not be created.`);
        }
      } else if (nextAction === 'reject') {
        setToast(`${ticket.fullName} is open again.`);
      } else if (nextAction === 'complete') {
        setToast(`${ticket.fullName} is completed. The follow-up stays in the enquiry table.`);
      }
      closeDialog();
    } catch (err) {
      setError(err?.message || 'The ticket could not be updated.');
    }
  };

  const take = (ticket) => runAction(ticket, 'assign', { assigneeStaffId: user?.staffId });

  const openAssign = (ticket) => {
    setDialog({ type: 'assign', ticket });
    setAssigneeId('');
  };

  const openClaim = (ticket) => {
    setDialog({ type: 'claim', ticket });
    setConfirmedDate(toDateInput(ticket.preferredDate));
    setConfirmedTime(ticket.preferredTime || '');
  };

  const openReject = (ticket) => {
    setDialog({ type: 'reject', ticket });
    setNote('');
  };

  const openComplete = (ticket) => {
    setDialog({ type: 'complete', ticket });
    setReviewNotes('');
    setFollowUpNotes('');
    setFile(null);
    setFileError('');
  };

  const submitComplete = () => dialog && runAction(dialog.ticket, 'complete', { reviewNotes, followUpNotes, file });
  const submitAssign = () => dialog && runAction(dialog.ticket, 'assign', { assigneeStaffId: assigneeId });
  const submitClaim = () => dialog && runAction(dialog.ticket, 'claim', { confirmedDate, confirmedTime });
  const submitReject = () => dialog && runAction(dialog.ticket, 'reject', { note });

  return {
    user,
    canManage,
    busy: action.isPending,
    dialog,
    toast,
    error,
    note,
    setNote,
    assigneeId,
    setAssigneeId,
    assigneeOptions,
    confirmedDate,
    setConfirmedDate,
    confirmedTime,
    setConfirmedTime,
    take,
    openAssign,
    openClaim,
    openReject,
    openComplete,
    closeDialog,
    submitAssign,
    submitClaim,
    submitReject,
    submitComplete,
    reviewNotes,
    setReviewNotes,
    followUpNotes,
    setFollowUpNotes,
    file,
    fileError,
    chooseFile,
    setToast,
    canComplete: (ticket) => ticket.status === 'Pending' && ticket.assigneeStaffId === user?.staffId,
    canClaim: (ticket) => ticket.status === 'Assigned' && ticket.assigneeStaffId === user?.staffId,
    canReject: (ticket) => ticket.status === 'Assigned' && (ticket.assigneeStaffId === user?.staffId || canManage),
  };
}

export function ConsultationWorkflowDialogs({ workflow }) {
  const {
    dialog,
    busy,
    error,
    note,
    setNote,
    assigneeId,
    setAssigneeId,
    assigneeOptions,
    confirmedDate,
    setConfirmedDate,
    confirmedTime,
    setConfirmedTime,
    closeDialog,
    submitAssign,
    submitClaim,
    submitReject,
    submitComplete,
    reviewNotes,
    setReviewNotes,
    followUpNotes,
    setFollowUpNotes,
    file,
    fileError,
    chooseFile,
    toast,
    setToast,
  } = workflow;
  const fileInput = useRef(null);
  const missing = missingCompletionFields({ reviewNotes, followUpNotes });

  return (
    <>
      {dialog?.type === 'assign' && (
        <KasmModal
          open
          handleClose={closeDialog}
          title="Assign enquiry"
          secondaryHeader={dialog.ticket.fullName}
          maxWidth="sm"
          dialogContent={(
            <KasmGrid size={{ xs: 12 }}>
              <KasmStack spacing={2}>
                {error && <KasmAlert severity="error">{error}</KasmAlert>}
                <KasmDropdownInput
                  id="assign-staff"
                  name="assignee"
                  label="Employee"
                  value={assigneeId}
                  onChange={(event) => setAssigneeId(event.target.value)}
                  options={assigneeOptions}
                  placeholder="Choose an active employee"
                />
              </KasmStack>
            </KasmGrid>
          )}
          actions={(
            <KasmStack direction="row" spacing={1}>
              <KasmButton variant="outlined" onClick={closeDialog}>Cancel</KasmButton>
              <KasmButton onClick={submitAssign} disabled={!assigneeId} loading={busy}>Assign</KasmButton>
            </KasmStack>
          )}
        />
      )}

      {dialog?.type === 'claim' && (
        <KasmModal
          open
          handleClose={closeDialog}
          title="Claim enquiry"
          secondaryHeader={dialog.ticket.fullName}
          maxWidth="sm"
          dialogContent={(
            <KasmGrid size={{ xs: 12 }}>
              <KasmStack spacing={2}>
                {error && <KasmAlert severity="error">{error}</KasmAlert>}
                <KasmSectionCard
                  title="Agreed meeting slot"
                  subtitle="Saving this slot keeps the ticket as Pending. If your Google Calendar is connected, the client also gets a Meet invite."
                >
                  <KasmStack spacing={2}>
                    <KasmInput
                      id="claim-date"
                      name="confirmedDate"
                      type="date"
                      label="Agreed date"
                      placeholder="YYYY-MM-DD"
                      value={confirmedDate}
                      onChange={(event) => setConfirmedDate(event.target.value)}
                    />
                    <KasmInput
                      id="claim-time"
                      name="confirmedTime"
                      label="Agreed time"
                      placeholder="11:00 AM"
                      value={confirmedTime}
                      onChange={(event) => setConfirmedTime(event.target.value)}
                    />
                  </KasmStack>
                </KasmSectionCard>
              </KasmStack>
            </KasmGrid>
          )}
          actions={(
            <KasmStack direction="row" spacing={1}>
              <KasmButton variant="outlined" onClick={closeDialog}>Cancel</KasmButton>
              <KasmButton onClick={submitClaim} disabled={!confirmedDate || !confirmedTime} loading={busy}>Save agreed time</KasmButton>
            </KasmStack>
          )}
        />
      )}

      {dialog?.type === 'reject' && (
        <KasmModal
          open
          handleClose={closeDialog}
          title="Send ticket back"
          secondaryHeader={dialog.ticket.fullName}
          maxWidth="sm"
          dialogContent={(
            <KasmGrid size={{ xs: 12 }}>
              <KasmStack spacing={2}>
                {error && <KasmAlert severity="error">{error}</KasmAlert>}
                <KasmSectionCard
                  title="Rejection note"
                  subtitle="The ticket returns to Open and the team is notified. The note stays on the ticket."
                >
                  <KasmInput
                    id="reject-note"
                    name="rejectionNote"
                    label="Rejection note"
                    multiline
                    minRows={3}
                    placeholder="Explain why this ticket is being sent back (at least 8 characters)"
                    value={note}
                    onChange={(event) => setNote(event.target.value)}
                  />
                </KasmSectionCard>
              </KasmStack>
            </KasmGrid>
          )}
          actions={(
            <KasmStack direction="row" spacing={1}>
              <KasmButton variant="outlined" onClick={closeDialog}>Cancel</KasmButton>
              <KasmButton color="error" onClick={submitReject} disabled={note.trim().length < 8} loading={busy}>Send back</KasmButton>
            </KasmStack>
          )}
        />
      )}

      {dialog?.type === 'complete' && (
        <KasmModal
          open
          handleClose={closeDialog}
          title="Complete enquiry"
          secondaryHeader={`${dialog.ticket.fullName} · ${dialog.ticket.serviceInterestedIn}`}
          maxWidth="sm"
          dialogContent={(
            <KasmGrid size={{ xs: 12 }}>
              <KasmStack spacing={2}>
                {error && <KasmAlert severity="error">{error}</KasmAlert>}
                {missing.length > 0 ? (
                  <KasmAlert severity="warning">
                    Still needed: {missing.join('; ')}.
                  </KasmAlert>
                ) : (
                  <KasmAlert severity="success">Both notes are filled in. You can complete this ticket.</KasmAlert>
                )}
                <KasmSectionCard title="Follow-up record" subtitle="Meeting review and next actions stay on the enquiry.">
                  <KasmStack spacing={2}>
                    <KasmInput
                      id="complete-review"
                      name="reviewNotes"
                      label="Meeting review"
                      multiline
                      minRows={3}
                      placeholder="What was discussed and decided in the meeting"
                      value={reviewNotes}
                      onChange={(event) => setReviewNotes(event.target.value)}
                    />
                    <KasmInput
                      id="complete-follow-up"
                      name="followUpNotes"
                      label="Follow-up actions"
                      multiline
                      minRows={3}
                      placeholder="Next steps, owners, and deadlines"
                      value={followUpNotes}
                      onChange={(event) => setFollowUpNotes(event.target.value)}
                    />
                    <KasmBox>
                      <input
                        ref={fileInput}
                        type="file"
                        accept={DOCUMENT_ACCEPT}
                        hidden
                        onChange={(event) => {
                          chooseFile(event.target.files?.[0] || null);
                          event.target.value = '';
                        }}
                      />
                      <KasmStack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ alignItems: { sm: 'center' } }}>
                        <KasmButton variant="outlined" size="small" onClick={() => fileInput.current?.click()}>
                          {file ? 'Replace document' : 'Attach meeting document'}
                        </KasmButton>
                        <KasmTypography variant="caption" color="text.secondary">
                          {file ? `${file.name} · ${formatFileSize(file.size)}` : 'Optional. PDF, Word, Excel, PNG or JPG, up to 10 MB. Stored privately.'}
                        </KasmTypography>
                      </KasmStack>
                      {fileError && <KasmTypography variant="caption" color="error.main">{fileError}</KasmTypography>}
                    </KasmBox>
                  </KasmStack>
                </KasmSectionCard>
              </KasmStack>
            </KasmGrid>
          )}
          actions={(
            <KasmStack direction="row" spacing={1}>
              <KasmButton variant="outlined" onClick={closeDialog}>Cancel</KasmButton>
              <KasmButton onClick={submitComplete} disabled={missing.length > 0} loading={busy}>Complete ticket</KasmButton>
            </KasmStack>
          )}
        />
      )}

      <KasmSnackbar
        open={Boolean(error && !dialog)}
        autoHideDuration={5000}
        message={error}
        onClose={closeDialog}
        color="error"
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      />

      <KasmSnackbar
        open={Boolean(toast)}
        autoHideDuration={5000}
        message={toast}
        onClose={() => setToast('')}
        color="success"
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      />
    </>
  );
}
