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
  TextField,
  MenuItem,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import { useAuth } from '../../context/AuthContext';
import { useDeleteInsight, useInsights, useUpdateInsight } from '../../services/query/useInsights';
import { TableSkeleton } from '../../components/ui/Skeleton';

export const AdminInsights = () => {
  const { hasPermission } = useAuth();
  const navigate = useNavigate();
  const { data: insights = [], isPending } = useInsights();
  const deleteInsight = useDeleteInsight();
  const updateInsight = useUpdateInsight();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [deleteTargetId, setDeleteTargetId] = useState(null);

  const canPublish = hasPermission('publish_insights');

  const handleDelete = async () => {
    if (!deleteTargetId) return;
    await deleteInsight.mutateAsync(deleteTargetId);
    setDeleteTargetId(null);
  };

  const handleTogglePublish = async (insight) => {
    const newStatus = insight.status === 'Published' ? 'Draft' : 'Published';
    await updateInsight.mutateAsync({
      id: insight.id,
      updates: {
        status: newStatus,
        publishAt: newStatus === 'Published' ? new Date().toISOString() : insight.publishAt,
      },
    });
  };

  const filtered = insights.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.author.name.toLowerCase().includes(search.toLowerCase());
    const matchesCat = categoryFilter === 'All' || item.category === categoryFilter;
    const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
    return matchesSearch && matchesCat && matchesStatus;
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#131b2e] tracking-tight">
            Financial Insights & Editorial Management
          </h1>
          <p className="text-xs text-[#565e74] mt-0.5">
            Create, edit, schedule, and publish statutory research papers and daily takes.
          </p>
        </div>
        <Button
          variant="contained"
          onClick={() => navigate('/admin/insights/new')}
          className="bg-[#00288e] text-white font-bold text-xs px-4 py-2.5 rounded-lg shadow"
          startIcon={<span className="material-symbols-outlined text-sm">add_circle</span>}
        >
          Create New Insight
        </Button>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-2xl border border-[#e3e1eb] luxury-card-shadow flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="w-full md:w-72">
          <TextField
            id="admin-insights-search"
            fullWidth
            size="small"
            placeholder="Search titles or authors..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            slotProps={{
              input: {
                startAdornment: <span className="material-symbols-outlined text-slate-400 mr-2 text-base">search</span>,
              },
            }}
          />
        </div>

        <div className="flex flex-wrap gap-3 w-full md:w-auto">
          <TextField
            id="admin-insights-category-filter"
            select
            size="small"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-36"
            label="Category"
          >
            <MenuItem value="All">All Categories</MenuItem>
            <MenuItem value="GST">GST</MenuItem>
            <MenuItem value="Tax">Income Tax</MenuItem>
            <MenuItem value="Audit">Audit</MenuItem>
            <MenuItem value="Corporate Law">Corporate Law</MenuItem>
            <MenuItem value="Strategy">Strategy</MenuItem>
            <MenuItem value="Startup Advisory">Startup Advisory</MenuItem>
          </TextField>

          <TextField
            id="admin-insights-status-filter"
            select
            size="small"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-36"
            label="Status"
          >
            <MenuItem value="All">All Statuses</MenuItem>
            <MenuItem value="Published">Published</MenuItem>
            <MenuItem value="Draft">Draft</MenuItem>
            <MenuItem value="Scheduled">Scheduled</MenuItem>
          </TextField>
        </div>
      </div>

      {/* Articles Table */}
      <Paper className="rounded-2xl border border-[#e3e1eb] overflow-hidden luxury-card-shadow">
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Article Title & Category</TableCell>
                <TableCell>Author</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Publish Date</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {isPending ? (
                <TableSkeleton rows={6} columns={5} />
              ) : filtered.map((item) => (
                <TableRow key={item.id} hover>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <img
                        src={item.featuredImage}
                        alt=""
                        className="w-12 h-9 rounded object-cover border border-slate-200 flex-shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="font-bold text-xs sm:text-sm text-[#131b2e] truncate max-w-md">
                          {item.title}
                        </div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[10px] font-bold text-[#00288e] bg-[#dae2fd] px-1.5 py-0.2 rounded">
                            {item.category}
                          </span>
                          {item.isDailyTake && (
                            <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-1.5 py-0.2 rounded">
                              Daily Take
                            </span>
                          )}
                          {item.featured && (
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded">
                              Featured
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </TableCell>

                  <TableCell>
                    <div className="text-xs font-semibold text-[#131b2e]">{item.author.name}</div>
                    <div className="text-[10px] text-[#757785]">{item.author.role}</div>
                  </TableCell>

                  <TableCell>
                    <Chip
                      label={item.status}
                      size="small"
                      color={
                        item.status === 'Published'
                          ? 'success'
                          : item.status === 'Scheduled'
                          ? 'warning'
                          : 'default'
                      }
                      className="text-[11px] font-bold"
                    />
                  </TableCell>

                  <TableCell>
                    <div className="text-xs text-[#565e74]">
                      {new Date(item.publishAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </div>
                  </TableCell>

                  <TableCell align="right">
                    <div className="flex items-center justify-end gap-1">
                      {canPublish && (
                        <Button
                          size="small"
                          onClick={() => handleTogglePublish(item)}
                          className={`text-[11px] font-bold px-2 py-1 ${
                            item.status === 'Published'
                              ? 'text-amber-700 hover:bg-amber-50'
                              : 'text-emerald-700 hover:bg-emerald-50'
                          }`}
                        >
                          {item.status === 'Published' ? 'Unpublish' : 'Publish'}
                        </Button>
                      )}

                      <Link
                        to={`/insights/${item.slug}`}
                        target="_blank"
                        className="p-1 text-slate-500 hover:text-[#00288e] rounded"
                        title="View Live"
                      >
                        <span className="material-symbols-outlined text-base">visibility</span>
                      </Link>

                      <Link
                        to={`/admin/insights/edit/${item.id}`}
                        className="p-1 text-slate-500 hover:text-[#00288e] rounded"
                        title="Edit Article"
                      >
                        <span className="material-symbols-outlined text-base">edit</span>
                      </Link>

                      {canPublish && (
                        <IconButton
                          size="small"
                          onClick={() => setDeleteTargetId(item.id)}
                          className="text-rose-500 hover:bg-rose-50"
                          title="Delete"
                        >
                          <span className="material-symbols-outlined text-base">delete</span>
                        </IconButton>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}

              {!isPending && filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} align="center" className="py-8 text-xs text-slate-400">
                    No matching articles found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Delete Confirmation Dialog */}
      <Dialog open={Boolean(deleteTargetId)} onClose={() => setDeleteTargetId(null)}>
        <DialogTitle className="text-base font-bold text-[#131b2e]">
          Confirm Deletion
        </DialogTitle>
        <DialogContent className="text-xs text-[#444653]">
          Are you sure you want to permanently delete this insight? This action cannot be undone.
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTargetId(null)} className="text-xs">
            Cancel
          </Button>
          <Button onClick={handleDelete} color="error" variant="contained" className="text-xs font-bold">
            Delete Article
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};
