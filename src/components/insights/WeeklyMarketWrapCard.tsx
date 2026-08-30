import React, { useState } from 'react';
import { Button, Dialog, DialogContent } from '@mui/material';

export const WeeklyMarketWrapCard: React.FC = () => {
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
            Weekly Market Wrap & Statutory Summary
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-6">
            A high-yield 4-page briefing on benchmark rate trends, CBDT administrative circulars, SEBI corporate governance directives, and foreign investment flows.
          </p>

          <div className="space-y-2 mb-6">
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <span className="material-symbols-outlined text-sm text-[#D4AF37]">check_circle</span>
              <span>Direct Tax Scrutiny Trends & Appellate Rulings</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <span className="material-symbols-outlined text-sm text-[#D4AF37]">check_circle</span>
              <span>GST 2B ITC Disallowance Warnings & Remediation</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <span className="material-symbols-outlined text-sm text-[#D4AF37]">check_circle</span>
              <span>RBI FIRMS & Outward Remittance Reminders</span>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-center gap-3">
          <Button
            variant="contained"
            fullWidth
            onClick={() => setPreviewOpen(true)}
            className="bg-[#D4AF37] hover:bg-[#c49f2b] text-[#131b2e] font-bold text-xs py-2.5 rounded-lg shadow"
            startIcon={<span className="material-symbols-outlined text-sm">visibility</span>}
          >
            Preview Document
          </Button>
          <Button
            variant="outlined"
            fullWidth
            onClick={() => {
              // Simulate PDF download
              const element = document.createElement('a');
              const file = new Blob([
                `KASM & CO. CHARTERED ACCOUNTANTS\nWEEKLY FINANCIAL INTELLIGENCE WRAP\nIssue #42 - Q3 Financial Year\n\n1. DIRECT TAX & LITIGATION\n- Scrutiny notices under Section 143(2) now prioritize automated risk matrices...\n\n2. GST & INDIRECT TAX\n- Mandatory 2B reconciliation limits non-reconciled credit to zero...\n\n3. FEMA & CROSS BORDER\n- Advance filing on FIRMS portal mandatory within 30 days.\n\nConfidential & Proprietary to KASM & Co. Clients.`
              ], { type: 'text/plain' });
              element.href = URL.createObjectURL(file);
              element.download = 'KASM-Weekly-Market-Wrap.txt';
              document.body.appendChild(element);
              element.click();
              document.body.removeChild(element);
            }}
            className="border-slate-600 text-slate-200 hover:bg-slate-800 font-bold text-xs py-2.5 rounded-lg"
            startIcon={<span className="material-symbols-outlined text-sm">download</span>}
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
            <div className="border-b border-slate-100 pb-4">
              <span className="text-[10px] font-bold text-[#00288e] uppercase tracking-wider">Chapter 01</span>
              <h5 className="font-bold text-[#131b2e] text-base mt-1">Direct Tax & Scrutiny Advisory</h5>
              <p className="text-xs mt-1">
                The Central Board of Direct Taxes (CBDT) has published automated risk parameters for the upcoming faceless assessment cycle. Entities reporting substantial variations in gross profit margins without proportional turnover increases will be prioritized for digital inquiry.
              </p>
            </div>

            <div className="border-b border-slate-100 pb-4">
              <span className="text-[10px] font-bold text-[#00288e] uppercase tracking-wider">Chapter 02</span>
              <h5 className="font-bold text-[#131b2e] text-base mt-1">GST Input Tax Credit Protocols</h5>
              <p className="text-xs mt-1">
                Taxpayers must reconcile supplier filings prior to the 20th of every month. Payments to vendors failing to file GSTR-1 should be conditionally paused to protect enterprise working capital from Rule 88C demand notices.
              </p>
            </div>

            <div>
              <span className="text-[10px] font-bold text-[#00288e] uppercase tracking-wider">Chapter 03</span>
              <h5 className="font-bold text-[#131b2e] text-base mt-1">FEMA & Single Master Form Timeline</h5>
              <p className="text-xs mt-1">
                Foreign direct investments into Indian private companies require Form FC-GPR submission on the RBI FIRMS portal within 30 days of share allotment. Delays trigger automatic Late Submission Fee (LSF) calculation.
              </p>
            </div>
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
