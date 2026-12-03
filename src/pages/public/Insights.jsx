import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Box, Button, Card, IconButton, InputAdornment, Stack, Typography } from '@mui/material';
import {
  KasmBox,
  KasmIcon,
  KasmInput,
  KasmNoDataPresent,
  KasmPagination,
  KasmStack,
  KasmTypography,
} from '../../components/common/package';
import { useInsights } from '../../services/query/useInsights';
import { InsightCard } from '../../components/insights/InsightCard';
import { DailyTakeCard } from '../../components/insights/DailyTakeCard';
import { WeeklyMarketWrapCard } from '../../components/insights/WeeklyMarketWrapCard';
import { NewsletterSubscribeForm } from '../../components/common/NewsletterSubscribeForm';
import { InsightCategories } from '../../types';
import { FeaturedInsightSkeleton, InsightCardsSkeleton, InsightListSkeleton } from '../../components/ui/Skeleton';
import { resolveAuthor } from '../../utils/resolveAuthor';
import {
  PublicBand,
  PublicPage,
  marketingCardSx,
  publicGaps,
  publicHeaderSx,
} from '../../components/layout/publicRhythm';

const SORT_OPTIONS = [
  { id: 'newest', label: 'Latest' },
  { id: 'quick', label: 'Quick reads' },
];

