import React, { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  TextField,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  Alert,
} from '@mui/material';
import {
  useAddSubscriber,
  useDeleteSubscriber,
  useSubscribers,
  useToggleSubscriberStatus,
} from '../../services/query/useApiQueries';
import { validateEmailFormat } from '../../utils/emailValidator';
import { TableSkeleton } from '../../components/ui/Skeleton';

export const AdminSubscribers = () => {
  const { data: subscribers = [], isPending } = useSubscribers();
  const addSubscriber = useAddSubscriber();
  const toggleSubscriberStatus = useToggleSubscriberStatus();
  const deleteSubscriber = useDeleteSubscriber();
  const [search, setSearch] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  const handleToggleStatus = async (sub) => {
    const updated = await toggleSubscriberStatus.mutateAsync(sub.id);
    setToastMessage(`Subscriber updated to ${updated.status}`);
  };

  const handleDelete = async (id) => {
    await deleteSubscriber.mutateAsync(id);
    setToastMessage('Subscriber removed');
  };

  const handleAddSubscriber = async (e) => {
    e.preventDefault();
    const check = validateEmailFormat(newEmail);
    if (!check.isValid) {
      setToastMessage(check.error || 'Please enter a valid email address.');
      return;
    }
    try {
      await addSubscriber.mutateAsync({ email: check.cleanEmail, source: 'Admin Manual Add' });
      setToastMessage(`Added ${check.cleanEmail} to subscriber list`);
      setNewEmail('');
      setAddModalOpen(false);
    } catch (err) {
      setToastMessage(err.message || 'Failed to add subscriber');
    }
  };

  const handleExportCSV = () => {
    const headers = 'ID,Email,Status,Source,SubscribedAt\n';
    const rows = subscribers
      .map(
        (s) =>
          `"${s.id}","${s.email}","${s.status}","${s.source}","${s.subscribedAt}"`
      )
      .join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `kasm_subscribers_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setToastMessage('Subscribers exported to CSV');
  };

  const filtered = subscribers.filter((s) =>
    s.email.toLowerCase().includes(search.toLowerCase()) ||
    s.source.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#131b2e] tracking-tight">
            Newsletter Subscribers
          </h1>
          <p className="text-xs text-[#565e74] mt-0.5">
            Total of {subscribers.length} subscribers enrolled in the firm's financial brief.
          </p>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outlined"
            onClick={handleExportCSV}
            className="border-slate-300 text-slate-700 text-xs font-bold"
            startIcon={<span className="material-symbols-outlined text-sm">download</span>}
          >
            Export CSV
          </Button>
          <Button
            variant="contained"
            onClick={() => setAddModalOpen(true)}
            className="bg-[#00288e] text-white font-bold text-xs px-4 py-2.5 rounded-lg shadow"
            startIcon={<span className="material-symbols-outlined text-sm">person_add</span>}
          >
            Add Subscriber
          </Button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-[#e3e1eb] luxury-card-shadow flex items-center justify-between">
        <div className="w-full sm:w-80">
          <TextField
            id="subscribers-search"
            fullWidth
            size="small"
            placeholder="Search email or source..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            slotProps={{
              input: {
                startAdornment: (
                  <span className="material-symbols-outlined text-slate-400 mr-2 text-base">search</span>
                ),
              },
            }}
          />
        </div>
        <div className="text-xs text-[#565e74] font-medium hidden sm:block">
          Active: {subscribers.filter((s) => s.status === 'Active').length} | Unsubscribed:{' '}
          {subscribers.filter((s) => s.status === 'Unsubscribed').length}
        </div>
      </div>

      {/* Subscribers Table */}
      <Paper className="rounded-2xl border border-[#e3e1eb] overflow-hidden luxury-card-shadow">
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Subscriber Email</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Source</TableCell>
                <TableCell>Subscription Date</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {isPending ? (
                <TableSkeleton rows={6} columns={5} />
              ) : filtered.map((sub) => (
                <TableRow key={sub.id} hover>
                  <TableCell>
                    <div className="font-bold text-xs sm:text-sm text-[#131b2e]">{sub.email}</div>
                  </TableCell>

                  <TableCell>
                    <Chip
                      label={sub.status}
                      size="small"
                      color={sub.status === 'Active' ? 'success' : 'default'}
                      className="text-[11px] font-bold"
                    />
                  </TableCell>

                  <TableCell>
                    <div className="text-xs text-[#565e74]">{sub.source}</div>
                  </TableCell>

                  <TableCell>
                    <div className="text-xs text-[#565e74]">
                      {new Date(sub.subscribedAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </div>
                  </TableCell>

                  <TableCell align="right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        size="small"
                        onClick={() => handleToggleStatus(sub)}
                        className="text-[11px] font-bold text-[#00288e]"
                      >
                        {sub.status === 'Active' ? 'Mark Unsubscribed' : 'Reactivate'}
                      </Button>
                      <IconButton
                        size="small"
                        onClick={() => handleDelete(sub.id)}
                        className="text-rose-500 hover:bg-rose-50"
                      >
                        <span className="material-symbols-outlined text-base">delete</span>
                      </IconButton>
                    </div>
                  </TableCell>
                </TableRow>
              ))}

              {!isPending && filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} align="center" className="py-8 text-xs text-slate-400">
                    No matching subscribers.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Add Modal */}
      <Dialog open={addModalOpen} onClose={() => setAddModalOpen(false)}>
        <DialogTitle className="text-base font-bold text-[#131b2e]">
          Enroll New Subscriber
        </DialogTitle>
        <form onSubmit={handleAddSubscriber}>
          <DialogContent className="space-y-4">
            <p className="text-xs text-[#565e74]">
              Manually add a verified client or partner email address to the newsletter distribution list.
            </p>
            <TextField
              id="new-subscriber-email"
              label="Email Address"
              type="email"
              fullWidth
              size="small"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              required
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setAddModalOpen(false)} className="text-xs">
              Cancel
            </Button>
            <Button type="submit" variant="contained" className="bg-[#00288e] text-white text-xs font-bold">
              Enroll Subscriber
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Toast */}
      <Snackbar
        open={Boolean(toastMessage)}
        autoHideDuration={3000}
        onClose={() => setToastMessage(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity="info" onClose={() => setToastMessage(null)}>
          {toastMessage}
        </Alert>
      </Snackbar>
    </div>
  );
};
