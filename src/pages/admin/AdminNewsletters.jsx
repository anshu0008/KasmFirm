import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  Alert,
} from '@mui/material';
import { useAuth } from '../../context/AuthContext';
import { useDeleteNewsletter, useNewsletters, useSendNewsletter } from '../../services/query/useApiQueries';
import { TableSkeleton } from '../../components/ui/Skeleton';

export const AdminNewsletters = () => {
  const navigate = useNavigate();
  const { hasPermission } = useAuth();
  const canBroadcast = hasPermission('broadcast_newsletters');
  const { data: newsletters = [], isPending } = useNewsletters();
  const deleteNewsletter = useDeleteNewsletter();
  const sendNewsletter = useSendNewsletter();
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  const handleDelete = async () => {
    if (!deleteTargetId) return;
    await deleteNewsletter.mutateAsync(deleteTargetId);
    setDeleteTargetId(null);
  };

  const handleSendNow = async (nl) => {
    try {
      await sendNewsletter.mutateAsync(nl.id);
      setToastMessage(`Dispatched "${nl.subject}" to all active subscribers.`);
    } catch (error) {
      setToastMessage(error.message);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#131b2e] tracking-tight">
            Newsletter & Dispatch Campaigns
          </h1>
          <p className="text-xs text-[#565e74] mt-0.5">
            Broadcast curated financial memos and weekly market digests to verified client inboxes.
          </p>
        </div>
        <Button
          variant="contained"
          onClick={() => navigate('/admin/newsletters/new')}
          className="bg-[#00288e] text-white font-bold text-xs px-4 py-2.5 rounded-lg shadow"
          startIcon={<span className="material-symbols-outlined text-sm">forward_to_inbox</span>}
        >
          Create New Campaign
        </Button>
      </div>

      {/* Campaigns Table */}
      <Paper className="rounded-2xl border border-[#e3e1eb] overflow-hidden luxury-card-shadow">
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Subject & Preview</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Audience</TableCell>
                <TableCell>Open Rate</TableCell>
                <TableCell>Dispatch Date</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {isPending ? (
                <TableSkeleton rows={5} columns={6} />
              ) : newsletters.map((nl) => (
                <TableRow key={nl.id} hover>
                  <TableCell>
                    <div className="font-bold text-xs sm:text-sm text-[#131b2e] max-w-md">
                      {nl.subject}
                    </div>
                    {nl.introduction && (
                      <div className="text-xs text-[#565e74] truncate max-w-md mt-0.5">
                        {nl.introduction}
                      </div>
                    )}
                  </TableCell>

                  <TableCell>
                    <Chip
                      label={nl.status}
                      size="small"
                      color={
                        nl.status === 'Sent'
                          ? 'success'
                          : nl.status === 'Scheduled'
                          ? 'warning'
                          : 'default'
                      }
                      className="text-[11px] font-bold"
                    />
                  </TableCell>

                  <TableCell>
                    <div className="text-xs font-semibold text-[#131b2e]">
                      {nl.recipientCount ? `${nl.recipientCount} subscribers` : 'All Active'}
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className="text-xs font-semibold text-[#00288e]">
                      {nl.openRate ? `${nl.openRate}%` : '—'}
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className="text-xs text-[#565e74]">
                      {nl.sentAt
                        ? new Date(nl.sentAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : nl.scheduledAt
                        ? `Scheduled: ${new Date(nl.scheduledAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                          })}`
                        : 'Draft'}
                    </div>
                  </TableCell>

                  <TableCell align="right">
                    <div className="flex items-center justify-end gap-1">
                      {nl.status !== 'Sent' && (
                        <Button
                          size="small"
                          onClick={() => handleSendNow(nl)}
                          disabled={!canBroadcast}
                          className="bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-[11px] font-bold px-2.5 py-1 rounded"
                        >
                          Send Now
                        </Button>
                      )}

                      <Link
                        to={`/admin/newsletters/edit/${nl.id}`}
                        className="p-1 text-slate-500 hover:text-[#00288e] rounded"
                        title="Edit Newsletter"
                      >
                        <span className="material-symbols-outlined text-base">edit</span>
                      </Link>

                      <IconButton
                        size="small"
                        onClick={() => setDeleteTargetId(nl.id)}
                        className="text-rose-500 hover:bg-rose-50"
                        title="Delete"
                      >
                        <span className="material-symbols-outlined text-base">delete</span>
                      </IconButton>
                    </div>
                  </TableCell>
                </TableRow>
              ))}

              {!isPending && newsletters.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} align="center" className="py-8 text-xs text-slate-400">
                    No newsletter campaigns created yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Delete Confirmation */}
      <Dialog open={Boolean(deleteTargetId)} onClose={() => setDeleteTargetId(null)}>
        <DialogTitle className="text-base font-bold text-[#131b2e]">Delete Campaign</DialogTitle>
        <DialogContent className="text-xs text-[#444653]">
          Are you sure you want to permanently delete this newsletter campaign?
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTargetId(null)} className="text-xs">
            Cancel
          </Button>
          <Button onClick={handleDelete} color="error" variant="contained" className="text-xs font-bold">
            Delete Campaign
          </Button>
        </DialogActions>
      </Dialog>

      {/* Toast */}
      <Snackbar
        open={Boolean(toastMessage)}
        autoHideDuration={4000}
        onClose={() => setToastMessage(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity="success" onClose={() => setToastMessage(null)}>
          {toastMessage}
        </Alert>
      </Snackbar>
    </div>
  );
};
