import React, { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  MenuItem,
  Select,
  TextField,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
} from '@mui/material';
import { useConsultations, useUpdateConsultationStatus } from '../../services/query/useApiQueries';
import { TableSkeleton } from '../../components/ui/Skeleton';

export const AdminConsultations = () => {
  const { data: inquiries = [], isPending } = useConsultations();
  const updateConsultationStatus = useUpdateConsultationStatus();
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [selectedInquiry, setSelectedInquiry] = useState(null);

  const handleStatusChange = async (id, newStatus) => {
    await updateConsultationStatus.mutateAsync({ id, status: newStatus });
  };

  const filtered = inquiries.filter((inq) => {
    const matchesSearch =
      inq.fullName.toLowerCase().includes(search.toLowerCase()) ||
      inq.email.toLowerCase().includes(search.toLowerCase()) ||
      inq.serviceInterestedIn.toLowerCase().includes(search.toLowerCase()) ||
      (inq.company && inq.company.toLowerCase().includes(search.toLowerCase()));
    const matchesStatus = statusFilter === 'All' || inq.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#131b2e] tracking-tight">
            Client Inquiries & Booking Pipeline
          </h1>
          <p className="text-xs text-[#565e74] mt-0.5">
            Track and manage advisory consultation requests submitted via public portal forms and EmailJS.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-2xl border border-[#e3e1eb] luxury-card-shadow flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="w-full sm:w-80">
          <TextField
            id="consultations-search"
            fullWidth
            size="small"
            placeholder="Search client, company, or service..."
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

        <TextField
          id="consultations-status-filter"
          select
          size="small"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-48"
          label="Pipeline Status"
        >
          <MenuItem value="All">All Inquiries ({inquiries.length})</MenuItem>
          <MenuItem value="New">New ({inquiries.filter((i) => i.status === 'New').length})</MenuItem>
          <MenuItem value="In Progress">In Progress</MenuItem>
          <MenuItem value="Contacted">Contacted</MenuItem>
          <MenuItem value="Completed">Completed</MenuItem>
        </TextField>
      </div>

      {/* Inquiries Table */}
      <Paper className="rounded-2xl border border-[#e3e1eb] overflow-hidden luxury-card-shadow">
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Client & Organization</TableCell>
                <TableCell>Practice Interested</TableCell>
                <TableCell>Contact Details</TableCell>
                <TableCell>Pipeline Status</TableCell>
                <TableCell>Received At</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {isPending ? (
                <TableSkeleton rows={6} columns={6} />
              ) : filtered.map((inq) => (
                <TableRow key={inq.id} hover>
                  <TableCell>
                    <div className="font-bold text-xs sm:text-sm text-[#131b2e]">{inq.fullName}</div>
                    {inq.company && (
                      <div className="text-xs text-[#565e74] flex items-center gap-1 mt-0.5">
                        <span className="material-symbols-outlined text-xs">business</span>
                        {inq.company}
                      </div>
                    )}
                  </TableCell>

                  <TableCell>
                    <div className="text-xs font-semibold text-[#00288e] bg-[#dae2fd] px-2 py-0.5 rounded inline-block">
                      {inq.serviceInterestedIn}
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className="text-xs text-[#131b2e]">{inq.email}</div>
                    {inq.phone && <div className="text-[11px] text-[#565e74]">{inq.phone}</div>}
                  </TableCell>

                  <TableCell>
                    <Select
                      size="small"
                      value={inq.status}
                      onChange={(e) => handleStatusChange(inq.id, e.target.value)}
                      className="text-xs bg-white h-8"
                      sx={{ fontSize: '11px' }}
                    >
                      <MenuItem value="New">🔴 New</MenuItem>
                      <MenuItem value="In Progress">🟡 In Progress</MenuItem>
                      <MenuItem value="Contacted">🔵 Contacted</MenuItem>
                      <MenuItem value="Completed">🟢 Completed</MenuItem>
                    </Select>
                  </TableCell>

                  <TableCell>
                    <div className="text-xs text-[#565e74]">
                      {new Date(inq.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                  </TableCell>

                  <TableCell align="right">
                    <div className="flex items-center justify-end gap-1">
                      <IconButton
                        size="small"
                        onClick={() => setSelectedInquiry(inq)}
                        className="text-[#00288e] hover:bg-[#dae2fd]"
                        title="View Full Inquiry Details"
                      >
                        <span className="material-symbols-outlined text-base">visibility</span>
                      </IconButton>
                      <a
                        href={`mailto:${inq.email}?subject=Regarding Your Consultation Request with KASM & Co.`}
                        className="p-1 text-slate-500 hover:text-[#00288e] rounded"
                        title="Send Direct Email"
                      >
                        <span className="material-symbols-outlined text-base">mail</span>
                      </a>
                    </div>
                  </TableCell>
                </TableRow>
              ))}

              {!isPending && filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} align="center" className="py-8 text-xs text-slate-400">
                    No consultation inquiries found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Detail Dialog */}
      <Dialog
        open={Boolean(selectedInquiry)}
        onClose={() => setSelectedInquiry(null)}
        maxWidth="sm"
        fullWidth
      >
        {selectedInquiry && (
          <>
            <DialogTitle className="text-base font-bold text-[#131b2e] flex items-center justify-between">
              <span>Consultation Request Details</span>
              <span className="text-xs font-normal text-[#565e74]">
                ID: {selectedInquiry.id}
              </span>
            </DialogTitle>
            <DialogContent className="space-y-4 text-xs">
              <div className="p-4 bg-[#fbf8ff] rounded-xl border border-slate-100 space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase">Client Name</span>
                    <span className="font-bold text-sm text-[#131b2e]">{selectedInquiry.fullName}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase">Company / Entity</span>
                    <span className="font-bold text-sm text-[#131b2e]">
                      {selectedInquiry.company || 'Individual / Proprietor'}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase">Email</span>
                    <span className="text-[#00288e] font-semibold">{selectedInquiry.email}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] uppercase">Phone</span>
                    <span className="text-[#131b2e] font-semibold">{selectedInquiry.phone || 'N/A'}</span>
                  </div>
                </div>
              </div>

              <div>
                <span className="text-slate-400 block text-[10px] uppercase mb-1">Practice Area</span>
                <span className="bg-[#dae2fd] text-[#00288e] font-bold px-2.5 py-1 rounded">
                  {selectedInquiry.serviceInterestedIn}
                </span>
              </div>

              <div>
                <span className="text-slate-400 block text-[10px] uppercase mb-1">Client Message & Requirements</span>
                <div className="p-3 bg-white border border-slate-200 rounded-xl text-slate-800 leading-relaxed whitespace-pre-line">
                  {selectedInquiry.message}
                </div>
              </div>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setSelectedInquiry(null)} className="text-xs">
                Close
              </Button>
              <a
                href={`mailto:${selectedInquiry.email}?subject=KASM & Co. Consultation Response`}
                className="bg-[#00288e] text-white text-xs font-bold px-4 py-1.5 rounded-lg"
              >
                Reply to Client
              </a>
            </DialogActions>
          </>
        )}
      </Dialog>
    </div>
  );
};
