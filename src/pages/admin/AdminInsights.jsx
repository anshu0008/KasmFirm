import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
import { useAuth } from '../../context/AuthContext';
import { useDeleteInsight, useInsights, useUpdateInsight } from '../../services/query/useInsights';
import { TableSkeleton } from '../../components/ui/Skeleton';
import { ListPagination } from '../../components/common/ListPagination';
import { usePagedList } from '../../hooks/usePagedList';
import { friendlyPortalError } from '../../utils/portalErrors';

const categories = ['All', 'GST', 'Tax', 'Audit', 'Corporate Law', 'Strategy', 'Startup Advisory'];
const statuses = ['All', 'Published', 'Draft', 'Scheduled'];

const statusColor = (status) => (status === 'Published' ? 'success' : status === 'Scheduled' ? 'warning' : 'secondary');

export const AdminInsights = () => {
  const { hasPermission } = useAuth();
  const navigate = useNavigate();
  const { data: insights = [], isPending, isError, error } = useInsights();
  const deleteInsight = useDeleteInsight();
  const updateInsight = useUpdateInsight();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toast, setToast] = useState({ message: '', color: 'success' });
  const canPublish = hasPermission('publish_insights');

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteInsight.mutateAsync(deleteTarget.id);
      setDeleteTarget(null);
      setToast({ message: 'Article deleted.', color: 'success' });
    } catch (err) {
      setToast({ message: friendlyPortalError(err), color: 'error' });
    }
  };

  const handleTogglePublish = async (insight) => {
    const newStatus = insight.status === 'Published' ? 'Draft' : 'Published';
    try {
      await updateInsight.mutateAsync({
        id: insight.id,
        updates: {
          status: newStatus,
          publishAt: newStatus === 'Published' ? new Date().toISOString() : insight.publishAt,
        },
      });
      setToast({
        message: newStatus === 'Published' ? `"${insight.title}" published.` : `"${insight.title}" unpublished.`,
        color: 'success',
      });
    } catch (err) {
      setToast({ message: friendlyPortalError(err), color: 'error' });
    }
  };

  const filtered = insights.filter((item) => {
    const matchesSearch = item.title.toLowerCase().includes(search.toLowerCase()) || item.author.name.toLowerCase().includes(search.toLowerCase());
    const matchesCat = categoryFilter === 'All' || item.category === categoryFilter;
    const matchesStatus = statusFilter === 'All' || item.status === statusFilter;
    return matchesSearch && matchesCat && matchesStatus;
  });
  const paged = usePagedList(filtered, { resetKey: `${search}|${categoryFilter}|${statusFilter}` });

  return (
    <KasmStack spacing={2} sx={{ pb: 6 }}>
      <KasmBox sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', gap: 2 }}>
        <KasmStack spacing={1}>
          <KasmTypography component="h1" sx={{ fontSize: 24, fontWeight: 800 }}>Financial Insights & Editorial Management</KasmTypography>
          <KasmTypography variant="caption" color="text.secondary">Create, edit, schedule, and publish statutory research papers and daily takes.</KasmTypography>
        </KasmStack>
        <KasmButton variant="contained" onClick={() => navigate('/admin/insights/new')} startIcon={<KasmIcon name="circle-plus" size={16} />}>Create New Insight</KasmButton>
      </KasmBox>

      {isError && <KasmAlert severity="error">{friendlyPortalError(error)}</KasmAlert>}

      <KasmSectionCard title="Articles" subtitle="Search, filter, and manage published research.">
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
              <KasmInput id="admin-insights-search" name="insights-search" fullWidth placeholder="Search titles or authors..." value={search} onChange={(event) => setSearch(event.target.value)} startAdornment={<KasmIcon name="search" size={16} />} />
            </KasmBox>
            <KasmStack direction="row" spacing={1} sx={{ flexWrap: 'wrap', justifyContent: 'flex-end', alignItems: 'center' }}>
              <KasmBox sx={{ width: { xs: '100%', md: 220 } }}>
                <KasmDropdownInput
                  id="admin-insights-category-filter"
                  name="category"
                  label="Category"
                  inlineLabel
                  size="small"
                  placeholder="All categories"
                  value={categoryFilter}
                  onChange={(event) => setCategoryFilter(event.target.value)}
                  options={categories.map((value) => ({
                    label: value === 'Tax' ? 'Income Tax' : value === 'All' ? 'All Categories' : value,
                    value,
                  }))}
                />
              </KasmBox>
              <KasmBox sx={{ width: { xs: '100%', md: 220 } }}>
                <KasmDropdownInput
                  id="admin-insights-status-filter"
                  name="status"
                  label="Filter"
                  inlineLabel
                  size="small"
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                  options={statuses.map((value) => ({
                    label: value === 'All' ? `All (${insights.length})` : `${value} (${insights.filter((i) => i.status === value).length})`,
                    value,
                  }))}
                />
              </KasmBox>
            </KasmStack>
          </KasmBox>

          {isPending ? <TableSkeleton rows={6} columns={6} /> : (
            <KasmTable minWidth={860} ariaLabel="Articles">
              <KasmTableHead>
                <KasmTableRow>
                  <KasmTableCell header>Article Title</KasmTableCell>
                  <KasmTableCell header>Category</KasmTableCell>
                  <KasmTableCell header>Author</KasmTableCell>
                  <KasmTableCell header>Status</KasmTableCell>
                  <KasmTableCell header>Publish Date</KasmTableCell>
                  <KasmTableCell header align="right">Actions</KasmTableCell>
                </KasmTableRow>
              </KasmTableHead>
              <KasmTableBody>
                {paged.pageItems.map((item) => (
                  <KasmTableRow key={item.id}>
                    <KasmTableCell>
                      <KasmStack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                        <KasmBox component="img" src={item.featuredImage} alt="" sx={{ width: 48, height: 36, borderRadius: 0.5, objectFit: 'cover', flexShrink: 0 }} />
                        <KasmBox sx={{ minWidth: 0 }}>
                          <KasmTypography variant="body2" sx={{ fontWeight: 800 }}>{item.title}</KasmTypography>
                          {(item.isDailyTake || item.featured) && (
                            <KasmStack direction="row" spacing={0.5} sx={{ mt: 0.5, flexWrap: 'wrap' }}>
                              {item.isDailyTake && <KasmChip label="Daily Take" size="small" color="warning" />}
                              {item.featured && <KasmChip label="Featured" size="small" color="success" />}
                            </KasmStack>
                          )}
                        </KasmBox>
                      </KasmStack>
                    </KasmTableCell>
                    <KasmTableCell>
                      <KasmChip label={item.category === 'Tax' ? 'Income Tax' : item.category} size="small" color="primary" />
                    </KasmTableCell>
                    <KasmTableCell>
                      <KasmTypography variant="caption" sx={{ fontWeight: 700 }}>{item.author.name}</KasmTypography>
                      <KasmTypography sx={{ fontSize: 10, color: 'text.disabled' }}>{item.author.role}</KasmTypography>
                    </KasmTableCell>
                    <KasmTableCell><KasmChip label={item.status} size="small" color={statusColor(item.status)} /></KasmTableCell>
                    <KasmTableCell>
                      <KasmTypography variant="caption" color="text.secondary">{new Date(item.publishAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</KasmTypography>
                    </KasmTableCell>
                    <KasmTableCell align="right">
                      <KasmTableRowActions
                        id={`insight-actions-${item.id}`}
                        items={[
                          ...(canPublish
                            ? [{
                                id: 'publish',
                                label: item.status === 'Published' ? 'Unpublish' : 'Publish',
                                onClick: () => handleTogglePublish(item),
                              }]
                            : []),
                          {
                            id: 'view',
                            label: 'View live',
                            onClick: () => window.open(`/insights/${item.slug}`, '_blank', 'noopener,noreferrer'),
                          },
                          {
                            id: 'edit',
                            label: 'Edit',
                            onClick: () => navigate(`/admin/insights/edit/${item.id}`),
                          },
                          ...(canPublish
                            ? [{
                                id: 'delete',
                                label: 'Delete',
                                color: 'error.main',
                                divider: true,
                                onClick: () => setDeleteTarget(item),
                              }]
                            : []),
                        ]}
                      />
                    </KasmTableCell>
                  </KasmTableRow>
                ))}
                {filtered.length === 0 && (
                  <KasmTableRow>
                    <KasmTableCell colSpan={6} align="center" ellipsis={false}>
                      <KasmNoDataPresent
                        message="No matching articles found."
                        variant="iconWithText"
                        height="auto"
                      />
                    </KasmTableCell>
                  </KasmTableRow>
                )}
              </KasmTableBody>
            </KasmTable>
          )}
          {!isPending && <ListPagination paged={paged} ariaLabel="Articles pagination" />}
        </KasmStack>
      </KasmSectionCard>

      <KasmModal
        open={Boolean(deleteTarget)}
        handleClose={() => setDeleteTarget(null)}
        title="Delete article?"
        maxWidth="xs"
        dialogContent={(
          <KasmGrid size={{ xs: 12 }}>
            <KasmStack spacing={1.5} sx={{ py: 1.5 }}>
              <KasmTypography variant="body2">
                Are you sure you want to permanently delete <strong>{deleteTarget?.title || 'this article'}</strong>?
              </KasmTypography>
              <KasmTypography variant="caption" color="text.secondary">
                This removes the article from the public Insights Hub and cannot be undone.
              </KasmTypography>
            </KasmStack>
          </KasmGrid>
        )}
        actions={(
          <KasmStack direction="row" spacing={1}>
            <KasmButton variant="outlined" onClick={() => setDeleteTarget(null)}>Cancel</KasmButton>
            <KasmButton variant="error" onClick={handleDelete} loading={deleteInsight.isPending} disabled={deleteInsight.isPending}>Delete Article</KasmButton>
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
