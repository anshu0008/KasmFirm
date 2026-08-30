import React from 'react';
import { Link } from 'react-router-dom';
import { Insight } from '../../types';

interface InsightCardProps {
  insight: Insight;
}

export const InsightCard: React.FC<InsightCardProps> = ({ insight }) => {
  return (
    <article className="bg-white rounded-2xl border border-[#e3e1eb] overflow-hidden luxury-card-shadow luxury-card-shadow-hover transition-all duration-300 flex flex-col group">
      {/* Image Header */}
      <Link to={`/insights/${insight.slug}`} className="block relative aspect-[16/9] overflow-hidden bg-slate-100">
        <img
          src={insight.featuredImage}
          alt={insight.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute top-3 left-3">
          <span className="inline-block bg-[#00288e] text-white text-[11px] font-bold px-2.5 py-1 rounded shadow-md uppercase tracking-wider">
            {insight.category}
          </span>
        </div>
      </Link>

      {/* Content */}
      <div className="p-6 flex-1 flex flex-col justify-between">
        <div>
          {/* Metadata */}
          <div className="flex items-center gap-3 text-xs text-[#565e74] mb-2.5 font-medium">
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined text-sm">schedule</span>
              {insight.readTimeMinutes} min read
            </span>
            <span>•</span>
            <span>
              {new Date(insight.publishAt).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </span>
          </div>

          {/* Title */}
          <h3 className="text-lg font-bold text-[#131b2e] leading-snug group-hover:text-[#00288e] transition-colors line-clamp-2 mb-2">
            <Link to={`/insights/${insight.slug}`}>
              {insight.title}
            </Link>
          </h3>

          {/* Summary */}
          <p className="text-xs sm:text-sm text-[#444653] line-clamp-3 leading-relaxed mb-4">
            {insight.summary}
          </p>
        </div>

        {/* Author Footer */}
        <div className="pt-4 border-t border-[#f4f2fc] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {insight.author.avatar ? (
              <img
                src={insight.author.avatar}
                alt={insight.author.name}
                className="w-7 h-7 rounded-full object-cover border border-slate-200"
              />
            ) : (
              <div className="w-7 h-7 rounded-full bg-[#dae2fd] text-[#00288e] text-xs font-bold flex items-center justify-center">
                {insight.author.initials}
              </div>
            )}
            <div>
              <div className="text-xs font-bold text-[#131b2e]">{insight.author.name}</div>
              <div className="text-[10px] text-[#757785]">{insight.author.role}</div>
            </div>
          </div>

          <Link
            to={`/insights/${insight.slug}`}
            className="text-[#00288e] hover:text-[#1e40af] text-xs font-bold inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform"
          >
            <span>Read Take</span>
            <span className="material-symbols-outlined text-sm">arrow_forward</span>
          </Link>
        </div>
      </div>
    </article>
  );
};
