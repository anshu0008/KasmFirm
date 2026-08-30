import React, { useState } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { Button } from '@mui/material';
import { initialServices } from '../../data/mockData';
import { BookConsultationModal } from '../../components/common/BookConsultationModal';

export const ServiceDetail = () => {
  const { slug } = useParams();
  const [modalOpen, setModalOpen] = useState(false);

  const service = initialServices.find((s) => s.slug === slug);

  if (!service) {
    return <Navigate to="/services" replace />;
  }

  return (
    <div className="pb-20 space-y-16">
      {/* Hero Banner */}
      <section className="bg-gradient-to-b from-[#f4f2fc] via-[#fbf8ff] to-[#fbf8ff] py-16 border-b border-[#e3e1eb]">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 space-y-6">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#565e74]">
            <Link to="/" className="hover:text-[#00288e]">Home</Link>
            <span>/</span>
            <Link to="/services" className="hover:text-[#00288e]">Services</Link>
            <span>/</span>
            <span className="text-[#00288e]">{service.title}</span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-[#dae2fd] text-[#00288e] text-xs font-bold uppercase tracking-wider">
                <span className="material-symbols-outlined text-sm">{service.iconName}</span>
                {service.badge} Practice
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#131b2e] tracking-tight">
                {service.title}
              </h1>
              <p className="text-base sm:text-lg text-[#444653] max-w-2xl leading-relaxed">
                {service.shortDescription}
              </p>
            </div>

            <Button
              variant="contained"
              onClick={() => setModalOpen(true)}
              className="bg-[#00288e] hover:bg-[#1e40af] text-white font-bold px-6 py-3.5 rounded-lg shadow-md text-sm whitespace-nowrap self-start sm:self-center"
              startIcon={<span className="material-symbols-outlined">calendar_month</span>}
            >
              Book Partner Session
            </Button>
          </div>
        </div>
      </section>

      {/* Main Content Grid */}
      <section className="max-w-5xl mx-auto px-4 sm:px-8 space-y-16">
        {/* Practice Overview */}
        <div className="bg-white p-8 sm:p-10 rounded-2xl border border-[#e3e1eb] luxury-card-shadow space-y-4">
          <h2 className="text-2xl font-bold text-[#131b2e]">Overview & Regulatory Context</h2>
          <p className="text-sm sm:text-base text-[#444653] leading-relaxed">
            {service.overview}
          </p>
        </div>

        {/* Deliverables vs Problems Solved */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Deliverables */}
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#e3e1eb] luxury-card-shadow space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#00288e]">
              <span className="material-symbols-outlined">checklist</span>
              Scope & Core Deliverables
            </div>
            <h3 className="text-xl font-bold text-[#131b2e]">What We Deliver</h3>
            <ul className="space-y-3 pt-2">
              {service.deliverables.map((del, i) => (
                <li key={i} className="flex items-start gap-3 text-xs sm:text-sm text-[#444653] leading-relaxed">
                  <span className="material-symbols-outlined text-sm text-emerald-600 mt-1">check_circle</span>
                  <span>{del}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Client Problems Addressed */}
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-[#e3e1eb] luxury-card-shadow space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#ba1a1a]">
              <span className="material-symbols-outlined">report_problem</span>
              Pain Points Eliminated
            </div>
            <h3 className="text-xl font-bold text-[#131b2e]">Challenges We Resolve</h3>
            <ul className="space-y-3 pt-2">
              {service.clientProblemsAddressed.map((prob, i) => (
                <li key={i} className="flex items-start gap-3 text-xs sm:text-sm text-[#444653] leading-relaxed">
                  <span className="material-symbols-outlined text-sm text-rose-500 mt-1">cancel</span>
                  <span>{prob}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* 4-Step Process Execution */}
        <div className="space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#00288e]">
              Operational Workflow
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#131b2e]">
              How We Execute This Service
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {service.processSteps.map((p) => (
              <div
                key={p.step}
                className="bg-white p-6 rounded-2xl border border-[#e3e1eb] luxury-card-shadow space-y-3 relative"
              >
                <div className="text-2xl font-extrabold text-[#00288e]">{p.step}</div>
                <h4 className="font-bold text-base text-[#131b2e]">{p.title}</h4>
                <p className="text-xs text-[#565e74] leading-relaxed">{p.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Benefits & Value Proposition */}
        <div className="bg-[#131b2e] text-white p-8 sm:p-10 rounded-2xl space-y-6 shadow-xl">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#D4AF37]">
            <span className="material-symbols-outlined text-base">verified</span>
            Strategic ROI
          </div>
          <h3 className="text-2xl font-bold text-white">The KASM Advantage in {service.title}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-2">
            {service.benefits.map((ben, i) => (
              <div key={i} className="p-4 bg-slate-800/60 rounded-xl border border-slate-700 space-y-2">
                <span className="material-symbols-outlined text-2xl text-[#D4AF37]">star</span>
                <p className="text-xs text-slate-200 leading-relaxed font-medium">{ben}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Final Booking Callout */}
        <div className="text-center bg-gradient-to-r from-[#dae2fd]/50 to-[#f4f2fc] p-8 sm:p-12 rounded-3xl border border-[#c4c5d5]/50 space-y-4">
          <h3 className="text-2xl font-bold text-[#131b2e]">
            Ready to Discuss Your {service.title} Requirements?
          </h3>
          <p className="text-sm text-[#444653] max-w-xl mx-auto">
            Schedule a direct session with our senior chartered accountants to review your ledgers and timelines.
          </p>
          <div className="pt-2">
            <Button
              variant="contained"
              onClick={() => setModalOpen(true)}
              className="bg-[#00288e] text-white font-bold px-8 py-3 rounded-lg shadow-md"
            >
              Book Partner Session for {service.title}
            </Button>
          </div>
        </div>
      </section>

      {/* Global Consultation Modal */}
      <BookConsultationModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        preselectedService={service.title}
      />
    </div>
  );
};
