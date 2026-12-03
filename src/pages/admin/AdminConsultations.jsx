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
import { ConsultationWorkflowDialogs, useConsultationWorkflow } from '../../components/admin/ConsultationWorkflow';
import { leadershipTeam } from '../../data/mockData';
import { api } from '../../services/api';
import { formatFileSize } from '../../services/consultations/documents';
import { useAssignees, useConsultations, useDeleteConsultation } from '../../services/query/useApiQueries';
import { consultationStatusColor } from '../../types';
import { TableSkeleton } from '../../components/ui/Skeleton';
import { ListPagination } from '../../components/common/ListPagination';
import { usePagedList } from '../../hooks/usePagedList';
import { friendlyPortalError } from '../../utils/portalErrors';

const requestedPartnerName = (ticket) => leadershipTeam.find((leader) => leader.id === ticket.requestedLeaderId)?.name || '';
const pipeline = ['Open', 'Assigned', 'Pending', 'Completed', 'Archived'];

export const AdminConsultations = () => {
  const { data: inquiries = [], isPending, isError, error } = useConsultations();
  const workflow = useConsultationWorkflow();
  const assigneesQuery = useAssignees(true);
  const deleteConsultation = useDeleteConsultation();
  const assigneeNames = Object.fromEntries((assigneesQuery.data || []).map((item) => [item.id, item.name]));
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [selectedInquiryId, setSelectedInquiryId] = useState(null);
  const selectedInquiry = inquiries.find((item) => item.id === selectedInquiryId) || null;
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteError, setDeleteError] = useState('');
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState('');
  const [toast, setToast] = useState('');

  const downloadDocument = async (inquiry) => {
    setDownloading(true);
    setDownloadError('');
    try {
      const url = await api.consultations.getDocumentUrl(inquiry.documentPath);
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (err) {
      setDownloadError(err.message || 'Could not open the document.');
    } finally {
      setDownloading(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleteError('');
    try {
      const name = deleteTarget.fullName;
      await deleteConsultation.mutateAsync(deleteTarget.id);
      if (selectedInquiryId === deleteTarget.id) {
        setSelectedInquiryId(null);
        setDownloadError('');
      }
      setDeleteTarget(null);
      setToast(`Enquiry from ${name} deleted.`);
    } catch (err) {
      setDeleteError(friendlyPortalError(err));
    }
  };

  const filtered = inquiries.filter((inquiry) => {
    const matchesSearch = inquiry.fullName.toLowerCase().includes(search.toLowerCase())
      || inquiry.email.toLowerCase().includes(search.toLowerCase())
      || inquiry.serviceInterestedIn.toLowerCase().includes(search.toLowerCase())
      || (inquiry.company && inquiry.company.toLowerCase().includes(search.toLowerCase()));
    return matchesSearch && (statusFilter === 'All' || inquiry.status === statusFilter);
  });

  const paged = usePagedList(filtered, { resetKey: `${search}|${statusFilter}` });

  const statusOptions = [
    { label: `All (${inquiries.length})`, value: 'All', color: 'secondary' },
    ...pipeline.map((status) => ({
      label: `${status} (${inquiries.filter((item) => item.status === status).length})`,
      value: status,
      color: consultationStatusColor(status),
    })),
  ];

  return (
    <KasmStack spacing={2} sx={{ pb: 6 }}>
      <KasmStack spacing={1}>
        <KasmTypography component="h1" sx={{ fontSize: 24, fontWeight: 800 }}>Client Inquiries & Booking Pipeline</KasmTypography>
        <KasmTypography variant="caption" color="text.secondary">Take an open ticket or assign it. Claim and send-back live on the assigned person’s dashboard.</KasmTypography>
      </KasmStack>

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
              <KasmInput id="consultations-search" name="consultations-search" fullWidth placeholder="Search client, company, or service..." value={search} onChange={(event) => setSearch(event.target.value)} startAdornment={<KasmIcon name="search" size={16} />} />
            </KasmBox>
            <KasmBox sx={{ width: { xs: '100%', md: 220 } }}>
              <KasmDropdownInput
                id="consultations-status-filter"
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

          {isPending ? <TableSkeleton rows={6} columns={6} /> : (
            <KasmTable minWidth={860} ariaLabel="Enquiries">
              <KasmTableHead>
                <KasmTableRow>
                  <KasmTableCell header>Client & Organization</KasmTableCell>
                  <KasmTableCell header>Practice Interested</KasmTableCell>
                  <KasmTableCell header>Contact Details</KasmTableCell>
                  <KasmTableCell header>Pipeline Status</KasmTableCell>
                  <KasmTableCell header>Received At</KasmTableCell>
                  <KasmTableCell header align="right">Actions</KasmTableCell>
                </KasmTableRow>
              </KasmTableHead>
              <KasmTableBody>
                {paged.pageItems.map((inquiry) => (
                  <KasmTableRow key={inquiry.id}>
                    <KasmTableCell>
                      <KasmTypography variant="body2" sx={{ fontWeight: 800 }}>{inquiry.fullName}</KasmTypography>
                      {inquiry.company && (
                        <KasmStack direction="row" spacing={0.5} sx={{ alignItems: 'center', color: 'text.secondary' }}>
                          <KasmIcon name="building-2" size={12} />
                          <KasmTypography variant="caption">{inquiry.company}</KasmTypography>
                        </KasmStack>
                      )}
                    </KasmTableCell>
                    <KasmTableCell>
                      <KasmTypography variant="caption" sx={{ fontWeight: 700, color: 'primary.main', bgcolor: 'secondary.light', px: 1, py: 0.25, borderRadius: 0.5 }}>{inquiry.serviceInterestedIn}</KasmTypography>
                    </KasmTableCell>
                    <KasmTableCell>
                      <KasmTypography variant="caption">{inquiry.email}</KasmTypography>
                      {inquiry.phone && <KasmTypography sx={{ fontSize: 11, color: 'text.secondary' }}>{inquiry.phone}</KasmTypography>}
                    </KasmTableCell>
                    <KasmTableCell>
                      <KasmStack spacing={0.5}>
                        <KasmChip label={inquiry.status} size="small" color={consultationStatusColor(inquiry.status)} />
                        {inquiry.assigneeStaffId && (
                          <KasmTypography variant="caption" color="text.secondary">{assigneeNames[inquiry.assigneeStaffId] || 'Assigned'}</KasmTypography>
                        )}
                      </KasmStack>
                    </KasmTableCell>
                    <KasmTableCell>
                      <KasmTypography variant="caption" color="text.secondary">{new Date(inquiry.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</KasmTypography>
                    </KasmTableCell>
                    <KasmTableCell align="right">
                      <KasmStack direction="row" spacing={0.5} sx={{ justifyContent: 'flex-end', alignItems: 'center' }}>
                        {inquiry.status === 'Open' && (
                          <>
                            <KasmButton size="small" onClick={() => workflow.take(inquiry)} loading={workflow.busy}>Take</KasmButton>
                            <KasmButton size="small" variant="outlined" onClick={() => workflow.openAssign(inquiry)}>Assign</KasmButton>
                          </>
                        )}
                        {workflow.canClaim(inquiry) && (
                          <KasmButton size="small" onClick={() => workflow.openClaim(inquiry)}>Claim</KasmButton>
                        )}
                        {workflow.canReject(inquiry) && (
                          <KasmButton size="small" variant="error" onClick={() => workflow.openReject(inquiry)}>Send back</KasmButton>
                        )}
                        {workflow.canComplete(inquiry) && (
                          <KasmButton size="small" onClick={() => workflow.openComplete(inquiry)}>Complete</KasmButton>
                        )}
                        {inquiry.status === 'Completed' && (
                          <KasmButton size="small" variant="outlined" onClick={() => setSelectedInquiryId(inquiry.id)}>Follow-up</KasmButton>
                        )}
                        <KasmTableRowActions
                          id={`consultation-actions-${inquiry.id}`}
                          items={[
                            {
                              id: 'view',
                              label: 'View details',
                              onClick: () => setSelectedInquiryId(inquiry.id),
                            },
                            {
                              id: 'email',
                              label: 'Send email',
                              onClick: () => {
                                window.location.href = `mailto:${inquiry.email}?subject=Regarding Your Consultation Request with KASM & Co.`;
                              },
                            },
                            {
                              id: 'delete',
                              label: 'Delete',
                              color: 'error.main',
                              divider: true,
                              onClick: () => { setDeleteError(''); setDeleteTarget(inquiry); },
                            },
                          ]}
                        />
                      </KasmStack>
                    </KasmTableCell>
                  </KasmTableRow>
                ))}
                {filtered.length === 0 && (
                  <KasmTableRow>
                    <KasmTableCell colSpan={6} align="center" ellipsis={false}>
                      <KasmNoDataPresent
                        message="No tickets match this view. New public requests appear here as Open."
                        variant="iconWithText"
                        height="auto"
                      />
                    </KasmTableCell>
                  </KasmTableRow>
                )}
              </KasmTableBody>
            </KasmTable>
          )}
          {!isPending && <ListPagination paged={paged} ariaLabel="Enquiries pagination" />}
        </KasmStack>
      </KasmSectionCard>

      {selectedInquiry && (
        <KasmModal
          open
          handleClose={() => { setSelectedInquiryId(null); setDownloadError(''); }}
          title="Consultation Request Details"
          secondaryHeader={`ID: ${selectedInquiry.id}`}
          maxWidth="sm"
          dialogContent={(
            <KasmGrid size={{ xs: 12 }}>
              <KasmStack spacing={2}>
                <KasmGrid container spacing={2}>
                  <KasmGrid size={{ xs: 6 }}><KasmTypography variant="caption" color="text.secondary">Client Name</KasmTypography><KasmTypography sx={{ fontWeight: 800 }}>{selectedInquiry.fullName}</KasmTypography></KasmGrid>
                  <KasmGrid size={{ xs: 6 }}><KasmTypography variant="caption" color="text.secondary">Company / Entity</KasmTypography><KasmTypography sx={{ fontWeight: 800 }}>{selectedInquiry.company || 'Individual / Proprietor'}</KasmTypography></KasmGrid>
                  <KasmGrid size={{ xs: 6 }}><KasmTypography variant="caption" color="text.secondary">Email</KasmTypography><KasmTypography color="primary.main" sx={{ fontWeight: 700 }}>{selectedInquiry.email}</KasmTypography></KasmGrid>
                  <KasmGrid size={{ xs: 6 }}><KasmTypography variant="caption" color="text.secondary">Phone</KasmTypography><KasmTypography sx={{ fontWeight: 700 }}>{selectedInquiry.phone || 'N/A'}</KasmTypography></KasmGrid>
                  <KasmGrid size={{ xs: 6 }}><KasmTypography variant="caption" color="text.secondary">Status</KasmTypography><KasmChip label={selectedInquiry.status} size="small" color={consultationStatusColor(selectedInquiry.status)} /></KasmGrid>
                  <KasmGrid size={{ xs: 6 }}><KasmTypography variant="caption" color="text.secondary">Kind</KasmTypography><KasmTypography sx={{ fontWeight: 700 }}>{selectedInquiry.kind === 'personal'
                    ? `Personal${requestedPartnerName(selectedInquiry) ? ` · ${requestedPartnerName(selectedInquiry)}` : ''}`
                    : 'General'}</KasmTypography></KasmGrid>
                  <KasmGrid size={{ xs: 6 }}><KasmTypography variant="caption" color="text.secondary">Assignee</KasmTypography><KasmTypography sx={{ fontWeight: 700 }}>{assigneeNames[selectedInquiry.assigneeStaffId] || 'Unassigned'}</KasmTypography></KasmGrid>
                  <KasmGrid size={{ xs: 6 }}><KasmTypography variant="caption" color="text.secondary">Asked for</KasmTypography><KasmTypography sx={{ fontWeight: 700 }}>{selectedInquiry.preferredDate || '—'} · {selectedInquiry.preferredTime || '—'}</KasmTypography></KasmGrid>
                </KasmGrid>
                {selectedInquiry.meetUrl && (
                  <KasmBox>
                    <KasmTypography variant="caption" color="text.secondary">Google Meet</KasmTypography>
                    <KasmTypography component="a" href={selectedInquiry.meetUrl} target="_blank" rel="noreferrer" color="primary.main" sx={{ fontWeight: 700, display: 'block' }}>
                      {selectedInquiry.meetUrl}
                    </KasmTypography>
                  </KasmBox>
                )}
                {(selectedInquiry.rejectionNote || selectedInquiry.rejectedByStaffId) && (
                  <KasmBox>
                    <KasmTypography variant="caption" color="text.secondary">Last sent back by</KasmTypography>
                    <KasmTypography sx={{ fontWeight: 800 }}>
                      {assigneeNames[selectedInquiry.rejectedByStaffId] || 'A colleague'}
                    </KasmTypography>
                    {selectedInquiry.rejectionNote && (
                      <KasmTypography variant="body2" sx={{ mt: 0.5, p: 1.5, border: 1, borderColor: 'divider', borderRadius: 0.5 }}>{selectedInquiry.rejectionNote}</KasmTypography>
                    )}
                  </KasmBox>
                )}
                {(selectedInquiry.reviewNotes || selectedInquiry.followUpNotes || selectedInquiry.documentPath) && (
                  <KasmStack spacing={1.5}>
                    <KasmTypography sx={{ fontWeight: 800 }}>
                      Follow-up{selectedInquiry.completedAt ? ` · completed ${new Date(selectedInquiry.completedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}` : ''}
                    </KasmTypography>
                    {selectedInquiry.reviewNotes && (
                      <KasmBox>
                        <KasmTypography variant="caption" color="text.secondary">Meeting review</KasmTypography>
                        <KasmTypography variant="body2" sx={{ mt: 0.5, p: 1.5, border: 1, borderColor: 'divider', borderRadius: 0.5, whiteSpace: 'pre-line' }}>{selectedInquiry.reviewNotes}</KasmTypography>
                      </KasmBox>
                    )}
                    {selectedInquiry.followUpNotes && (
                      <KasmBox>
                        <KasmTypography variant="caption" color="text.secondary">Follow-up actions</KasmTypography>
                        <KasmTypography variant="body2" sx={{ mt: 0.5, p: 1.5, border: 1, borderColor: 'divider', borderRadius: 0.5, whiteSpace: 'pre-line' }}>{selectedInquiry.followUpNotes}</KasmTypography>
                      </KasmBox>
                    )}
                    {selectedInquiry.documentPath && (
                      <KasmBox>
                        <KasmTypography variant="caption" color="text.secondary">Meeting document</KasmTypography>
                        <KasmStack direction="row" spacing={1.5} sx={{ alignItems: 'center', mt: 0.5, flexWrap: 'wrap' }}>
                          <KasmTypography variant="body2" sx={{ fontWeight: 700 }}>
                            {selectedInquiry.documentName} · {formatFileSize(selectedInquiry.documentSize)}
                          </KasmTypography>
                          <KasmButton size="small" variant="outlined" onClick={() => downloadDocument(selectedInquiry)} loading={downloading}>Download</KasmButton>
                        </KasmStack>
                        {downloadError && <KasmAlert severity="error" sx={{ mt: 1 }}>{downloadError}</KasmAlert>}
                      </KasmBox>
                    )}
                  </KasmStack>
                )}
                <KasmBox>
                  <KasmTypography variant="caption" color="text.secondary">Practice Area</KasmTypography>
                  <KasmTypography variant="caption" sx={{ display: 'inline-block', mt: 0.5, bgcolor: 'secondary.light', color: 'primary.main', fontWeight: 800, px: 1.25, py: 0.5, borderRadius: 0.5 }}>{selectedInquiry.serviceInterestedIn}</KasmTypography>
                </KasmBox>
                <KasmBox>
                  <KasmTypography variant="caption" color="text.secondary">Client Message & Requirements</KasmTypography>
                  <KasmTypography variant="body2" sx={{ mt: 0.5, p: 1.5, border: 1, borderColor: 'divider', borderRadius: 0.5, whiteSpace: 'pre-line' }}>{selectedInquiry.message}</KasmTypography>
                </KasmBox>
              </KasmStack>
            </KasmGrid>
          )}
          actions={(
            <KasmStack direction="row" spacing={1}>
              <KasmButton variant="outlined" onClick={() => { setSelectedInquiryId(null); setDownloadError(''); }}>Close</KasmButton>
              <KasmButton color="error" variant="outlined" onClick={() => { setDeleteError(''); setDeleteTarget(selectedInquiry); }}>Delete</KasmButton>
              <KasmButton component="a" href={`mailto:${selectedInquiry.email}?subject=KASM & Co. Consultation Response`}>Reply to Client</KasmButton>
            </KasmStack>
          )}
        />
      )}

      <KasmModal
        open={Boolean(deleteTarget)}
        handleClose={() => { setDeleteTarget(null); setDeleteError(''); }}
        title="Delete enquiry?"
        maxWidth="xs"
        dialogContent={(
          <KasmGrid size={{ xs: 12 }}>
            <KasmStack spacing={1.5} sx={{ py: 1.5 }}>
              <KasmTypography variant="body2">
                Are you sure you want to permanently delete the enquiry from <strong>{deleteTarget?.fullName || 'this client'}</strong>?
              </KasmTypography>
              <KasmTypography variant="caption" color="text.secondary">
                This permanently removes the enquiry from the queue and cannot be undone.
              </KasmTypography>
              {deleteError && <KasmAlert severity="error">{deleteError}</KasmAlert>}
            </KasmStack>
          </KasmGrid>
        )}
        actions={(
          <KasmStack direction="row" spacing={1}>
            <KasmButton variant="outlined" onClick={() => { setDeleteTarget(null); setDeleteError(''); }}>Cancel</KasmButton>
            <KasmButton
              variant="error"
              onClick={confirmDelete}
              loading={deleteConsultation.isPending}
              disabled={deleteConsultation.isPending}
              aria-busy={deleteConsultation.isPending}
            >
              Delete enquiry
            </KasmButton>
          </KasmStack>
        )}
      />

      <ConsultationWorkflowDialogs workflow={workflow} />
      <KasmSnackbar
        open={Boolean(toast)}
        message={toast}
        onClose={() => setToast('')}
        color="success"
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      />
    </KasmStack>
  );
};
