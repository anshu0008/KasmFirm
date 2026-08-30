import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button, Accordion, AccordionSummary, AccordionDetails } from '@mui/material';
import { initialServices, initialIndustries, initialFAQs } from '../../data/mockData';
import { api } from '../../services/api';
import { InsightCard } from '../../components/insights/InsightCard';
import { DailyTakeCard } from '../../components/insights/DailyTakeCard';
import { WeeklyMarketWrapCard } from '../../components/insights/WeeklyMarketWrapCard';
import { BookConsultationModal } from '../../components/common/BookConsultationModal';
import { NewsletterSubscribeForm } from '../../components/common/NewsletterSubscribeForm';

export const Home = () => {
  const [featuredInsights, setFeaturedInsights] = useState([]);
  const [dailyTakes, setDailyTakes] = useState([]);
  const [consultationModalOpen, setConsultationModalOpen] = useState(false);
  const [selectedServiceForModal, setSelectedServiceForModal] = useState(undefined);

  useEffect(() => {
    const fetchInsights = async () => {
      const all = await api.insights.getAll(true);
      setFeaturedInsights(all.filter((i) => !i.isDailyTake).slice(0, 3));
      setDailyTakes(all.filter((i) => i.isDailyTake).slice(0, 3));
    };
    fetchInsights();
  }, []);

  const openConsultation = (serviceName) => {
    setSelectedServiceForModal(serviceName);
    setConsultationModalOpen(true);
  };

  return (
    <div className="space-y-20 sm:space-y-28 pb-16">
      {/* 1. HERO SECTION */}
      <section className="relative pt-8 sm:pt-14 pb-12 sm:pb-20 overflow-hidden bg-gradient-to-b from-[#f4f2fc] via-[#fbf8ff] to-[#fbf8ff] border-b border-[#e3e1eb]">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Col: Hero Copy */}
            <div className="lg:col-span-7 space-y-6">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#dae2fd] text-[#00288e] text-xs font-bold uppercase tracking-wider border border-[#00288e]/10">
                <span className="w-2 h-2 rounded-full bg-[#00288e] animate-pulse" />
                Chartered Accountants & Strategic Financial Advisors
              </div>

              {/* Main Headline */}
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#131b2e] tracking-tight leading-[1.1]">
                Strategic Financial Expertise for{' '}
                <span className="text-[#00288e] relative inline-block">
                  Confident Decisions
                  <span className="absolute bottom-1 left-0 w-full h-2 bg-[#D4AF37]/30 -z-10 rounded" />
                </span>
              </h1>

              {/* Sub-headline */}
              <p className="text-base sm:text-lg text-[#444653] leading-relaxed max-w-2xl font-normal">
                KASM & Co. delivers institutional-grade tax advisory, statutory assurance, FEMA cross-border structuring, and corporate finance solutions. We turn regulatory complexity into strategic enterprise advantage.
              </p>

              {/* CTAs */}
              <div className="pt-2 flex flex-col sm:flex-row gap-4 items-stretch sm:items-center">
                <Button
                  id="hero-book-consultation-btn"
                  variant="contained"
                  onClick={() => openConsultation()}
                  className="bg-[#00288e] hover:bg-[#1e40af] text-white font-bold px-7 py-3.5 rounded-lg shadow-md text-sm"
                  startIcon={<span className="material-symbols-outlined">calendar_month</span>}
                >
                  Book Strategic Consultation
                </Button>
                <Link to="/services">
                  <Button
                    id="hero-explore-services-btn"
                    variant="outlined"
                    className="border-[#00288e] text-[#00288e] hover:bg-[#dde1ff] font-bold px-6 py-3.5 rounded-lg text-sm w-full sm:w-auto"
                  >
                    Explore 8 Practice Areas
                  </Button>
                </Link>
              </div>

              {/* Weekly Brief Inline Input */}
              <div className="pt-4 border-t border-[#e3e1eb]">
                <p className="text-xs text-[#565e74] mb-2 font-medium">
                  Stay updated with our weekly corporate finance intelligence:
                </p>
                <NewsletterSubscribeForm variant="hero" source="Hero Section" />
              </div>
            </div>

            {/* Right Col: Hero Visual Card with Live Metrics */}
            <div className="lg:col-span-5 relative">
              <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-white/60 bg-white">
                <img
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuCBPyI80Vbn2G4VJZJ6Sw0x81qyPJ38otjhh3Ls0Gpwj7Bf27RXSs4vW_0OloTqVlWfMOYGZ3iJFiUTjlCQ46KF-fg6OTMb8s47rYx7QT3XLbhptDmn925gjHFIa_z_A933i9ld_sBgEgVGqPuK8ZhS7x8H_iTKp3w-2olvNW-qoaLC2emgw74lCJnbx6vmxCPkYyELWycwgIYKcq2rseid6MFy2gbfPE7hQQ65qsRmOZCTfm2J7IR9mQ"
                  alt="KASM & Co. Strategic Financial Advisory"
                  className="w-full h-80 sm:h-96 object-cover"
                />

                {/* Floating Metric 1 */}
                <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-md p-4 rounded-xl shadow-lg border border-slate-100 flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-extrabold text-[#00288e]">25+ Years</div>
                    <div className="text-[11px] text-[#565e74] font-semibold uppercase tracking-wider">ICAI Excellence</div>
                  </div>
                  <div className="h-8 w-px bg-slate-200" />
                  <div>
                    <div className="text-2xl font-extrabold text-[#131b2e]">500+</div>
                    <div className="text-[11px] text-[#565e74] font-semibold uppercase tracking-wider">Corporate Clients</div>
                  </div>
                  <div className="h-8 w-px bg-slate-200" />
                  <div>
                    <div className="text-2xl font-extrabold text-[#D4AF37]">₹1,000Cr+</div>
                    <div className="text-[11px] text-[#565e74] font-semibold uppercase tracking-wider">Assets Advised</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. DECADES OF PROVEN EXPERTISE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 space-y-4">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#00288e] uppercase tracking-wider">
              <span className="material-symbols-outlined text-base text-[#D4AF37]">award_star</span>
              The KASM & Co. Standard
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#131b2e] tracking-tight">
              Decades of Proven Financial Stewardship
            </h2>
            <p className="text-sm text-[#444653] leading-relaxed">
              Founded on principles of unwavering ethical integrity, technical mastery, and bespoke client attention, KASM & Co. has evolved into one of Mumbai’s premier Chartered Accountancy firms.
            </p>
            <p className="text-sm text-[#444653] leading-relaxed">
              We bridge the gap between traditional statutory compliance and dynamic executive financial strategy, assisting business leaders in protecting margins and unlocking capital efficiency.
            </p>
            <div className="pt-2">
              <Link to="/about">
                <Button
                  variant="text"
                  className="text-[#00288e] font-bold text-sm px-0 hover:bg-transparent"
                  endIcon={<span className="material-symbols-outlined">arrow_forward</span>}
                >
                  Learn About Our History & Founding Partners
                </Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-[#e3e1eb] luxury-card-shadow space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#dae2fd] text-[#00288e] flex items-center justify-center">
                <span className="material-symbols-outlined">shield</span>
              </div>
              <h3 className="font-bold text-lg text-[#131b2e]">Institutional Integrity</h3>
              <p className="text-xs text-[#565e74] leading-relaxed">
                Zero-tolerance for compliance ambiguity. We build robust documentation frameworks that withstand rigorous departmental audits.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-[#e3e1eb] luxury-card-shadow space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#f4f2fc] text-[#00288e] flex items-center justify-center">
                <span className="material-symbols-outlined">insights</span>
              </div>
              <h3 className="font-bold text-lg text-[#131b2e]">Forward-Looking Advisory</h3>
              <p className="text-xs text-[#565e74] leading-relaxed">
                We don’t just record past financial data; we model upcoming tax shifts, cash flow forecasts, and capital allocation strategies.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-[#e3e1eb] luxury-card-shadow space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#dae2fd] text-[#00288e] flex items-center justify-center">
                <span className="material-symbols-outlined">groups</span>
              </div>
              <h3 className="font-bold text-lg text-[#131b2e]">Partner-Led Engagements</h3>
              <p className="text-xs text-[#565e74] leading-relaxed">
                Direct access to senior partners with 20+ years of appellate litigation, corporate restructuring, and audit experience.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-[#e3e1eb] luxury-card-shadow space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#f4f2fc] text-[#00288e] flex items-center justify-center">
                <span className="material-symbols-outlined">speed</span>
              </div>
              <h3 className="font-bold text-lg text-[#131b2e]">Automated Precision</h3>
              <p className="text-xs text-[#565e74] leading-relaxed">
                State-of-the-art reconciliation software to match GST 2B ledgers, automate TDS computations, and expedite filings.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. 8 COMPREHENSIVE FINANCIAL SOLUTIONS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-12">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#00288e] uppercase tracking-wider">
            <span className="material-symbols-outlined text-base">account_balance</span>
            Practice Capabilities
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#131b2e] tracking-tight">
            Comprehensive Financial & Compliance Solutions
          </h2>
          <p className="text-sm text-[#444653] leading-relaxed">
            Tailored multi-disciplinary services spanning corporate tax, statutory assurance, cross-border capital management, and private wealth governance.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {initialServices.map((service) => (
            <div
              key={service.id}
              className="bg-white rounded-2xl border border-[#e3e1eb] p-6 luxury-card-shadow luxury-card-shadow-hover transition-all duration-300 flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-xl bg-[#dae2fd] text-[#00288e] flex items-center justify-center group-hover:bg-[#00288e] group-hover:text-white transition-colors">
                    <span className="material-symbols-outlined text-2xl">{service.iconName}</span>
                  </div>
                  {service.badge && (
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-[#f4f2fc] text-[#565e74] px-2 py-1 rounded">
                      {service.badge}
                    </span>
                  )}
                </div>

                <h3 className="font-bold text-lg text-[#131b2e] mb-2 group-hover:text-[#00288e] transition-colors">
                  {service.title}
                </h3>
                <p className="text-xs text-[#444653] line-clamp-3 leading-relaxed mb-6">
                  {service.shortDescription}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <Link
                  to={`/services/${service.slug}`}
                  className="text-xs font-bold text-[#00288e] hover:text-[#1e40af] flex items-center gap-1"
                >
                  View Details <span className="material-symbols-outlined text-xs">arrow_forward</span>
                </Link>
                <button
                  onClick={() => openConsultation(service.title)}
                  className="text-[11px] text-[#565e74] hover:text-[#00288e] font-semibold"
                >
                  Book Call
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. THE 5-STEP KASM ROADMAP */}
      <section className="bg-[#131b2e] text-white py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-3 mb-16">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#D4AF37] uppercase tracking-wider">
              <span className="material-symbols-outlined text-base">timeline</span>
              Methodology & Execution
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              The 5-Step KASM Client Roadmap
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              How we transform complex corporate accounts into streamlined, audit-proof financial engines.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-6 relative">
            {[
              {
                step: '01',
                title: 'Discovery & Diagnostic',
                desc: 'In-depth assessment of historical tax filings, open demand notices, and operational chart of accounts.',
              },
              {
                step: '02',
                title: 'Strategic Blueprint',
                desc: 'Tailored restructuring roadmap to maximize deductions, eliminate litigation risks, and align cash flows.',
              },
              {
                step: '03',
                title: 'Digital Execution',
                desc: 'Flawless submission of returns, automated 2B reconciliations, and strict portal compliance filings.',
              },
              {
                step: '04',
                title: 'Continuous Monitoring',
                desc: 'Quarterly advance tax audits, real-time GST status alerts, and vendor compliance rating reports.',
              },
              {
                step: '05',
                title: 'Board Governance',
                desc: 'Partner representation before appellate authorities, bank syndicates, and corporate boards.',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="bg-slate-800/60 p-6 rounded-2xl border border-slate-700/80 relative flex flex-col justify-between"
              >
                <div>
                  <div className="text-3xl font-extrabold text-[#D4AF37] mb-3">
                    {item.step}
                  </div>
                  <h3 className="text-base font-bold text-white mb-2">{item.title}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. WHY VISIONARY LEADERS CHOOSE US */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="bg-[#dae2fd]/30 rounded-3xl p-8 sm:p-12 border border-[#c4c5d5]/40">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 space-y-4">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#00288e] uppercase tracking-wider">
                <span className="material-symbols-outlined text-base">verified</span>
                Leadership Endorsement
              </div>
              <h2 className="text-3xl font-extrabold text-[#131b2e] tracking-tight">
                Why Visionary Founders & CFOs Rely on KASM & Co.
              </h2>
              <p className="text-sm text-[#444653] leading-relaxed">
                When scaling enterprise valuation, you cannot afford tax penalties or delayed fundraising diligence. Our partner-level dedication ensures total peace of mind.
              </p>
              <div className="pt-2">
                <Button
                  variant="contained"
                  onClick={() => openConsultation()}
                  className="bg-[#00288e] text-white font-bold text-xs px-6 py-3 rounded-lg shadow"
                >
                  Schedule Your Executive Discovery Session
                </Button>
              </div>
            </div>

            <div className="lg:col-span-7 bg-white p-8 rounded-2xl border border-[#e3e1eb] luxury-card-shadow relative">
              <span className="material-symbols-outlined text-5xl text-[#dae2fd] absolute top-6 right-6">format_quote</span>
              <p className="text-sm sm:text-base text-[#131b2e] italic leading-relaxed mb-6 font-medium relative z-10">
                “KASM & Co. handled our complex cross-border corporate restructuring and FEMA filings with extraordinary precision. Their team not only secured our DPIIT 80-IAC tax exemption but also streamlined our multi-state GST reconciliations. Having direct access to their senior partners has been invaluable for our board.”
              </p>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-[#00288e] text-white font-bold flex items-center justify-center text-lg">
                  VM
                </div>
                <div>
                  <div className="font-bold text-base text-[#131b2e]">Vikram Mehta</div>
                  <div className="text-xs text-[#565e74]">Managing Director, GlobalTech Solutions</div>
                  <div className="text-[11px] text-[#757785]">Mumbai & Singapore</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. 5 INDUSTRIES WE EMPOWER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-12">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#00288e] uppercase tracking-wider">
            <span className="material-symbols-outlined text-base">domain</span>
            Sector Specializations
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#131b2e] tracking-tight">
            Industries We Empower Across India & Overseas
          </h2>
          <p className="text-sm text-[#444653] leading-relaxed">
            Deep domain expertise tailored to specific accounting rules, statutory caps, and operational workflows.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
          {initialIndustries.map((ind) => (
            <div
              key={ind.id}
              className="bg-white rounded-2xl border border-[#e3e1eb] overflow-hidden luxury-card-shadow hover:-translate-y-1 transition-all duration-300 group flex flex-col justify-between"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                <img
                  src={ind.image}
                  alt={ind.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-sm text-[#131b2e] mb-1.5 group-hover:text-[#00288e] transition-colors">
                    {ind.name}
                  </h3>
                  <p className="text-[11px] text-[#444653] leading-relaxed line-clamp-3">
                    {ind.description}
                  </p>
                </div>
                <div className="pt-3 mt-2 border-t border-slate-100 text-right">
                  <button
                    onClick={() => openConsultation(ind.name)}
                    className="text-[11px] text-[#00288e] font-bold hover:underline"
                  >
                    Industry Advisory →
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. INSIGHTS & WEEKLY MARKET WRAP SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-10 pb-4 border-b border-[#e3e1eb]">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#00288e] uppercase tracking-wider mb-1">
              <span className="material-symbols-outlined text-base">newspaper</span>
              Executive Thought Leadership
            </div>
            <h2 className="text-3xl font-extrabold text-[#131b2e] tracking-tight">
              Latest Financial Insights & Statutory Updates
            </h2>
          </div>
          <Link to="/insights">
            <Button
              variant="outlined"
              className="border-[#00288e] text-[#00288e] text-xs font-bold px-4 py-2 rounded-lg"
              endIcon={<span className="material-symbols-outlined text-sm">arrow_forward</span>}
            >
              View All Insights Hub
            </Button>
          </Link>
        </div>

        {/* 3 Featured Articles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {featuredInsights.map((insight) => (
            <InsightCard key={insight.id} insight={insight} />
          ))}
        </div>

        {/* Daily Takes + Weekly Market Wrap Digest Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 space-y-4">
            <h3 className="font-bold text-lg text-[#131b2e] flex items-center gap-2">
              <span className="material-symbols-outlined text-[#00288e]">bolt</span>
              Daily Takes: Quick Executive Digests
            </h3>
            <div className="space-y-4">
              {dailyTakes.map((take) => (
                <DailyTakeCard key={take.id} insight={take} />
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col">
            <WeeklyMarketWrapCard />
          </div>
        </div>
      </section>

      {/* 8. FAQ ACCORDION SECTION */}
      <section className="max-w-4xl mx-auto px-4 sm:px-8">
        <div className="text-center space-y-3 mb-10">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#00288e] uppercase tracking-wider">
            <span className="material-symbols-outlined text-base">help</span>
            Frequently Asked Questions
          </div>
          <h2 className="text-3xl font-extrabold text-[#131b2e] tracking-tight">
            Answers to Common Financial Inquiries
          </h2>
        </div>

        <div className="space-y-3">
          {initialFAQs.map((faq, idx) => (
            <Accordion
              key={idx}
              className="border border-[#e3e1eb] rounded-xl shadow-none before:hidden overflow-hidden"
            >
              <AccordionSummary
                expandIcon={<span className="material-symbols-outlined text-slate-500">expand_more</span>}
                className="hover:bg-[#f4f2fc] px-6 py-2"
              >
                <span className="font-bold text-sm sm:text-base text-[#131b2e]">
                  {faq.question}
                </span>
              </AccordionSummary>
              <AccordionDetails className="px-6 pb-6 pt-0 text-xs sm:text-sm text-[#444653] leading-relaxed border-t border-slate-50">
                {faq.answer}
              </AccordionDetails>
            </Accordion>
          ))}
        </div>
      </section>

      {/* 9. FINAL CTA BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="bg-gradient-to-r from-[#00288e] via-[#173bab] to-[#131b2e] rounded-3xl p-8 sm:p-14 text-white shadow-2xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl">
            <span className="bg-[#D4AF37] text-[#131b2e] text-[10px] font-extrabold px-2.5 py-1 rounded uppercase tracking-wider inline-block">
              Priority Partner Engagement
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Ready to Solidify Your Enterprise Financial Strategy?
            </h2>
            <p className="text-sm text-slate-200 leading-relaxed">
              Book a confidential one-on-one discovery session with our senior Chartered Accountants. We will review your tax structures, statutory assurance status, and growth roadmap.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <Button
              id="cta-banner-consultation-btn"
              variant="contained"
              onClick={() => openConsultation()}
              className="bg-white hover:bg-slate-100 text-[#00288e] font-extrabold px-8 py-3.5 rounded-lg shadow-lg text-sm whitespace-nowrap"
            >
              Schedule Consultation
            </Button>
            <Link to="/contact">
              <Button
                variant="outlined"
                className="border-white/60 text-white hover:bg-white/10 font-bold px-6 py-3.5 rounded-lg text-sm w-full whitespace-nowrap"
              >
                Contact Offices
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Global Modal Instance */}
      <BookConsultationModal
        open={consultationModalOpen}
        onClose={() => setConsultationModalOpen(false)}
        preselectedService={selectedServiceForModal}
      />
    </div>
  );
};
