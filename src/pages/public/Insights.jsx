import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { TextField, Pagination } from '@mui/material';
import { useInsights } from '../../services/query/useInsights';
import { InsightCard } from '../../components/insights/InsightCard';
import { DailyTakeCard } from '../../components/insights/DailyTakeCard';
import { WeeklyMarketWrapCard } from '../../components/insights/WeeklyMarketWrapCard';
import { NewsletterSubscribeForm } from '../../components/common/NewsletterSubscribeForm';
import { InsightCategories } from '../../types';
import { FeaturedInsightSkeleton, InsightCardsSkeleton, InsightListSkeleton } from '../../components/ui/Skeleton';

export const Insights = () => {
  const { data: insights = [], isPending: insightsPending } = useInsights({ publishedOnly: true });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [page, setPage] = useState(1);
  const itemsPerPage = 6;

  const categories = ['All', ...InsightCategories];

  const featuredArticle = insights.find((i) => i.featured) || insights[0];
  const dailyTakes = insights.filter((i) => i.isDailyTake);

  const filteredInsights = insights.filter((i) => {
    const matchesSearch =
      i.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      i.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      i.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory = selectedCategory === 'All' || i.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const totalPages = Math.ceil(filteredInsights.length / itemsPerPage);
  const displayedInsights = filteredInsights.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  return (
    <div className="pb-20 space-y-16">
      {/* Page Header */}
      <section className="bg-gradient-to-b from-[#f4f2fc] to-[#fbf8ff] py-14 border-b border-[#e3e1eb]">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 text-center space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#dae2fd] text-[#00288e] text-xs font-bold uppercase tracking-wider">
            <span className="material-symbols-outlined text-sm">auto_stories</span>
            The Prestige Ledger
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold text-[#131b2e] tracking-tight">
            Financial Insights & Statutory Analysis
          </h1>
          <p className="text-base text-[#444653] leading-relaxed max-w-2xl mx-auto">
            Practical regulatory analysis, direct tax judgments, and corporate finance frameworks authored by our senior chartered accountants.
          </p>

          {/* Search bar */}
          <div className="max-w-xl mx-auto pt-4">
            <TextField
              id="insights-search-input"
              fullWidth
              size="small"
              placeholder="Search by topic, tag, or statutory act (e.g. 88C, CBDT, DTAA)..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              slotProps={{
                input: {
                  startAdornment: (
                    <span className="material-symbols-outlined text-slate-400 mr-2 text-lg">search</span>
                  ),
                },
              }}
              className="bg-white"
            />
          </div>
        </div>
      </section>

      {/* Category Pills Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => {
                  setSelectedCategory(cat);
                  setPage(1);
                }}
                className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  active
                    ? 'bg-[#00288e] text-white shadow-sm'
                    : 'bg-white text-[#444653] border border-[#e3e1eb] hover:bg-[#f4f2fc]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Hero Featured Article (Shown when no active filters) */}
      {insightsPending && selectedCategory === 'All' && !searchQuery && (
        <section className="max-w-7xl mx-auto px-4 sm:px-8">
          <FeaturedInsightSkeleton />
        </section>
      )}

      {featuredArticle && selectedCategory === 'All' && !searchQuery && (
        <section className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="bg-white rounded-3xl border border-[#e3e1eb] overflow-hidden luxury-card-shadow grid grid-cols-1 lg:grid-cols-12 gap-0 group">
            <div className="lg:col-span-7 relative aspect-[16/10] lg:aspect-auto overflow-hidden bg-slate-100 min-h-[280px]">
              <img
                src={featuredArticle.featuredImage}
                alt={featuredArticle.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute top-4 left-4">
                <span className="bg-[#00288e] text-white text-xs font-bold px-3 py-1 rounded shadow-md uppercase tracking-wider">
                  Featured Insight
                </span>
              </div>
            </div>

            <div className="lg:col-span-5 p-8 sm:p-12 flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-xs text-[#565e74] font-semibold">
                  <span className="text-[#00288e] uppercase tracking-wider">{featuredArticle.category}</span>
                  <span>•</span>
                  <span>{featuredArticle.readTimeMinutes} min read</span>
                  <span>•</span>
                  <span>
                    {new Date(featuredArticle.publishAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                </div>

                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#131b2e] leading-snug group-hover:text-[#00288e] transition-colors">
                  <Link to={`/insights/${featuredArticle.slug}`}>
                    {featuredArticle.title}
                  </Link>
                </h2>

                <p className="text-sm text-[#444653] leading-relaxed line-clamp-4">
                  {featuredArticle.summary}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#dae2fd] text-[#00288e] text-xs font-bold flex items-center justify-center">
                    {featuredArticle.author.initials}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#131b2e]">{featuredArticle.author.name}</div>
                    <div className="text-[10px] text-[#757785]">{featuredArticle.author.role}</div>
                  </div>
                </div>

                <Link
                  to={`/insights/${featuredArticle.slug}`}
                  className="bg-[#00288e] hover:bg-[#1e40af] text-white text-xs font-bold px-4 py-2 rounded-lg shadow-sm flex items-center gap-1"
                >
                  <span>Read Full Analysis</span>
                  <span className="material-symbols-outlined text-sm">arrow_forward</span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Main Articles Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 space-y-8">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-bold text-[#131b2e]">
            {selectedCategory === 'All' ? 'All Publications' : `${selectedCategory} Articles`} ({filteredInsights.length})
          </h3>
        </div>

        {insightsPending ? (
          <InsightCardsSkeleton count={6} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {displayedInsights.map((insight) => (
              <InsightCard key={insight.id} insight={insight} />
            ))}
          </div>
        )}

        {!insightsPending && filteredInsights.length === 0 && (
          <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-slate-300">
            <span className="material-symbols-outlined text-4xl text-slate-400">search_off</span>
            <p className="text-sm font-semibold text-[#131b2e] mt-2">No articles match your search criteria.</p>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center pt-6">
            <Pagination
              count={totalPages}
              page={page}
              onChange={(_, value) => {
                setPage(value);
                window.scrollTo({ top: 400, behavior: 'smooth' });
              }}
              color="primary"
            />
          </div>
        )}
      </section>

      {/* Daily Takes & Weekly Market Wrap Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Daily Takes */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-amber-500">bolt</span>
              <h3 className="font-bold text-xl text-[#131b2e]">Daily Financial Takes</h3>
            </div>
            {insightsPending ? (
              <InsightListSkeleton />
            ) : (
              <div className="space-y-4">
                {dailyTakes.map((take) => (
                  <DailyTakeCard key={take.id} insight={take} />
                ))}
              </div>
            )}
          </div>

          {/* Weekly PDF Brief */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <WeeklyMarketWrapCard />
          </div>
        </div>
      </section>

      {/* Newsletter Subscribe Banner */}
      <section className="max-w-4xl mx-auto px-4 sm:px-8">
        <NewsletterSubscribeForm variant="card" source="Insights Hub Bottom Banner" />
      </section>
    </div>
  );
};
