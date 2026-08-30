import React, { useState } from 'react';
import { TextField, Button, Snackbar, Alert } from '@mui/material';

export const AdminMedia = () => {
  const [images, setImages] = useState([
    {
      id: 'img-1',
      title: 'Boardroom Advisory Consultation',
      url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD-lZTBtv5L_uS443Ovc71urJK0-tUv_jCjXSgq8RS8X9OYMdPZgTosmgX81wgXCt2qbuLtCC36edhVfdUrRLpw1q-BJdevDG2tdnG1EFVsEPLANWeDXIC_dqN-8ZMXiWhxeJR6Aqso0mrGbSKPxmDRzhUCVTnk4cZoJz12icqSoKOgoGITK2FGjtiiXlfqV6AyV-0mkDz2m8cK45OIW8jIW2j_I833bsf-MHQfcmKec-HEuyML7tX6Ig',
      category: 'Firm Atmosphere',
    },
    {
      id: 'img-2',
      title: 'Financial Audit Meeting',
      url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCBPyI80Vbn2G4VJZJ6Sw0x81qyPJ38otjhh3Ls0Gpwj7Bf27RXSs4vW_0OloTqVlWfMOYGZ3iJFiUTjlCQ46KF-fg6OTMb8s47rYx7QT3XLbhptDmn925gjHFIa_z_A933i9ld_sBgEgVGqPuK8ZhS7x8H_iTKp3w-2olvNW-qoaLC2emgw74lCJnbx6vmxCPkYyELWycwgIYKcq2rseid6MFy2gbfPE7hQQ65qsRmOZCTfm2J7IR9mQ',
      category: 'Auditing',
    },
    {
      id: 'img-3',
      title: 'Direct Tax Documentation & Ledgers',
      url: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=1000&auto=format&fit=crop&q=80',
      category: 'Taxation',
    },
    {
      id: 'img-4',
      title: 'Financial Technology Analytics & ERP',
      url: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?w=1000&auto=format&fit=crop&q=80',
      category: 'Corporate Finance',
    },
    {
      id: 'img-5',
      title: 'High Court & Tribunal Legal Briefs',
      url: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=1000&auto=format&fit=crop&q=80',
      category: 'Litigation',
    },
    {
      id: 'img-6',
      title: 'Cross-Border Capital Structuring',
      url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1000&auto=format&fit=crop&q=80',
      category: 'Global FDI',
    },
  ]);

  const [newTitle, setNewTitle] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [toast, setToast] = useState(null);

  const handleAddMedia = (e) => {
    e.preventDefault();
    if (!newUrl) return;
    const newItem = {
      id: `img-${Date.now()}`,
      title: newTitle || 'Editorial Asset',
      url: newUrl,
      category: 'Uploaded',
    };
    setImages([newItem, ...images]);
    setNewTitle('');
    setNewUrl('');
    setToast('Media asset registered successfully');
  };

  const handleCopy = (url) => {
    navigator.clipboard.writeText(url);
    setToast('Image URL copied to clipboard');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-[#131b2e] tracking-tight">
          Media Library & Visual Assets
        </h1>
        <p className="text-xs text-[#565e74] mt-0.5">
          Curated corporate photography and statutory graphic assets for articles and newsletters.
        </p>
      </div>

      {/* Add Image Card */}
      <div className="bg-white p-6 rounded-2xl border border-[#e3e1eb] luxury-card-shadow space-y-4">
        <h3 className="font-bold text-sm text-[#131b2e]">Register New Image Asset URL</h3>
        <form onSubmit={handleAddMedia} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-4">
            <TextField
              id="media-title"
              label="Asset Title"
              size="small"
              fullWidth
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g. Budget 2026 Analysis Hero"
            />
          </div>
          <div className="sm:col-span-6">
            <TextField
              id="media-url"
              label="Image URL / CDN Link"
              size="small"
              fullWidth
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              placeholder="https://..."
              required
            />
          </div>
          <div className="sm:col-span-2">
            <Button
              type="submit"
              variant="contained"
              fullWidth
              className="bg-[#00288e] text-white text-xs font-bold py-2 rounded-lg"
            >
              Add Asset
            </Button>
          </div>
        </form>
      </div>

      {/* Grid of Assets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {images.map((img) => (
          <div
            key={img.id}
            className="bg-white rounded-2xl border border-[#e3e1eb] overflow-hidden luxury-card-shadow flex flex-col justify-between"
          >
            <div>
              <div className="aspect-[16/10] bg-slate-100 overflow-hidden relative group">
                <img src={img.url} alt={img.title} className="w-full h-full object-cover" />
                <div className="absolute top-2 left-2">
                  <span className="bg-[#131b2e]/80 backdrop-blur-sm text-white text-[10px] font-bold px-2 py-0.5 rounded">
                    {img.category}
                  </span>
                </div>
              </div>
              <div className="p-4 space-y-1">
                <h4 className="font-bold text-xs text-[#131b2e] line-clamp-1">{img.title}</h4>
                <p className="text-[10px] font-mono text-slate-400 truncate">{img.url}</p>
              </div>
            </div>

            <div className="p-4 pt-0">
              <Button
                size="small"
                variant="outlined"
                fullWidth
                onClick={() => handleCopy(img.url)}
                className="border-slate-300 text-slate-700 text-xs font-bold py-1.5 rounded-lg hover:bg-slate-50"
                startIcon={<span className="material-symbols-outlined text-sm">content_copy</span>}
              >
                Copy URL
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* Toast */}
      <Snackbar
        open={Boolean(toast)}
        autoHideDuration={3000}
        onClose={() => setToast(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity="success" onClose={() => setToast(null)}>
          {toast}
        </Alert>
      </Snackbar>
    </div>
  );
};
