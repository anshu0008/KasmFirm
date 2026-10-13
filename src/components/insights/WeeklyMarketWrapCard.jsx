import React, { useState } from 'react';
import { Button, Dialog } from '@mui/material';
import { weeklyMarketWrap } from '../../data/mockData';

export const WeeklyMarketWrapCard = () => {
  const [previewOpen, setPreviewOpen] = useState(false);

  return (
    <>
      <div className="bg-[#131b2e] text-white p-6 sm:p-8 rounded-2xl border border-slate-700 shadow-xl relative overflow-hidden flex flex-col justify-between">
        {/* Ambient background glow */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-[#00288e]/30 rounded-full blur-3xl pointer-events-none" />

        <div>
          <div className="flex items-center justify-between mb-4">
            <span className="bg-[#D4AF37] text-[#131b2e] text-[10px] font-extrabold px-2.5 py-1 rounded uppercase tracking-wider">
              Exclusive PDF Digest
            </span>
            <span className="text-xs text-slate-400">Published Weekly</span>
          </div>

          <h3 className="text-xl font-bold text-white tracking-tight mb-2">
            {weeklyMarketWrap.title}
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-6">
            {weeklyMarketWrap.description}
          </p>

          <div className="space-y-2 mb-6">
            {weeklyMarketWrap.highlights.map((highlight) => (
              <div key={highlight} className="flex items-center gap-2 text-xs text-slate-300">
                <span className="material-symbols-outlined text-sm text-[#D4AF37]">check_circle</span>
                <span>{highlight}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-center gap-3">
          <Button
            variant="contained"
            fullWidth
            disableElevation
            onClick={() => setPreviewOpen(true)}
            startIcon={<span className="material-symbols-outlined text-sm">visibility</span>}
            sx={{
              bgcolor: '#D4AF37',
              color: '#131b2e',
              fontWeight: 700,
              fontSize: '0.75rem',
              py: 1.25,
              '&:hover': { bgcolor: '#c49f2b' },
            }}
          >
            Preview Document
          </Button>
          <Button
            variant="outlined"
            fullWidth
            onClick={() => {
              const element = document.createElement('a');
              const file = new Blob([weeklyMarketWrap.downloadContent], { type: 'text/plain' });
              element.href = URL.createObjectURL(file);
              element.download = weeklyMarketWrap.downloadFileName;
              document.body.appendChild(element);
              element.click();
              document.body.removeChild(element);
            }}
            startIcon={<span className="material-symbols-outlined text-sm">download</span>}
            sx={{
              color: '#f8fafc',
              borderColor: 'rgba(248, 250, 252, 0.55)',
              fontWeight: 700,
              fontSize: '0.75rem',
              py: 1.25,
              '&:hover': {
                color: '#ffffff',
                borderColor: '#ffffff',
                bgcolor: 'rgba(255, 255, 255, 0.08)',
              },
            }}
          >
            Download Brief
          </Button>
        </div>
      </div>

      {/* Document Quick Preview Modal */}
      <Dialog
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        maxWidth="md"
        fullWidth
        slotProps={{
          paper: {
            style: { borderRadius: 16 },
          },
        }}
      >
        <div className="p-6 sm:p-8 bg-[#fbf8ff]">
          <div className="flex items-center justify-between border-b border-[#e3e1eb] pb-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded bg-[#00288e] text-white flex items-center justify-center font-bold text-sm">
                K
              </div>
              <div>
                <h4 className="font-bold text-base text-[#131b2e]">KASM & Co. Weekly Market Wrap</h4>
                <p className="text-xs text-[#565e74]">Executive Statutory & Corporate Advisory Brief</p>
              </div>
            </div>
            <button
              onClick={() => setPreviewOpen(false)}
              className="text-slate-400 hover:text-slate-700"
            >
              <span className="material-symbols-outlined text-2xl">close</span>
            </button>
          </div>

          <div className="bg-white p-6 rounded-xl border border-[#e3e1eb] shadow-sm space-y-6 text-sm text-[#444653] leading-relaxed max-h-[60vh] overflow-y-auto">
            {weeklyMarketWrap.chapters.map((chapter, index) => (
              <div
                key={chapter.number}
                className={index < weeklyMarketWrap.chapters.length - 1 ? 'border-b border-slate-100 pb-4' : ''}
              >
                <span className="text-[10px] font-bold text-[#00288e] uppercase tracking-wider">
                  Chapter {chapter.number}
                </span>
                <h5 className="font-bold text-[#131b2e] text-base mt-1">{chapter.title}</h5>
                <p className="text-xs mt-1">{chapter.content}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <Button
              variant="contained"
              onClick={() => setPreviewOpen(false)}
              className="bg-[#00288e] text-white text-xs font-bold px-6 py-2 rounded-lg"
            >
              Close Preview
            </Button>
          </div>
        </div>
      </Dialog>
    </>
  );
};
