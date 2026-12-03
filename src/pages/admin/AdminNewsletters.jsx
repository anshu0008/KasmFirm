import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  KasmAlert,
  KasmBox,
  KasmButton,
  KasmChip,
  KasmGrid,
  KasmIcon,
  KasmModal,
  KasmNoDataPresent,
  KasmSectionCard,
  KasmSnackbar,
  KasmStack,
  KasmTable,
  KasmTableBody,
  KasmTableCell,
  KasmTableHead,
  KasmTableRow,
  KasmTableRowActions,
  KasmTypography,
} from '../../components/common/package';
import { useAuth } from '../../context/AuthContext';
import { describeSchedule, formatIst } from '../../services/newsletters/schedule';
import { useDeleteNewsletter, useNewsletters, useSendNewsletter } from '../../services/query/useApiQueries';
import { TableSkeleton } from '../../components/ui/Skeleton';
import { friendlyPortalError } from '../../utils/portalErrors';

const statusColor = (status) => {
  if (status === 'Sent') return 'success';
  if (status === 'Failed') return 'error';
  if (status === 'Scheduled' || status === 'Sending') return 'warning';
  return 'secondary';
};

export const AdminNewsletters = () => {
  const navigate = useNavigate();
  const { hasPermission } = useAuth();
  const canBroadcast = hasPermission('broadcast_newsletters');
  const { data: newsletters = [], isPending, isError, error } = useNewsletters();
  const deleteNewsletter = useDeleteNewsletter();
  const sendNewsletter = useSendNewsletter();
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toast, setToast] = useState({ message: '', color: 'success' });

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteNewsletter.mutateAsync(deleteTarget.id);
      setDeleteTarget(null);
      setToast({ message: 'Campaign deleted.', color: 'success' });
    } catch (err) {
      setToast({ message: friendlyPortalError(err), color: 'error' });
    }
  };

  const handleSendNow = async (newsletter) => {
    try {
      await sendNewsletter.mutateAsync(newsletter.id);
      setToast({ message: `Dispatched "${newsletter.subject}" to all active subscribers.`, color: 'success' });
    } catch (err) {
      setToast({ message: err.message || friendlyPortalError(err), color: 'error' });
    }
  };

  return (
    <KasmStack spacing={2} sx={{ pb: 6 }}>
      <KasmBox sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', gap: 2 }}>
        <KasmStack spacing={1}>
          <KasmTypography component="h1" sx={{ fontSize: 24, fontWeight: 800 }}>Newsletter & Dispatch Campaigns</KasmTypography>
          <KasmTypography variant="caption" color="text.secondary">Broadcast curated financial memos and weekly market digests to verified client inboxes.</KasmTypography>
        </KasmStack>
        <KasmButton variant="contained" onClick={() => navigate('/admin/newsletters/new')} startIcon={<KasmIcon name="inbox" size={16} />}>Create New Campaign</KasmButton>
      </KasmBox>

      {isError && <KasmAlert severity="error">{friendlyPortalError(error)}</KasmAlert>}

      <KasmSectionCard title="Campaigns" subtitle="Draft, schedule, and dispatch newsletter campaigns to active subscribers.">
        <KasmStack spacing={2}>
          {isPending ? <TableSkeleton rows={5} columns={6} /> : (
            <KasmTable minWidth={860} ariaLabel="Campaigns">
              <KasmTableHead>
                <KasmTableRow>
                  <KasmTableCell header>Subject & Preview</KasmTableCell>
                  <KasmTableCell header>Status</KasmTableCell>
                  <KasmTableCell header>Audience</KasmTableCell>
                  <KasmTableCell header>Open Rate</KasmTableCell>
                  <KasmTableCell header>Schedule</KasmTableCell>
                  <KasmTableCell header align="right">Actions</KasmTableCell>
                </KasmTableRow>
              </KasmTableHead>
              <KasmTableBody>
                {newsletters.map((newsletter) => {
                  const canSend = newsletter.status !== 'Sent' && newsletter.status !== 'Sending' && canBroadcast;
                  return (
                    <KasmTableRow key={newsletter.id}>
                      <KasmTableCell>
                        <KasmTypography variant="body2" sx={{ fontWeight: 800 }}>{newsletter.subject}</KasmTypography>
                        {newsletter.introduction && <KasmTypography variant="caption" color="text.secondary">{newsletter.introduction}</KasmTypography>}
                      </KasmTableCell>
                      <KasmTableCell>
                        <KasmChip label={newsletter.status} size="small" color={statusColor(newsletter.status)} />
                        {newsletter.errorMessage && (
                          <KasmTypography variant="caption" color={newsletter.status === 'Failed' ? 'error.main' : 'text.secondary'} sx={{ display: 'block', mt: 0.5, maxWidth: 220 }}>
                            {newsletter.errorMessage}
                          </KasmTypography>
                        )}
                      </KasmTableCell>
                      <KasmTableCell><KasmTypography variant="caption" sx={{ fontWeight: 700 }}>{newsletter.recipientCount ? `${newsletter.recipientCount} subscribers` : 'All Active'}</KasmTypography></KasmTableCell>
                      <KasmTableCell><KasmTypography variant="caption" color="primary.main" sx={{ fontWeight: 700 }}>{newsletter.openRate ? `${newsletter.openRate}%` : '—'}</KasmTypography></KasmTableCell>
                      <KasmTableCell>
                        <KasmStack spacing={0.25}>
                          {newsletter.status === 'Scheduled' && newsletter.scheduledAt && (
                            <KasmTypography variant="caption" sx={{ fontWeight: 700 }}>
                              Next: {formatIst(newsletter.scheduledAt)}
                            </KasmTypography>
                          )}
                          {describeSchedule(newsletter) && newsletter.status === 'Scheduled' && newsletter.cadence && (
                            <KasmTypography variant="caption" color="text.secondary">{describeSchedule(newsletter)}</KasmTypography>
                          )}
                          {newsletter.sentAt && (
                            <KasmTypography variant="caption" color="text.secondary">Last sent: {formatIst(newsletter.sentAt)}</KasmTypography>
                          )}
                          {!newsletter.sentAt && newsletter.status !== 'Scheduled' && (
                            <KasmTypography variant="caption" color="text.secondary">{newsletter.status === 'Draft' ? 'Draft' : '—'}</KasmTypography>
                          )}
                        </KasmStack>
                      </KasmTableCell>
                      <KasmTableCell align="right">
                        <KasmTableRowActions
                          id={`newsletter-actions-${newsletter.id}`}
                          items={[
                            ...(canSend
                              ? [{
                                  id: 'send',
                                  label: 'Send now',
                                  onClick: () => handleSendNow(newsletter),
                                }]
                              : []),
                            {
                              id: 'edit',
                              label: 'Edit',
                              onClick: () => navigate(`/admin/newsletters/edit/${newsletter.id}`),
                            },
                            {
                              id: 'delete',
                              label: 'Delete',
                              color: 'error.main',
                              divider: true,
                              onClick: () => setDeleteTarget(newsletter),
                            },
                          ]}
                        />
                      </KasmTableCell>
                    </KasmTableRow>
                  );
                })}
                {newsletters.length === 0 && (
                  <KasmTableRow>
                    <KasmTableCell colSpan={6} align="center" ellipsis={false}>
                      <KasmNoDataPresent
                        message="No newsletter campaigns created yet."
                        variant="iconWithText"
                        height="auto"
                      />
                    </KasmTableCell>
                  </KasmTableRow>
                )}
              </KasmTableBody>
            </KasmTable>
          )}
        </KasmStack>
      </KasmSectionCard>

      <KasmModal
        open={Boolean(deleteTarget)}
        handleClose={() => setDeleteTarget(null)}
        title="Delete campaign?"
        maxWidth="xs"
        dialogContent={(
          <KasmGrid size={{ xs: 12 }}>
            <KasmStack spacing={1.5} sx={{ py: 1.5 }}>
              <KasmTypography variant="body2">
                Are you sure you want to permanently delete <strong>{deleteTarget?.subject || 'this newsletter campaign'}</strong>?
              </KasmTypography>
              <KasmTypography variant="caption" color="text.secondary">
                Any scheduled send for this campaign will be cancelled. This cannot be undone.
              </KasmTypography>
            </KasmStack>
          </KasmGrid>
        )}
        actions={(
          <KasmStack direction="row" spacing={1}>
            <KasmButton variant="outlined" onClick={() => setDeleteTarget(null)}>Cancel</KasmButton>
            <KasmButton variant="error" onClick={handleDelete} loading={deleteNewsletter.isPending} disabled={deleteNewsletter.isPending}>Delete Campaign</KasmButton>
          </KasmStack>
        )}
      />
      <KasmSnackbar
        open={Boolean(toast.message)}
        message={toast.message}
        onClose={() => setToast({ message: '', color: 'success' })}
        color={toast.color}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      />
    </KasmStack>
  );
};
