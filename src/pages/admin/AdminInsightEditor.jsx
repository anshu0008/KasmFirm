import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  TextField,
  Button,
  MenuItem,
  IconButton,
  Alert,
  CircularProgress,
  Switch,
  FormControlLabel,
} from '@mui/material';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export const AdminInsightEditor = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, hasPermission } = useAuth();
  const canPublish = hasPermission('publish_insights');
  const isEditMode = Boolean(id && id !== 'new');

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [category, setCategory] = useState('GST');
  const [summary, setSummary] = useState('');
  const [featuredImage, setFeaturedImage] = useState(
    'https://lh3.googleusercontent.com/aida-public/AB6AXuCBPyI80Vbn2G4VJZJ6Sw0x81qyPJ38otjhh3Ls0Gpwj7Bf27RXSs4vW_0OloTqVlWfMOYGZ3iJFiUTjlCQ46KF-fg6OTMb8s47rYx7QT3XLbhptDmn925gjHFIa_z_A933i9ld_sBgEgVGqPuK8ZhS7x8H_iTKp3w-2olvNW-qoaLC2emgw74lCJnbx6vmxCPkYyELWycwgIYKcq2rseid6MFy2gbfPE7hQQ65qsRmOZCTfm2J7IR9mQ'
  );
  const [newsSource, setNewsSource] = useState('CBIC Notification / Supreme Court Ruling');
  const [newsDate, setNewsDate] = useState('Current Financial Quarter');
  const [firmTake, setFirmTake] = useState('');
  const [keyImplications, setKeyImplications] = useState([
    'Automate monthly GSTR-2B Input Tax Credit reconciliation prior to return filing.',
    'Update master vendor procurement contracts with tax indemnification clauses.',
  ]);
  const [newImplicationInput, setNewImplicationInput] = useState('');
  const [content, setContent] = useState('');
  const [tagsInput, setTagsInput] = useState('GST, Input Tax Credit, Tax Advisory');
  const [status, setStatus] = useState(canPublish ? 'Published' : 'Draft');
  const [publishAtDate, setPublishAtDate] = useState(new Date().toISOString().split('T')[0]);
  const [readTime, setReadTime] = useState(5);
  const [featured, setFeatured] = useState(false);
  const [isDailyTake, setIsDailyTake] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [imageUploading, setImageUploading] = useState(false);
  const imageInputRef = React.useRef(null);

  const categories = [
    'GST',
    'Tax',
    'Audit',
    'Corporate Law',
    'Strategy',
    'Startup Advisory',
    'Regulatory Updates',
    'Finance',
    'Markets',
    'Economy',
  ];

  const presetImages = [
    {
      label: 'Corporate Boardroom',
      url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD-lZTBtv5L_uS443Ovc71urJK0-tUv_jCjXSgq8RS8X9OYMdPZgTosmgX81wgXCt2qbuLtCC36edhVfdUrRLpw1q-BJdevDG2tdnG1EFVsEPLANWeDXIC_dqN-8ZMXiWhxeJR6Aqso0mrGbSKPxmDRzhUCVTnk4cZoJz12icqSoKOgoGITK2FGjtiiXlfqV6AyV-0mkDz2m8cK45OIW8jIW2j_I833bsf-MHQfcmKec-HEuyML7tX6Ig',
    },
    {
      label: 'Financial Audit Meeting',
      url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCBPyI80Vbn2G4VJZJ6Sw0x81qyPJ38otjhh3Ls0Gpwj7Bf27RXSs4vW_0OloTqVlWfMOYGZ3iJFiUTjlCQ46KF-fg6OTMb8s47rYx7QT3XLbhptDmn925gjHFIa_z_A933i9ld_sBgEgVGqPuK8ZhS7x8H_iTKp3w-2olvNW-qoaLC2emgw74lCJnbx6vmxCPkYyELWycwgIYKcq2rseid6MFy2gbfPE7hQQ65qsRmOZCTfm2J7IR9mQ',
    },
    {
      label: 'Direct Tax Documents',
      url: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=1000&auto=format&fit=crop&q=80',
    },
    {
      label: 'Analytics & Tech',
      url: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=1000&auto=format&fit=crop&q=80',
    },
  ];

  useEffect(() => {
    if (isEditMode && id) {
      const fetchItem = async () => {
        const item = await api.insights.getBySlug(id);
        if (item) {
          setTitle(item.title);
          setSlug(item.slug);
          setCategory(item.category);
          setSummary(item.summary);
          setFeaturedImage(item.featuredImage);
          setNewsSource(item.newsSource || '');
          setNewsDate(item.newsDate || '');
          setFirmTake(item.firmTake);
          setKeyImplications(item.keyImplications || []);
          setContent(item.content);
          setTagsInput(item.tags.join(', '));
          setStatus(item.status);
          setPublishAtDate(item.publishAt ? item.publishAt.split('T')[0] : new Date().toISOString().split('T')[0]);
          setReadTime(item.readTimeMinutes);
          setFeatured(!!item.featured);
          setIsDailyTake(!!item.isDailyTake);
        }
      };
      fetchItem();
    }
  }, [id, isEditMode]);

  const handleTitleChange = (e) => {
    const val = e.target.value;
    setTitle(val);
    if (!isEditMode || !slug) {
      setSlug(
        val
          .toLowerCase()
          .replace(/[^\w\s-]/g, '')
          .replace(/\s+/g, '-')
          .slice(0, 75)
      );
    }
  };

  const handleAddImplication = () => {
    if (!newImplicationInput.trim()) return;
    setKeyImplications([...keyImplications, newImplicationInput.trim()]);
    setNewImplicationInput('');
  };

  const handleRemoveImplication = (index) => {
    setKeyImplications(keyImplications.filter((_, i) => i !== index));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      setError('Please provide at least a Title and Editorial Content.');
      return;
    }

    setLoading(true);
    setError(null);

    const tagsArray = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const payload = {
      title,
      slug: slug || `article-${Date.now()}`,
      category,
      summary,
      featuredImage,
      newsSource,
      newsDate,
      firmTake,
      keyImplications,
      content,
      tags: tagsArray,
      status,
      publishAt: new Date(publishAtDate).toISOString(),
      author: {
        name: user?.name || 'Nainit Savla',
        role: user?.role || 'Senior Managing Partner',
        initials: user?.name ? user.name.split(' ').map((n) => n[0]).join('') : 'NS',
        avatar: user?.profileImage,
      },
      readTimeMinutes: Number(readTime) || 5,
      featured,
      isDailyTake,
    };

    try {
      if (isEditMode && id) {
        await api.insights.update(id, payload);
      } else {
        await api.insights.create(payload);
      }
      navigate('/admin/insights');
    } catch (err) {
      setError(err?.message || 'Failed to save insight publication');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-16 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <div className="text-xs text-[#565e74] flex items-center gap-1">
            <Link to="/admin/insights" className="hover:text-[#00288e]">Insights</Link>
            <span>/</span>
            <span>{isEditMode ? 'Edit Publication' : 'Create New'}</span>
          </div>
          <h1 className="text-2xl font-extrabold text-[#131b2e] tracking-tight">
            {isEditMode ? 'Edit Financial Article' : 'Draft New Statutory Analysis'}
          </h1>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outlined"
            onClick={() => navigate('/admin/insights')}
            className="border-slate-300 text-slate-700 text-xs"
          >
            Cancel
          </Button>
          <Button
            id="save-insight-btn"
            variant="contained"
            onClick={handleSave}
            disabled={loading}
            className="bg-[#00288e] text-white font-bold text-xs px-6 py-2 rounded-lg shadow"
          >
            {loading ? (
              <CircularProgress size={16} color="inherit" />
            ) : isEditMode ? (
              'Update Article'
            ) : canPublish ? (
              'Publish / Save'
            ) : (
              'Save as Draft'
            )}
          </Button>
        </div>
      </div>

      {error && <Alert severity="error">{error}</Alert>}

      {/* Editor Form */}
      <form onSubmit={handleSave} className="space-y-6">
        {/* Title, Slug & Category Card */}
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#e3e1eb] luxury-card-shadow space-y-4">
          <h3 className="font-bold text-base text-[#131b2e]">Article Identification</h3>

          <TextField
            id="editor-title"
            label="Article Title *"
            fullWidth
            value={title}
            onChange={handleTitleChange}
            placeholder="e.g. Navigating the 2026 GST Reform: What Every CFO Needs to Know"
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <TextField
              id="editor-slug"
              label="URL Slug"
              fullWidth
              size="small"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              helperText="Public path: /insights/:slug"
            />
            <TextField
              id="editor-category"
              select
              label="Category *"
              fullWidth
              size="small"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {categories.map((c) => (
                <MenuItem key={c} value={c}>
                  {c}
                </MenuItem>
              ))}
            </TextField>
          </div>

          <TextField
            id="editor-summary"
            label="Executive Summary / Abstract *"
            multiline
            rows={2}
            fullWidth
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Brief 2-3 sentence overview highlighting the financial impact..."
          />
        </div>

        {/* Featured Image & Presets */}
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#e3e1eb] luxury-card-shadow space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base text-[#131b2e] flex items-center gap-2">
              <span className="material-symbols-outlined text-[#00288e]">image</span>
              Featured Cover Image
            </h3>
            <input
              type="file"
              ref={imageInputRef}
              accept="image/*"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setImageUploading(true);
                try {
                  const uploaded = await api.media.uploadFile(file, title || 'Insight Cover', 'Insight Hero');
                  setFeaturedImage(uploaded.url);
                } catch (err) {
                  setError('Failed to upload image: ' + err.message);
                } finally {
                  setImageUploading(false);
                }
              }}
            />
            <Button
              size="small"
              variant="outlined"
              onClick={() => imageInputRef.current?.click()}
              disabled={imageUploading}
              startIcon={<span className="material-symbols-outlined text-sm">upload_file</span>}
              className="border-[#00288e] text-[#00288e] text-xs font-bold"
            >
              {imageUploading ? 'Uploading...' : 'Upload Image File'}
            </Button>
          </div>

          <TextField
            id="editor-featured-image"
            label="Image URL *"
            fullWidth
            size="small"
            value={featuredImage}
            onChange={(e) => setFeaturedImage(e.target.value)}
            placeholder="https://..."
          />

          <div>
            <span className="text-xs font-semibold text-[#565e74] mr-2">Curated Editorial Photography:</span>
            <div className="flex flex-wrap gap-2 mt-2">
              {presetImages.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setFeaturedImage(img.url)}
                  className={`text-xs px-3 py-1.5 rounded-lg border text-left transition-all ${
                    featuredImage === img.url
                      ? 'border-[#00288e] bg-[#dae2fd] text-[#00288e] font-bold'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  {img.label}
                </button>
              ))}
            </div>
          </div>

          {featuredImage && (
            <div className="w-full h-44 bg-slate-100 rounded-xl overflow-hidden border border-slate-200 mt-2 relative group">
              <img src={featuredImage} alt="Cover Preview" className="w-full h-full object-cover" />
              <div className="absolute bottom-2 right-2 bg-[#131b2e]/80 text-white text-[10px] px-2 py-0.5 rounded font-mono">
                Preview
              </div>
            </div>
          )}
        </div>

        {/* Regulatory Context & Firm Take */}
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#e3e1eb] luxury-card-shadow space-y-4">
          <h3 className="font-bold text-base text-[#131b2e]">Statutory Context & Strategic Firm Take</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <TextField
              id="editor-news-source"
              label="Regulatory Source / Notification"
              size="small"
              fullWidth
              value={newsSource}
              onChange={(e) => setNewsSource(e.target.value)}
              placeholder="e.g. CBIC Notification No. 12/2026"
            />
            <TextField
              id="editor-news-date"
              label="Notification / Circular Date"
              size="small"
              fullWidth
              value={newsDate}
              onChange={(e) => setNewsDate(e.target.value)}
              placeholder="e.g. October 24, 2026"
            />
          </div>

          <TextField
            id="editor-firm-take"
            label="KASM & Co. Strategic Firm Take (Partner Commentary) *"
            multiline
            rows={3}
            fullWidth
            value={firmTake}
            onChange={(e) => setFirmTake(e.target.value)}
            placeholder="The firm's expert perspective, recommendation, and operational stance..."
          />
        </div>

        {/* Key Implications Bullet List Builder */}
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#e3e1eb] luxury-card-shadow space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base text-[#131b2e]">Key Implications for Leadership</h3>
            <span className="text-xs text-slate-400">Action items displayed in high-contrast card</span>
          </div>

          <div className="space-y-2">
            {keyImplications.map((imp, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between gap-3 p-3 bg-[#fbf8ff] rounded-xl border border-slate-200 text-xs text-[#131b2e]"
              >
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-[#dae2fd] text-[#00288e] font-bold flex items-center justify-center text-[10px]">
                    {idx + 1}
                  </span>
                  <span>{imp}</span>
                </div>
                <IconButton
                  size="small"
                  onClick={() => handleRemoveImplication(idx)}
                  className="text-rose-500 hover:bg-rose-50"
                >
                  <span className="material-symbols-outlined text-sm">delete</span>
                </IconButton>
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <TextField
              id="editor-new-implication"
              label="Add New Implication / Action Point"
              size="small"
              fullWidth
              value={newImplicationInput}
              onChange={(e) => setNewImplicationInput(e.target.value)}
              placeholder="e.g. Conduct vendor ITC rating assessment before Q3 closes"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddImplication();
                }
              }}
            />
            <Button
              variant="outlined"
              onClick={handleAddImplication}
              className="border-[#00288e] text-[#00288e] text-xs font-bold whitespace-nowrap"
            >
              Add Point
            </Button>
          </div>
        </div>

        {/* Main Content Body */}
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#e3e1eb] luxury-card-shadow space-y-4">
          <h3 className="font-bold text-base text-[#131b2e]">Full Editorial Body Content *</h3>
          <TextField
            id="editor-content-body"
            multiline
            rows={10}
            fullWidth
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write the full financial analysis, statutory breakdown, section references..."
            required
          />
        </div>

        {/* Publication Settings */}
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#e3e1eb] luxury-card-shadow space-y-4">
          <h3 className="font-bold text-base text-[#131b2e]">Publishing & Metadata</h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <TextField
              id="editor-status"
              select
              label="Status"
              size="small"
              fullWidth
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              helperText={!canPublish ? 'Associate role requires Partner review to Publish.' : undefined}
            >
              {canPublish && <MenuItem value="Published">Published</MenuItem>}
              <MenuItem value="Draft">Draft (Internal Submission)</MenuItem>
              {canPublish && <MenuItem value="Scheduled">Scheduled</MenuItem>}
            </TextField>

            <TextField
              id="editor-publish-date"
              type="date"
              label="Publish Date"
              size="small"
              fullWidth
              slotProps={{ inputLabel: { shrink: true } }}
              value={publishAtDate}
              onChange={(e) => setPublishAtDate(e.target.value)}
            />

            <TextField
              id="editor-read-time"
              type="number"
              label="Read Time (Minutes)"
              size="small"
              fullWidth
              value={readTime}
              onChange={(e) => setReadTime(Number(e.target.value))}
            />
          </div>

          <TextField
            id="editor-tags"
            label="Tags (Comma separated)"
            size="small"
            fullWidth
            value={tagsInput}
            onChange={(e) => setTagsInput(e.target.value)}
            placeholder="GST, Rule 88C, CFO Advisory, Tax"
          />

          <div className="flex flex-wrap gap-6 pt-2">
            <FormControlLabel
              control={
                <Switch
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  color="primary"
                />
              }
              label="Featured on Insights Hub Hero"
            />
            <FormControlLabel
              control={
                <Switch
                  checked={isDailyTake}
                  onChange={(e) => setIsDailyTake(e.target.checked)}
                  color="primary"
                />
              }
              label="Display in Daily Takes Feed"
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-3 pt-4">
          <Button
            variant="outlined"
            onClick={() => navigate('/admin/insights')}
            className="border-slate-300 text-slate-700 font-bold px-6 py-2.5 rounded-lg"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={loading}
            className="bg-[#00288e] hover:bg-[#1e40af] text-white font-bold px-8 py-2.5 rounded-lg shadow-md"
          >
            {loading ? (
              <CircularProgress size={18} color="inherit" />
            ) : isEditMode ? (
              'Update Article'
            ) : canPublish ? (
              'Save & Publish Insight'
            ) : (
              'Save Draft for Review'
            )}
          </Button>
        </div>
      </form>
    </div>
  );
};
