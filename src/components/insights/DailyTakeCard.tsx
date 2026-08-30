import React from 'react';
import { Link } from 'react-router-dom';
import { Insight } from '../../types';

interface DailyTakeCardProps {
  insight: Insight;
}

export const DailyTakeCard: React.FC<DailyTakeCardProps> = ({ insight }) => {
  return (
    <div className="bg-white p-6 rounded-2xl border border-[#e3e1eb] luxury-card-shadow hover:border-[#00288e]/40 transition-all duration-200 flex flex-col justify-between group">
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="text-[10px] font-extrabold uppercase tracking-wider bg-[#dae2fd] text-[#00288e] px-2 py-0.5 rounded">
            {insight.category}
          </span>
          <span className="text-[11px] text-[#757785] font-medium">
            {new Date(insight.publishAt).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
            })}
          </span>
        </div>

        <h4 className="font-bold text-sm sm:text-base text-[#131b2e] group-hover:text-[#00288e] transition-colors line-clamp-2 mb-2">
          <Link to={`/insights/${insight.slug}`}>
            {insight.title}
          </Link>
        </h4>

        <p className="text-xs text-[#444653] line-clamp-3 leading-relaxed mb-4">
          {insight.summary}
        </p>
      </div>

      <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
        <span className="text-[11px] text-[#565e74] italic">
          By {insight.author.name}
        </span>
        <Link
          to={`/insights/${insight.slug}`}
          className="text-[#00288e] font-bold text-xs flex items-center gap-1 hover:underline"
        >
          Analysis <span className="material-symbols-outlined text-xs">arrow_forward</span>
        </Link>
      </div>
    </div>
  );
};
