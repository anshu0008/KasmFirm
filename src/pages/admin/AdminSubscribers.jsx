import React, { useState } from 'react';
import {
  KasmAlert,
  KasmBox,
  KasmButton,
  KasmChip,
  KasmDropdownInput,
  KasmGrid,
  KasmIcon,
  KasmInput,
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
import {
  useAddSubscriber,
  useDeleteSubscriber,
  useSubscribers,
  useToggleSubscriberStatus,
} from '../../services/query/useApiQueries';
import { validateEmailFormat } from '../../utils/emailValidator';
import { TableSkeleton } from '../../components/ui/Skeleton';
import { ListPagination } from '../../components/common/ListPagination';
import { usePagedList } from '../../hooks/usePagedList';
import { friendlyPortalError } from '../../utils/portalErrors';

export const AdminSubscribers = () => {
  const { data: subscribers = [], isPending, isError, error } = useSubscribers();
  const addSubscriber = useAddSubscriber();
  const toggleSubscriberStatus = useToggleSubscriberStatus();
  const deleteSubscriber = useDeleteSubscriber();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [newEmail, setNewEmail] = useState('');
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toast, setToast] = useState({ message: '', color: 'info' });

  const handleToggleStatus = async (subscriber) => {
    try {
      const updated = await toggleSubscriberStatus.mutateAsync(subscriber.id);
      setToast({ message: `Subscriber updated to ${updated.status}`, color: 'info' });
    } catch (err) {
      setToast({ message: friendlyPortalError(err), color: 'error' });
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteSubscriber.mutateAsync(deleteTarget.id);
      setDeleteTarget(null);
      setToast({ message: 'Subscriber removed', color: 'info' });
    } catch (err) {
      setToast({ message: friendlyPortalError(err), color: 'error' });
    }
  };

  const handleAddSubscriber = async (event) => {
    event.preventDefault();
    const check = validateEmailFormat(newEmail);
    if (!check.isValid) {
      setToast({ message: check.error || 'Please enter a valid email address.', color: 'error' });
      return;
    }
    try {
      await addSubscriber.mutateAsync({ email: check.cleanEmail, source: 'Admin Manual Add' });
      setToast({ message: `Added ${check.cleanEmail} to subscriber list`, color: 'success' });
      setNewEmail('');
      setAddModalOpen(false);
    } catch (err) {
      setToast({ message: err.message || 'Failed to add subscriber', color: 'error' });
    }
  };

  const handleExportCSV = () => {
    const headers = 'ID,Email,Status,Source,SubscribedAt\n';
    const rows = subscribers.map((subscriber) => `"${subscriber.id}","${subscriber.email}","${subscriber.status}","${subscriber.source}","${subscriber.subscribedAt}"`).join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `kasm_subscribers_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setToast({ message: 'Subscribers exported to CSV', color: 'info' });
  };

  const filtered = subscribers.filter((subscriber) => {
    const matchesSearch = subscriber.email.toLowerCase().includes(search.toLowerCase())
      || subscriber.source.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'All' || subscriber.status === statusFilter;
    return matchesSearch && matchesStatus;
  });
  const paged = usePagedList(filtered, { resetKey: `${search}|${statusFilter}` });
  const activeCount = subscribers.filter((item) => item.status === 'Active').length;
  const unsubscribedCount = subscribers.filter((item) => item.status === 'Unsubscribed').length;

  const statusOptions = [
    { label: `All (${subscribers.length})`, value: 'All', color: 'secondary' },
    { label: `Active (${activeCount})`, value: 'Active', color: 'success' },
    { label: `Unsubscribed (${unsubscribedCount})`, value: 'Unsubscribed', color: 'secondary' },
  ];

  return (
    <KasmStack spacing={2} sx={{ pb: 6 }}>
      <KasmBox sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', gap: 2 }}>
        <KasmStack spacing={1}>
          <KasmTypography component="h1" sx={{ fontSize: 24, fontWeight: 800 }}>Newsletter Subscribers</KasmTypography>
          <KasmTypography variant="caption" color="text.secondary">Total of {subscribers.length} subscribers enrolled in the firm's financial brief.</KasmTypography>
        </KasmStack>
        <KasmStack direction="row" spacing={1}>
          <KasmButton variant="outlined" onClick={handleExportCSV} startIcon={<KasmIcon name="download" size={16} />}>Export CSV</KasmButton>
          <KasmButton variant="contained" onClick={() => setAddModalOpen(true)} startIcon={<KasmIcon name="user-plus" size={16} />}>Add Subscriber</KasmButton>
        </KasmStack>
      </KasmBox>

      {isError && <KasmAlert severity="error">{friendlyPortalError(error)}</KasmAlert>}

      <KasmSectionCard>
        <KasmStack spacing={2}>
          <KasmBox
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', md: 'row' },
              alignItems: { md: 'center' },
              justifyContent: 'space-between',
              gap: 1,
            }}
          >
            <KasmBox sx={{ width: { xs: '100%', md: 288 }, flexShrink: 0 }}>
              <KasmInput id="subscribers-search" name="subscribers-search" fullWidth size="small" placeholder="Search email or source..." value={search} onChange={(event) => setSearch(event.target.value)} startAdornment={<KasmIcon name="search" size={16} />} />
            </KasmBox>
            <KasmBox sx={{ width: { xs: '100%', md: 220 } }}>
              <KasmDropdownInput
                id="subscribers-status-filter"
                name="statusFilter"
                label="Filter"
                inlineLabel
                size="small"
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                options={statusOptions}
              />
            </KasmBox>
          </KasmBox>

          {isPending ? <TableSkeleton rows={6} columns={5} /> : (
            <KasmTable minWidth={720} ariaLabel="Subscribers">
              <KasmTableHead>
                <KasmTableRow>
                  <KasmTableCell header>Subscriber Email</KasmTableCell>
                  <KasmTableCell header>Status</KasmTableCell>
                  <KasmTableCell header>Source</KasmTableCell>
                  <KasmTableCell header>Subscription Date</KasmTableCell>
                  <KasmTableCell header align="right">Actions</KasmTableCell>
                </KasmTableRow>
              </KasmTableHead>
              <KasmTableBody>
                {paged.pageItems.map((subscriber) => (
                  <KasmTableRow key={subscriber.id}>
                    <KasmTableCell><KasmTypography variant="body2" sx={{ fontWeight: 800 }}>{subscriber.email}</KasmTypography></KasmTableCell>
                    <KasmTableCell><KasmChip label={subscriber.status} size="small" color={subscriber.status === 'Active' ? 'success' : 'secondary'} /></KasmTableCell>
                    <KasmTableCell><KasmTypography variant="caption" color="text.secondary">{subscriber.source}</KasmTypography></KasmTableCell>
                    <KasmTableCell><KasmTypography variant="caption" color="text.secondary">{new Date(subscriber.subscribedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</KasmTypography></KasmTableCell>
                    <KasmTableCell align="right">
                      <KasmTableRowActions
                        id={`subscriber-actions-${subscriber.id}`}
                        items={[
                          {
                            id: 'toggle',
                            label: subscriber.status === 'Active' ? 'Mark unsubscribed' : 'Reactivate',
                            onClick: () => handleToggleStatus(subscriber),
                          },
                          {
                            id: 'delete',
                            label: 'Delete',
                            color: 'error.main',
                            divider: true,
                            onClick: () => setDeleteTarget(subscriber),
                          },
                        ]}
                      />
                    </KasmTableCell>
                  </KasmTableRow>
                ))}
                {filtered.length === 0 && (
                  <KasmTableRow>
                    <KasmTableCell colSpan={5} align="center" ellipsis={false}>
                      <KasmNoDataPresent
                        message="No matching subscribers."
                        variant="iconWithText"
                        height="auto"
                      />
                    </KasmTableCell>
                  </KasmTableRow>
                )}
              </KasmTableBody>
            </KasmTable>
          )}
          {!isPending && <ListPagination paged={paged} ariaLabel="Subscribers pagination" />}
        </KasmStack>
      </KasmSectionCard>

      <KasmModal
        open={addModalOpen}
        handleClose={() => setAddModalOpen(false)}
        title="Enroll New Subscriber"
        maxWidth="sm"
        actionShow={false}
        dialogContent={(
          <KasmGrid size={{ xs: 12 }}>
            <KasmBox component="form" onSubmit={handleAddSubscriber} sx={{ py: 1 }}>
              <KasmStack spacing={2}>
                <KasmTypography variant="caption" color="text.secondary">Manually add a verified client or partner email address to the newsletter distribution list.</KasmTypography>
                <KasmInput id="new-subscriber-email" name="email" label="Email Address" type="email" fullWidth value={newEmail} onChange={(event) => setNewEmail(event.target.value)} placeholder="client@company.com" required />
                <KasmStack direction="row" spacing={1} sx={{ justifyContent: 'flex-end', pt: 1 }}>
                  <KasmButton variant="outlined" type="button" onClick={() => setAddModalOpen(false)}>Cancel</KasmButton>
                  <KasmButton type="submit" variant="contained" loading={addSubscriber.isPending} disabled={addSubscriber.isPending}>Enroll Subscriber</KasmButton>
                </KasmStack>
              </KasmStack>
            </KasmBox>
          </KasmGrid>
        )}
      />

      <KasmModal
        open={Boolean(deleteTarget)}
        handleClose={() => setDeleteTarget(null)}
        title="Remove subscriber?"
        maxWidth="xs"
        dialogContent={(
          <KasmGrid size={{ xs: 12 }}>
            <KasmStack spacing={1.5} sx={{ py: 1.5 }}>
              <KasmTypography variant="body2">
                Are you sure you want to permanently remove <strong>{deleteTarget?.email || 'this subscriber'}</strong> from the newsletter list?
              </KasmTypography>
              <KasmTypography variant="caption" color="text.secondary">
                They will no longer receive newsletter dispatches. This cannot be undone.
              </KasmTypography>
            </KasmStack>
          </KasmGrid>
        )}
        actions={(
          <KasmStack direction="row" spacing={1}>
            <KasmButton variant="outlined" onClick={() => setDeleteTarget(null)}>Cancel</KasmButton>
            <KasmButton variant="error" onClick={confirmDelete} loading={deleteSubscriber.isPending} disabled={deleteSubscriber.isPending}>
              Remove subscriber
            </KasmButton>
          </KasmStack>
        )}
      />

      <KasmSnackbar
        open={Boolean(toast.message)}
        message={toast.message}
        onClose={() => setToast({ message: '', color: 'info' })}
        color={toast.color}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      />
    </KasmStack>
  );
};