export const Insights = () => {
  const { data: insights = [], isPending: insightsPending } = useInsights({ publishedOnly: true });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);
  const itemsPerPage = 6;

  const categories = ['All', ...InsightCategories];
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const hasActiveFilters = Boolean(normalizedQuery) || selectedCategory !== 'All';

  const featuredArticle = useMemo(
    () => insights.find((i) => i.featured) || insights[0],
    [insights]
  );
  const dailyTakes = useMemo(() => insights.filter((i) => i.isDailyTake), [insights]);

  const categoryCounts = useMemo(() => {
    const counts = { All: insights.length };
    for (const cat of InsightCategories) counts[cat] = 0;
    for (const item of insights) {
      if (item.category && counts[item.category] !== undefined) {
        counts[item.category] += 1;
      }
    }
    return counts;
  }, [insights]);

  const showFeatured = Boolean(featuredArticle && !hasActiveFilters);

  const filteredInsights = useMemo(() => {
    const list = insights.filter((i) => {
      if (showFeatured && i.id === featuredArticle?.id) return false;
      const matchesSearch =
        !normalizedQuery ||
        i.title.toLowerCase().includes(normalizedQuery) ||
        i.summary.toLowerCase().includes(normalizedQuery) ||
        (i.tags || []).some((t) => t.toLowerCase().includes(normalizedQuery)) ||
        (i.category || '').toLowerCase().includes(normalizedQuery);
      const matchesCategory = selectedCategory === 'All' || i.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });

    if (sortBy === 'quick') {
      return [...list].sort((a, b) => (a.readTimeMinutes || 0) - (b.readTimeMinutes || 0));
    }
    return [...list].sort((a, b) => new Date(b.publishAt) - new Date(a.publishAt));
  }, [insights, showFeatured, featuredArticle, normalizedQuery, selectedCategory, sortBy]);

  const totalPages = Math.ceil(filteredInsights.length / itemsPerPage) || 1;
  const displayedInsights = filteredInsights.slice((page - 1) * itemsPerPage, page * itemsPerPage);
  const featuredAuthor = resolveAuthor(featuredArticle?.author);

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSortBy('newest');
    setPage(1);
  };

  return (
    <PublicPage>
      <PublicBand bleed sx={publicHeaderSx}>
        <KasmStack spacing={2} sx={{ maxWidth: 800, mx: 'auto', textAlign: 'center' }}>
          <KasmStack
            direction="row"
            spacing={0.75}
            sx={{
              alignSelf: 'center',
              alignItems: 'center',
              px: 1.5,
              py: 0.5,
              borderRadius: 999,
              bgcolor: 'secondary.light',
              color: 'primary.main',
              fontSize: 12,
              fontWeight: 800,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            <KasmIcon name="book-open" size={14} />
            The Prestige Ledger
          </KasmStack>
          <KasmTypography
            component="h1"
            sx={{ fontSize: { xs: 36, sm: 48 }, fontWeight: 800, lineHeight: 1.15, letterSpacing: '-0.03em' }}
          >
            Financial Insights & Statutory Analysis
          </KasmTypography>
          <KasmTypography sx={{ fontSize: 16, color: 'text.secondary', lineHeight: 1.7, maxWidth: 640, mx: 'auto' }}>
            Practical regulatory analysis, direct tax judgments, and corporate finance frameworks authored by our senior
            chartered accountants.
          </KasmTypography>
        </KasmStack>
      </PublicBand>

      {/* Search, Sort & Category Filter Bar */}
      <KasmBox
        component="section"
        aria-label="Filter insights"
        sx={{
          ...marketingCardSx,
          p: { xs: 2, sm: 2.5 },
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
        }}
      >
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={1.5}
          sx={{ alignItems: { xs: 'stretch', md: 'center' }, justifyContent: 'space-between' }}
        >
          <KasmBox sx={{ flex: 1, maxWidth: { md: 520 } }}>
            <KasmInput
              id="insights-search-input"
              name="insights-search"
              fullWidth
              size="small"
              placeholder="Search by topic, tag, or statutory act (e.g. 88C, CBDT, DTAA)..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              startAdornment={<KasmIcon name="search" size={18} />}
              endAdornment={
                searchQuery ? (
                  <InputAdornment position="end">
                    <IconButton
                      size="small"
                      aria-label="Clear search"
                      onClick={() => {
                        setSearchQuery('');
                        setPage(1);
                      }}
                    >
                      <KasmIcon name="x" size={15} />
                    </IconButton>
                  </InputAdornment>
                ) : null
              }
            />
          </KasmBox>

          <Stack direction="row" spacing={1} sx={{ alignItems: 'center', justifyContent: { xs: 'space-between', md: 'flex-end' } }}>
            <Typography sx={{ fontSize: 12, fontWeight: 700, color: 'text.secondary', whiteSpace: 'nowrap' }}>
              Sort by:
            </Typography>
            <Stack
              direction="row"
              spacing={0.5}
              sx={{
                p: 0.5,
                borderRadius: 1.5,
                border: '1px solid',
                borderColor: 'divider',
                bgcolor: 'background.default',
              }}
            >
              {SORT_OPTIONS.map((opt) => {
                const active = sortBy === opt.id;
                return (
                  <Box
                    key={opt.id}
                    component="button"
                    type="button"
                    onClick={() => {
                      setSortBy(opt.id);
                      setPage(1);
                    }}
                    sx={{
                      px: 1.5,
                      py: 0.625,
                      borderRadius: 1,
                      border: 'none',
                      cursor: 'pointer',
                      fontSize: 12,
                      fontWeight: 700,
                      whiteSpace: 'nowrap',
                      bgcolor: active ? 'primary.main' : 'transparent',
                      color: active ? 'primary.contrastText' : 'text.secondary',
                      transition: 'background-color 0.15s ease, color 0.15s ease',
                      '&:hover': {
                        bgcolor: active ? 'primary.main' : 'action.hover',
                      },
                    }}
                  >
                    {opt.label}
                  </Box>
                );
              })}
            </Stack>
          </Stack>
        </Stack>

        <KasmBox
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            flexWrap: 'wrap',
          }}
        >
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            const count = categoryCounts[cat] ?? 0;
            return (
              <KasmBox
                key={cat}
                component="button"
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  setPage(1);
                }}
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 0.75,
                  px: 1.75,
                  py: 0.75,
                  borderRadius: 1.5,
                  fontSize: 12,
                  fontWeight: 700,
                  whiteSpace: 'nowrap',
                  cursor: 'pointer',
                  border: '1px solid',
                  borderColor: active ? 'primary.main' : 'divider',
                  bgcolor: active ? 'primary.main' : 'transparent',
                  color: active ? 'primary.contrastText' : 'text.secondary',
                  transition: 'background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease',
                  '&:hover': {
                    bgcolor: active ? 'primary.main' : 'action.hover',
                    borderColor: active ? 'primary.main' : 'text.disabled',
                  },
                }}
              >
                <span>{cat}</span>
                {!insightsPending && (
                  <Box
                    component="span"
                    sx={{
                      fontSize: 11,
                      fontWeight: 800,
                      px: 0.75,
                      py: 0.125,
                      borderRadius: 999,
                      bgcolor: active ? 'rgba(255,255,255,0.2)' : 'action.hover',
                      color: active ? 'primary.contrastText' : 'text.secondary',
                    }}
                  >
                    {count}
                  </Box>
                )}
              </KasmBox>
            );
          })}

          {hasActiveFilters && (
            <Button
              size="small"
              variant="text"
              onClick={handleResetFilters}
              startIcon={<KasmIcon name="rotate-ccw" size={14} />}
              sx={{
                ml: 'auto',
                borderRadius: '4px',
                fontSize: 12,
                fontWeight: 700,
                textTransform: 'none',
                whiteSpace: 'nowrap',
              }}
            >
              Reset filters
            </Button>
          )}
        </KasmBox>
      </KasmBox>

      {insightsPending && !hasActiveFilters && (
        <KasmBox component="section">
          <FeaturedInsightSkeleton />
        </KasmBox>
      )}

      {showFeatured && (
        <KasmBox component="section">
          <Card
            elevation={0}
            sx={{
              ...marketingCardSx,
              borderRadius: 2.5,
              overflow: 'hidden',
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', lg: '7fr 5fr' },
              '&:hover': {
                borderColor: (theme) =>
                  theme.palette.mode === 'dark' ? 'rgba(142, 162, 232, 0.4)' : 'rgba(0, 40, 142, 0.28)',
              },
            }}
          >
            <KasmBox
              component={Link}
              to={`/insights/${featuredArticle.slug}`}
              sx={{
                display: 'block',
                position: 'relative',
                aspectRatio: { xs: '16 / 10', lg: 'auto' },
                minHeight: { lg: 300 },
                overflow: 'hidden',
                bgcolor: 'action.hover',
              }}
            >
              <KasmBox
                component="img"
                src={featuredArticle.featuredImage}
                alt={featuredArticle.title}
                sx={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  display: 'block',
                  transition: 'transform 0.5s ease',
                  '&:hover': { transform: 'scale(1.03)' },
                }}
              />
              <KasmBox sx={{ position: 'absolute', top: 16, left: 16 }}>
                <KasmTypography
                  sx={{
                    bgcolor: 'primary.main',
                    color: 'primary.contrastText',
                    fontSize: 11,
                    fontWeight: 800,
                    px: 1.5,
                    py: 0.5,
                    borderRadius: 1,
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                  }}
                >
                  Featured Insight
                </KasmTypography>
              </KasmBox>
            </KasmBox>

            <KasmStack
              spacing={2.5}
              sx={{
                p: { xs: 3, sm: 4.5 },
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                height: '100%',
              }}
            >
              <KasmStack spacing={1.5}>
                <KasmStack
                  direction="row"
                  spacing={1.25}
                  sx={{ alignItems: 'center', flexWrap: 'wrap', fontSize: 12, color: 'text.secondary', fontWeight: 700 }}
                >
                  <KasmTypography sx={{ fontSize: 12, fontWeight: 800, color: 'primary.main', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    {featuredArticle.category}
                  </KasmTypography>
                  <KasmTypography component="span">•</KasmTypography>
                  <KasmTypography sx={{ fontSize: 12 }}>{featuredArticle.readTimeMinutes} min read</KasmTypography>
                  <KasmTypography component="span">•</KasmTypography>
                  <KasmTypography sx={{ fontSize: 12 }}>
                    {new Date(featuredArticle.publishAt).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </KasmTypography>
                </KasmStack>

                <KasmTypography component="h2" sx={{ fontSize: { xs: 22, sm: 26 }, fontWeight: 800, lineHeight: 1.3 }}>
                  <KasmBox
                    component={Link}
                    to={`/insights/${featuredArticle.slug}`}
                    sx={{ color: 'inherit', textDecoration: 'none', '&:hover': { color: 'primary.main' } }}
                  >
                    {featuredArticle.title}
                  </KasmBox>
                </KasmTypography>

                <KasmTypography
                  sx={{
                    fontSize: 14,
                    color: 'text.secondary',
                    lineHeight: 1.7,
                    display: '-webkit-box',
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}
                >
                  {featuredArticle.summary}
                </KasmTypography>

                {featuredArticle.tags?.length > 0 && (
                  <Stack direction="row" spacing={0.75} sx={{ flexWrap: 'wrap', gap: 0.75, pt: 0.5 }}>
                    {featuredArticle.tags.slice(0, 3).map((tag) => (
                      <Box
                        key={tag}
                        component="button"
                        type="button"
                        onClick={() => {
                          setSearchQuery(tag);
                          setPage(1);
                        }}
                        sx={{
                          px: 1.25,
                          py: 0.375,
                          borderRadius: 1,
                          border: '1px solid',
                          borderColor: 'divider',
                          bgcolor: 'transparent',
                          color: 'text.secondary',
                          fontSize: 11,
                          fontWeight: 700,
                          cursor: 'pointer',
                          '&:hover': {
                            borderColor: 'primary.main',
                            color: 'primary.main',
                          },
                        }}
                      >
                        #{tag}
                      </Box>
                    ))}
                  </Stack>
                )}
              </KasmStack>

              <KasmBox
                sx={{
                  mt: 'auto',
                  pt: 2,
                  borderTop: 1,
                  borderColor: 'divider',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 2,
                  flexWrap: 'wrap',
                }}
              >
                <KasmStack direction="row" spacing={1.5} sx={{ alignItems: 'center', minWidth: 0 }}>
                  <KasmBox
                    sx={{
                      width: 34,
                      height: 34,
                      borderRadius: '50%',
                      bgcolor: 'secondary.light',
                      color: 'primary.main',
                      fontSize: 12,
                      fontWeight: 800,
                      display: 'grid',
                      placeItems: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {featuredAuthor.initials}
                  </KasmBox>
                  <KasmBox sx={{ minWidth: 0 }}>
                    <KasmTypography sx={{ fontSize: 12, fontWeight: 800 }}>{featuredAuthor.name}</KasmTypography>
                    {featuredAuthor.role ? (
                      <KasmTypography sx={{ fontSize: 11, color: 'text.secondary' }}>{featuredAuthor.role}</KasmTypography>
                    ) : null}
                  </KasmBox>
                </KasmStack>

                <Button
                  size="small"
                  variant="contained"
                  disableElevation
                  component={Link}
                  to={`/insights/${featuredArticle.slug}`}
                  endIcon={<KasmIcon name="arrow-right" size={14} />}
                  sx={{
                    borderRadius: '4px',
                    px: 2.5,
                    py: 1,
                    height: 'auto',
                    fontWeight: 700,
                    fontSize: 13,
                    whiteSpace: 'nowrap',
                  }}
                >
                  Read Full Analysis
                </Button>
              </KasmBox>
            </KasmStack>
          </Card>
        </KasmBox>
      )}

      <KasmBox component="section">
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={1}
          sx={{ alignItems: { xs: 'flex-start', sm: 'baseline' }, justifyContent: 'space-between', mb: publicGaps.cardGrid }}
        >
          <KasmTypography component="h3" sx={{ fontSize: 20, fontWeight: 800, lineHeight: 1.3 }}>
            {selectedCategory === 'All'
              ? showFeatured
                ? 'More Publications'
                : 'All Publications'
              : `${selectedCategory} Articles`}
          </KasmTypography>
          <Typography sx={{ fontSize: 13, fontWeight: 600, color: 'text.secondary' }}>
            {filteredInsights.length} {filteredInsights.length === 1 ? 'article' : 'articles'}
            {normalizedQuery ? ` matching "${searchQuery.trim()}"` : ''}
          </Typography>
        </Stack>

        {insightsPending ? (
          <InsightCardsSkeleton count={6} />
        ) : (
          <KasmBox
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '1fr 1fr', lg: 'repeat(3, 1fr)' },
              gap: publicGaps.insightGrid,
            }}
          >
            {displayedInsights.map((insight) => (
              <InsightCard key={insight.id} insight={insight} />
            ))}
          </KasmBox>
        )}

        {!insightsPending && filteredInsights.length === 0 && (
          <KasmBox
            sx={{
              ...marketingCardSx,
              p: { xs: 4, sm: 5 },
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 2,
            }}
          >
            <KasmNoDataPresent
              message="No articles match your current search or category filter."
              variant="iconWithText"
              height="auto"
            />
            {hasActiveFilters && (
              <Button
                variant="outlined"
                size="small"
                onClick={handleResetFilters}
                sx={{ borderRadius: '4px', px: 2.5, py: 1, fontWeight: 700, textTransform: 'none' }}
              >
                Show all articles
              </Button>
            )}
          </KasmBox>
        )}

        {totalPages > 1 && (
          <KasmBox sx={{ display: 'flex', justifyContent: 'center', pt: 3 }}>
            <KasmPagination
              page={page}
              count={totalPages}
              pageSize={itemsPerPage}
              totalItems={filteredInsights.length}
              showPageSizeSelector={false}
              onPageChange={(_event, value) => {
                setPage(value);
                window.scrollTo({ top: 400, behavior: 'smooth' });
              }}
              ariaLabel="Insights pagination"
            />
          </KasmBox>
        )}
      </KasmBox>

      <KasmBox
        component="section"
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: '7fr 5fr' },
          gap: publicGaps.insightGrid,
          alignItems: 'stretch',
        }}
      >
        <KasmStack spacing={2}>
          <KasmStack spacing={0.5}>
            <KasmStack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
              <KasmBox sx={{ color: 'warning.main', display: 'inline-flex' }}>
                <KasmIcon name="zap" size={20} />
              </KasmBox>
              <KasmTypography component="h3" sx={{ fontWeight: 800, lineHeight: 1.3, fontSize: 20 }}>
                Daily Financial Takes
              </KasmTypography>
            </KasmStack>
            <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>
              Concise partner commentary on breaking circulars, rulings, and market shifts.
            </Typography>
          </KasmStack>
          {insightsPending ? (
            <InsightListSkeleton />
          ) : dailyTakes.length > 0 ? (
            <KasmStack spacing={2}>
              {dailyTakes.map((take) => (
                <DailyTakeCard key={take.id} insight={take} />
              ))}
            </KasmStack>
          ) : (
            <KasmBox sx={{ ...marketingCardSx, p: 3 }}>
              <Typography sx={{ fontSize: 13, color: 'text.secondary' }}>
                No daily takes published yet. Check back soon for quick regulatory briefs.
              </Typography>
            </KasmBox>
          )}
        </KasmStack>
        <KasmBox sx={{ display: 'flex', flexDirection: 'column' }}>
          <WeeklyMarketWrapCard />
        </KasmBox>
      </KasmBox>

      <KasmBox component="section" sx={{ maxWidth: 896, mx: 'auto', width: '100%' }}>
        <NewsletterSubscribeForm variant="card" source="Insights Hub Bottom Banner" />
      </KasmBox>
    </PublicPage>
  );
};
