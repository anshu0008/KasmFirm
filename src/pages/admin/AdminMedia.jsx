import React, { useEffect, useRef, useState } from 'react';
import { TextField, Button, Snackbar, Alert, CircularProgress, Chip, IconButton } from '@mui/material';
import { MediaGridSkeleton } from '../../components/ui/Skeleton';
import { api } from '../../services/api';
import { useDeleteMedia, useMedia, useUploadMedia, useUploadMediaFile } from '../../services/query/useApiQueries';

export const AdminMedia = () => {
  const mediaQuery = useMedia();
  const uploadMedia = useUploadMedia();
  const uploadMediaFile = useUploadMediaFile();
  const deleteMedia = useDeleteMedia();
  const images = mediaQuery.data || [];
  const [refreshing, setRefreshing] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [toast, setToast] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef(null);
  const category = 'Insight Hero';

  const isSupabaseReady = api.auth.isConfigured();
  const uploading = uploadMedia.isPending || uploadMediaFile.isPending;
  const loading = mediaQuery.isPending || refreshing;

  useEffect(() => {
    if (mediaQuery.isError) {
      console.warn('Failed to load media:', mediaQuery.error);
    }
  }, [mediaQuery.isError, mediaQuery.error]);

  const loadMedia = async () => {
    setRefreshing(true);
    try {
      await mediaQuery.refetch();
    } finally {
      setRefreshing(false);
    }
  };

  const handleAddMediaUrl = async (e) => {
    e.preventDefault();
    if (!newUrl) return;
    try {
      await uploadMedia.mutateAsync({
        title: newTitle || 'Corporate Asset',
        url: newUrl,
        category,
      });
      setNewTitle('');
      setNewUrl('');
      setToast('Media asset registered successfully');
    } catch (err) {
      setToast(err.message || 'Failed to add image');
    }
  };

  const handleFileUpload = async (files) => {
    if (!files || files.length === 0) return;
    let count = 0;
    try {
      for (const file of Array.from(files)) {
        if (!file.type.startsWith('image/')) continue;
        await uploadMediaFile.mutateAsync({
          file,
          title: newTitle || file.name.replace(/\.[^/.]+$/, ''),
          category,
        });
        count++;
      }
      setToast(`${count} image(s) uploaded and stored successfully.`);
      setNewTitle('');
    } catch (err) {
      setToast(err.message || 'Upload error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to remove this media asset?')) return;
    try {
      await deleteMedia.mutateAsync(id);
      setToast('Image asset removed.');
    } catch (_err) {
      setToast('Failed to delete asset');
    }
  };

  const handleCopy = (url) => {
    navigator.clipboard.writeText(url);
    setToast('Image URL copied to clipboard');
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-extrabold text-[#131b2e] tracking-tight">
            Media Library & Image Storage
          </h1>
          <p className="text-xs text-[#565e74] mt-0.5">
            Store and manage high-resolution header images, statutory charts, and publication covers.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Chip
            icon={<span className="material-symbols-outlined text-xs">storage</span>}
            label={isSupabaseReady ? 'Supabase Storage Active' : 'Local Storage Mode'}
            size="small"
            className={`text-[11px] font-bold ${
              isSupabaseReady ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-900'
            }`}
          />
        </div>
      </div>

      {/* Upload Zone & Register Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Drag & Drop File Upload */}
        <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-[#e3e1eb] luxury-card-shadow space-y-4">
          <h3 className="font-bold text-sm text-[#131b2e] flex items-center gap-2">
            <span className="material-symbols-outlined text-[#00288e]">upload_file</span>
            Upload Local Image File
          </h3>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              handleFileUpload(e.dataTransfer.files);
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
              dragOver
                ? 'border-[#00288e] bg-[#f4f2fc]'
                : 'border-slate-300 hover:border-[#00288e] hover:bg-[#fbf8ff]'
            }`}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={(e) => handleFileUpload(e.target.files)}
              accept="image/*"
              multiple
              className="hidden"
            />
            <div className="w-12 h-12 rounded-full bg-[#dae2fd] text-[#00288e] flex items-center justify-center mx-auto mb-3">
              <span className="material-symbols-outlined text-2xl">add_photo_alternate</span>
            </div>
            <div className="font-bold text-sm text-[#131b2e]">
              {uploading ? 'Processing Image Upload...' : 'Click to select or drag image here'}
            </div>
            <p className="text-xs text-[#565e74] mt-1">
              Supports PNG, JPG, WEBP, SVG up to 10MB
            </p>
          </div>
        </div>

        {/* URL Registration */}
        <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-[#e3e1eb] luxury-card-shadow space-y-4 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-sm text-[#131b2e] flex items-center gap-2">
              <span className="material-symbols-outlined text-[#00288e]">link</span>
              Register Image via CDN or Web URL
            </h3>
            <p className="text-xs text-[#565e74] mt-1">
              Link external photography from Unsplash, Google Storage, or corporate CDN.
            </p>
          </div>

          <form onSubmit={handleAddMediaUrl} className="space-y-3">
            <TextField
              id="media-title"
              label="Asset Title"
              size="small"
              fullWidth
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g. Budget 2026 Analysis Hero"
            />
            <TextField
              id="media-url"
              label="Image URL (HTTPS) *"
              size="small"
              fullWidth
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              placeholder="https://images.unsplash.com/photo-..."
              required
            />
            <Button
              type="submit"
              variant="contained"
              fullWidth
              disabled={uploading}
              className="bg-[#00288e] text-white text-xs font-bold py-2.5 rounded-xl shadow-sm"
            >
              {uploading ? <CircularProgress size={16} color="inherit" /> : 'Register Image Asset'}
            </Button>
          </form>
        </div>
      </div>

      {/* Grid of Assets */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-base text-[#131b2e]">
            Stored Media Assets ({images.length})
          </h3>
          <Button
            size="small"
            onClick={loadMedia}
            startIcon={<span className="material-symbols-outlined text-sm">refresh</span>}
            className="text-xs text-[#00288e]"
          >
            Refresh
          </Button>
        </div>

        {loading ? (
          <MediaGridSkeleton />
        ) : images.length === 0 ? (
          <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 text-slate-500 text-xs">
            No media assets found. Upload or register an image URL above.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {images.map((img) => (
              <div
                key={img.id}
                className="bg-white rounded-2xl border border-[#e3e1eb] overflow-hidden luxury-card-shadow flex flex-col justify-between group"
              >
                <div>
                  <div className="aspect-[16/10] bg-slate-100 overflow-hidden relative">
                    <img src={img.url} alt={img.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    <div className="absolute top-2 left-2">
                      <span className="bg-[#131b2e]/80 backdrop-blur-sm text-white text-[10px] font-bold px-2 py-0.5 rounded">
                        {img.category || 'Asset'}
                      </span>
                    </div>
                  </div>
                  <div className="p-4 space-y-1">
                    <h4 className="font-bold text-xs text-[#131b2e] line-clamp-1">{img.title}</h4>
                    <p className="text-[10px] font-mono text-slate-400 truncate">{img.url}</p>
                  </div>
                </div>

                <div className="p-4 pt-0 flex gap-2">
                  <Button
                    size="small"
                    variant="outlined"
                    fullWidth
                    onClick={() => handleCopy(img.url)}
                    className="border-slate-300 text-slate-700 text-xs font-bold py-1 rounded-lg hover:bg-slate-50"
                    startIcon={<span className="material-symbols-outlined text-sm">content_copy</span>}
                  >
                    Copy URL
                  </Button>
                  <IconButton
                    size="small"
                    onClick={() => handleDelete(img.id)}
                    className="text-rose-500 hover:bg-rose-50 border border-slate-200 rounded-lg px-2"
                    title="Delete asset"
                  >
                    <span className="material-symbols-outlined text-sm">delete</span>
                  </IconButton>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Snackbar Notifications */}
      <Snackbar
        open={Boolean(toast)}
        autoHideDuration={4000}
        onClose={() => setToast(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert onClose={() => setToast(null)} severity="info" className="text-xs font-semibold shadow-lg">
          {toast}
        </Alert>
      </Snackbar>
    </div>
  );
};
