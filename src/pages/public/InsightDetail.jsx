import React, { useState } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { Button, Chip } from '@mui/material';
import { useInsight, useInsights } from '../../services/query/useInsights';
import { InsightCard } from '../../components/insights/InsightCard';
import { SurfaceCard } from '../../components/ui/SurfaceCard';
import { useConsultationModal } from '../../context/ConsultationModalContext';
import { InsightCardsSkeleton, InsightDetailSkeleton } from '../../components/ui/Skeleton';

export const InsightDetail = () => {
  const { slug } = useParams();
  const { data: insight, isPending: insightPending } = useInsight(slug);
  const { data: insights = [], isPending: insightsPending } = useInsights({ publishedOnly: true });
  const { openConsultation } = useConsultationModal();
  const [copied, setCopied] = useState(false);
  const relatedByCategory = insight
    ? insights.filter((item) => item.id !== insight.id && item.category === insight.category).slice(0, 3)
    : [];
  const relatedInsights = insight
    ? [
      ...relatedByCategory,
      ...insights
        .filter((item) => item.id !== insight.id && !relatedByCategory.some((related) => related.id === item.id))
        .slice(0, 3 - relatedByCategory.length),
    ]
    : [];

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  if (insightPending) {
    return <InsightDetailSkeleton />;
  }

  if (!insight) {
    return <Navigate to="/insights" replace />;
  }

  return (
    <article className="pb-24 space-y-12">
      {/* Header & Metadata */}
      <header className="bg-gradient-to-b from-[#f4f2fc] to-[#fbf8ff] pt-12 pb-14 border-b border-[#e3e1eb]">
        <div className="max-w-4xl mx-auto px-4 sm:px-8 space-y-6">
          {/* Breadcrumbs */}
          <div className="flex items-center gap-2 text-xs font-semibold text-[#565e74]">
            <Link to="/" className="hover:text-[#00288e]">Home</Link>
            <span>/</span>
            <Link to="/insights" className="hover:text-[#00288e]">Insights</Link>
            <span>/</span>
            <span className="text-[#00288e]">{insight.category}</span>
          </div>

          <div className="space-y-4">
            <div className="inline-flex items-center gap-2">
              <span className="bg-[#00288e] text-white text-xs font-bold px-3 py-1 rounded uppercase tracking-wider">
                {insight.category}
              </span>
              <span className="text-xs text-[#565e74]">
                {insight.readTimeMinutes} min read
              </span>
              <span>•</span>
              <span className="text-xs text-[#565e74]">
                {new Date(insight.publishAt).toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#131b2e] tracking-tight leading-[1.2]">
              {insight.title}
            </h1>

            <p className="text-base sm:text-lg text-[#444653] leading-relaxed">
              {insight.summary}
            </p>
          </div>

          {/* Author info & Share button */}
          <div className="pt-4 border-t border-[#e3e1eb] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              {insight.author.avatar ? (
                <img
                  src={insight.author.avatar}
                  alt={insight.author.name}
                  className="w-11 h-11 rounded-full object-cover border border-slate-200"
                />
              ) : (
                <div className="w-11 h-11 rounded-full bg-[#dae2fd] text-[#00288e] font-bold text-sm flex items-center justify-center">
                  {insight.author.initials}
                </div>
              )}
              <div>
                <div className="font-bold text-sm text-[#131b2e]">{insight.author.name}</div>
                <div className="text-xs text-[#565e74]">{insight.author.role} • KASM & Co.</div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                size="small"
                variant="outlined"
                onClick={handleShare}
                className="border-slate-300 text-slate-700 text-xs font-semibold px-3 py-1.5 rounded-lg hover:bg-slate-50"
                startIcon={<span className="material-symbols-outlined text-sm">{copied ? 'check' : 'share'}</span>}
              >
                {copied ? 'Link Copied!' : 'Share Article'}
              </Button>
              <Button
                size="small"
                variant="contained"
                onClick={() => openConsultation(insight.category === 'GST' ? 'GST Filing & Indirect Tax' : 'Income Tax Advisory')}
                className="bg-[#00288e] text-white text-xs font-semibold px-4 py-1.5 rounded-lg shadow-sm"
              >
                Consult on this Topic
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Featured Banner Image */}
      <div className="max-w-4xl mx-auto px-4 sm:px-8">
        <div className="rounded-2xl overflow-hidden shadow-xl border border-[#e3e1eb] aspect-[16/9] bg-slate-100">
          <img
            src={insight.featuredImage}
            alt={insight.title}
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Main Editorial Content Container */}
      <div className="max-w-4xl mx-auto px-4 sm:px-8 space-y-10">
        {/* Context / News Source Box */}
        {insight.newsSource && (
          <div className="bg-[#f4f2fc] p-6 rounded-2xl border-l-4 border-[#00288e] space-y-1">
            <div className="text-xs font-extrabold uppercase tracking-wider text-[#00288e] flex items-center gap-1.5">
              <span className="material-symbols-outlined text-base">feed</span>
              Regulatory Source & Context
            </div>
            <div className="text-sm font-semibold text-[#131b2e]">{insight.newsSource}</div>
            {insight.newsDate && <div className="text-xs text-[#565e74]">Dated: {insight.newsDate}</div>}
          </div>
        )}

        {/* Firm Take (The Distinctive KASM & Co. Analysis) */}
        {insight.firmTake && (
          <div className="bg-gradient-to-br from-[#131b2e] to-[#1e293b] text-white p-8 rounded-2xl border-t-2 border-[#D4AF37] shadow-xl space-y-3 relative overflow-hidden">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#D4AF37]">
              <span className="material-symbols-outlined text-base">verified</span>
              KASM & Co. Strategic Firm Take
            </div>
            <p className="text-sm sm:text-base text-slate-100 italic leading-relaxed">
              "{insight.firmTake}"
            </p>
            <div className="text-xs text-slate-400 text-right pt-2 font-medium">
              — Senior Advisory Practice Panel
            </div>
          </div>
        )}

        {/* Key Implications Box */}
        {insight.keyImplications && insight.keyImplications.length > 0 && (
          <SurfaceCard className="p-6 sm:p-8 space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#00288e]">
              <span className="material-symbols-outlined text-base">fact_check</span>
              Key Actionable Implications for Leadership
            </div>
            <ul className="space-y-3 pt-1">
              {insight.keyImplications.map((imp, idx) => (
                <li key={idx} className="flex items-start gap-3 text-sm text-[#444653] leading-relaxed">
                  <span className="w-5 h-5 rounded-full bg-[#dae2fd] text-[#00288e] text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span>{imp}</span>
                </li>
              ))}
            </ul>
          </SurfaceCard>
        )}

        {/* Editorial Body Content */}
        <SurfaceCard className="editorial-content p-8 sm:p-12 whitespace-pre-line text-base text-[#444653] leading-relaxed">
          {insight.content}
        </SurfaceCard>

        {/* Tags */}
        <div className="flex flex-wrap items-center gap-2 pt-4">
          <span className="text-xs font-bold text-[#565e74] mr-2">Tagged with:</span>
          {insight.tags.map((tag) => (
            <Chip
              key={tag}
              label={`#${tag}`}
              size="small"
              className="bg-[#f4f2fc] text-[#00288e] font-medium text-xs hover:bg-[#dae2fd] cursor-pointer"
            />
          ))}
        </div>

        {/* Author Bio Box */}
        <SurfaceCard variant="stat" className="p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6">
          {insight.author.avatar ? (
            <img
              src={insight.author.avatar}
              alt={insight.author.name}
              className="w-20 h-20 rounded-full object-cover border-2 border-white shadow-md flex-shrink-0"
            />
          ) : (
            <div className="w-20 h-20 rounded-full bg-[#00288e] text-white text-2xl font-bold flex items-center justify-center flex-shrink-0 shadow-md">
              {insight.author.initials}
            </div>
          )}
          <div className="space-y-2 text-center sm:text-left flex-1">
            <div className="font-bold text-lg text-[#131b2e]">{insight.author.name}</div>
            <div className="text-xs font-semibold text-[#00288e]">{insight.author.role}</div>
            <p className="text-xs text-[#565e74] leading-relaxed">
              Practicing Chartered Accountant specializing in complex taxation, audit representations, and regulatory compliance at KASM & Co.
            </p>
            <div className="pt-2">
              <Button
                size="small"
                variant="contained"
                onClick={() => openConsultation(insight.category === 'GST' ? 'GST Filing & Indirect Tax' : 'Income Tax Advisory')}
                className="bg-[#00288e] text-white text-xs font-bold px-4 py-1.5 rounded-lg shadow-sm"
              >
                Schedule Direct Consultation
              </Button>
            </div>
          </div>
        </SurfaceCard>
      </div>

      {/* Related Insights Grid */}
      {(insightsPending || relatedInsights.length > 0) && (
        <section className="max-w-7xl mx-auto px-4 sm:px-8 pt-12 border-t border-[#e3e1eb]">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-2xl font-bold text-[#131b2e]">Related Financial Analysis</h3>
            <Link to="/insights" className="text-xs font-bold text-[#00288e] hover:underline">
              View All Insights →
            </Link>
          </div>
          {insightsPending ? (
            <InsightCardsSkeleton count={3} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {relatedInsights.map((rel) => (
                <InsightCard key={rel.id} insight={rel} />
              ))}
            </div>
          )}
        </section>
      )}

    </article>
  );
};
