import React, { useRef, useState } from 'react';
import {
  KasmAlert,
  KasmBox,
  KasmButton,
  KasmCard,
  KasmChip,
  KasmGrid,
  KasmIcon,
  KasmIconButton,
  KasmInput,
  KasmModal,
  KasmNoDataPresent,
  KasmSectionCard,
  KasmSnackbar,
  KasmStack,
  KasmTypography,
} from '../../components/common/package';
import { MediaGridSkeleton } from '../../components/ui/Skeleton';
import { api } from '../../services/api';
import { useDeleteMedia, useMedia, useUploadMedia, useUploadMediaFile } from '../../services/query/useApiQueries';
import { friendlyPortalError } from '../../utils/portalErrors';

const clamp = { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' };

export const AdminMedia = () => {
  const mediaQuery = useMedia();
  const uploadMedia = useUploadMedia();
  const uploadMediaFile = useUploadMediaFile();
  const deleteMedia = useDeleteMedia();
  const images = mediaQuery.data || [];
  const [newTitle, setNewTitle] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [toast, setToast] = useState({ message: '', color: 'info' });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef(null);
  const category = 'Insight Hero';
  const isSupabaseReady = api.auth.isConfigured();
  const uploading = uploadMedia.isPending || uploadMediaFile.isPending;
  const loading = mediaQuery.isPending;

  const loadMedia = () => mediaQuery.refetch();

  const handleAddMediaUrl = async (event) => {
    event.preventDefault();
    if (!newUrl) return;
    try {
      await uploadMedia.mutateAsync({ title: newTitle || 'Corporate Asset', url: newUrl, category });
      setNewTitle('');
      setNewUrl('');
      setToast({ message: 'Media asset registered successfully', color: 'success' });
    } catch (err) {
      setToast({ message: err.message || 'Failed to add image', color: 'error' });
    }
  };

  const handleFileUpload = async (files) => {
    if (!files || files.length === 0) return;
    let count = 0;
    try {
      for (const file of Array.from(files)) {
        if (!file.type.startsWith('image/')) continue;
        await uploadMediaFile.mutateAsync({ file, title: newTitle || file.name.replace(/\.[^/.]+$/, ''), category });
        count += 1;
      }
      setToast({ message: `${count} image(s) uploaded and stored successfully.`, color: 'success' });
      setNewTitle('');
    } catch (err) {
      setToast({ message: err.message || 'Upload error', color: 'error' });
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMedia.mutateAsync(deleteTarget.id);
      setDeleteTarget(null);
      setToast({ message: 'Image asset removed.', color: 'info' });
    } catch (_err) {
      setToast({ message: 'Failed to delete asset', color: 'error' });
    }
  };

  const handleCopy = (url) => {
    navigator.clipboard.writeText(url);
    setToast({ message: 'Image URL copied to clipboard', color: 'info' });
  };

  return (
    <KasmStack spacing={2} sx={{ pb: 8 }}>
      <KasmBox sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', gap: 1 }}>
        <KasmStack spacing={1}>
          <KasmTypography component="h1" sx={{ fontSize: 24, fontWeight: 800 }}>Media Library & Image Storage</KasmTypography>
          <KasmTypography variant="caption" color="text.secondary">Store and manage high-resolution header images, statutory charts, and publication covers.</KasmTypography>
        </KasmStack>
        <KasmChip icon={<KasmIcon name="database" size={14} />} label={isSupabaseReady ? 'Supabase Storage Active' : 'Local Storage Mode'} size="small" color={isSupabaseReady ? 'success' : 'warning'} />
      </KasmBox>

      {mediaQuery.isError && <KasmAlert severity="error">{friendlyPortalError(mediaQuery.error)}</KasmAlert>}

      <KasmGrid container spacing={2}>
        <KasmGrid size={{ xs: 12, lg: 6 }}>
          <KasmSectionCard
            title={(
              <KasmStack direction="row" spacing={1} sx={{ alignItems: 'center', color: 'primary.main' }}>
                <KasmIcon name="upload" size={18} />
                <KasmTypography component="h2" sx={{ fontSize: 18, fontWeight: 800, color: 'text.primary' }}>Upload Local Image File</KasmTypography>
              </KasmStack>
            )}
            sx={{ height: '100%' }}
          >
            <KasmBox
              onDragOver={(event) => { event.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(event) => { event.preventDefault(); setDragOver(false); handleFileUpload(event.dataTransfer.files); }}
              onClick={() => fileInputRef.current?.click()}
              sx={{ border: '2px dashed', borderColor: dragOver ? 'primary.main' : 'divider', bgcolor: dragOver ? 'action.hover' : 'transparent', borderRadius: 0.5, p: 4, textAlign: 'center', cursor: 'pointer' }}
            >
              <input type="file" ref={fileInputRef} onChange={(event) => handleFileUpload(event.target.files)} accept="image/*" multiple hidden />
              <KasmBox sx={{ width: 48, height: 48, borderRadius: '50%', bgcolor: 'secondary.light', color: 'primary.main', display: 'grid', placeItems: 'center', mx: 'auto', mb: 1.5 }}>
                <KasmIcon name="image-plus" size={22} />
              </KasmBox>
              <KasmTypography sx={{ fontWeight: 800 }}>{uploading ? 'Processing Image Upload...' : 'Click to select or drag image here'}</KasmTypography>
              <KasmTypography variant="caption" color="text.secondary">Supports PNG, JPG, WEBP, SVG up to 10MB</KasmTypography>
            </KasmBox>
          </KasmSectionCard>
        </KasmGrid>
        <KasmGrid size={{ xs: 12, lg: 6 }}>
          <KasmSectionCard
            component="form"
            onSubmit={handleAddMediaUrl}
            title={(
              <KasmStack direction="row" spacing={1} sx={{ alignItems: 'center', color: 'primary.main' }}>
                <KasmIcon name="link" size={18} />
                <KasmTypography component="h2" sx={{ fontSize: 18, fontWeight: 800, color: 'text.primary' }}>Register Image via CDN or Web URL</KasmTypography>
              </KasmStack>
            )}
            subtitle="Link external photography from Unsplash, Google Storage, or corporate CDN."
            sx={{ height: '100%' }}
          >
            <KasmStack spacing={2}>
              <KasmInput id="media-title" name="title" label="Asset Title" fullWidth value={newTitle} onChange={(event) => setNewTitle(event.target.value)} placeholder="e.g. Budget 2026 Analysis Hero" />
              <KasmInput id="media-url" name="url" label="Image URL (HTTPS)" fullWidth required value={newUrl} onChange={(event) => setNewUrl(event.target.value)} placeholder="https://images.unsplash.com/photo-..." />
              <KasmButton type="submit" variant="contained" fullWidth loading={uploading} disabled={uploading}>Register Image Asset</KasmButton>
            </KasmStack>
          </KasmSectionCard>
        </KasmGrid>
      </KasmGrid>

      <KasmSectionCard
        title={`Stored Media Assets (${images.length})`}
        headerActions={(
          <KasmButton
            size="small"
            variant="text"
            onClick={loadMedia}
            loading={mediaQuery.isFetching && !mediaQuery.isPending}
            disabled={mediaQuery.isFetching}
            startIcon={<KasmIcon name="refresh-cw" size={16} />}
          >
            Refresh
          </KasmButton>
        )}
      >
        {loading ? <MediaGridSkeleton /> : images.length === 0 ? (
          <KasmNoDataPresent
            message="No media assets found. Upload or register an image URL above."
            variant="iconWithText"
            height="auto"
          />
        ) : (
          <KasmGrid container spacing={2}>
            {images.map((image) => (
              <KasmGrid key={image.id} size={{ xs: 12, sm: 6, md: 4 }}>
                <KasmCard variant="outlined" elevation={1} disableContentPadding sx={{ borderRadius: 0.5, height: '100%', overflow: 'hidden' }}>
                  <KasmBox sx={{ position: 'relative', aspectRatio: '16 / 10', overflow: 'hidden', bgcolor: 'action.hover' }}>
                    <KasmBox component="img" src={image.url} alt={image.title} sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                    <KasmTypography sx={{ position: 'absolute', top: 8, left: 8, bgcolor: 'rgba(19,27,46,0.8)', color: 'common.white', fontSize: 10, fontWeight: 800, px: 1, py: 0.25, borderRadius: 0.5 }}>{image.category || 'Asset'}</KasmTypography>
                  </KasmBox>
                  <KasmStack spacing={1} sx={{ p: 2 }}>
                    <KasmTypography variant="caption" sx={{ fontWeight: 800, ...clamp }}>{image.title}</KasmTypography>
                    <KasmTypography sx={{ fontSize: 10, fontFamily: 'monospace', color: 'text.disabled', ...clamp }}>{image.url}</KasmTypography>
                    <KasmStack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                      <KasmButton size="small" variant="outlined" fullWidth onClick={() => handleCopy(image.url)} startIcon={<KasmIcon name="copy" size={14} />}>Copy URL</KasmButton>
                      <KasmIconButton aria-label="Delete asset" onClick={() => setDeleteTarget(image)}><KasmIcon name="trash-2" size={16} /></KasmIconButton>
                    </KasmStack>
                  </KasmStack>
                </KasmCard>
              </KasmGrid>
            ))}
          </KasmGrid>
        )}
      </KasmSectionCard>

      <KasmModal
        open={Boolean(deleteTarget)}
        handleClose={() => setDeleteTarget(null)}
        title="Remove media asset?"
        maxWidth="xs"
        dialogContent={(
          <KasmGrid size={{ xs: 12 }}>
            <KasmStack spacing={1.5} sx={{ py: 1.5 }}>
              <KasmTypography variant="body2">
                Are you sure you want to remove <strong>{deleteTarget?.title || 'this media asset'}</strong>?
              </KasmTypography>
              <KasmTypography variant="caption" color="text.secondary">
                This removes the asset from the library and cannot be undone.
              </KasmTypography>
            </KasmStack>
          </KasmGrid>
        )}
        actions={(
          <KasmStack direction="row" spacing={1}>
            <KasmButton variant="outlined" onClick={() => setDeleteTarget(null)}>Cancel</KasmButton>
            <KasmButton variant="error" onClick={confirmDelete} loading={deleteMedia.isPending} disabled={deleteMedia.isPending}>
              Remove asset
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
