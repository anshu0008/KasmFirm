import React, { useEffect, useState } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { Box, Button, Card, Stack, Typography } from '@mui/material';
import {
  KasmBox,
  KasmChip,
  KasmIcon,
  KasmStack,
  KasmTypography,
} from '../../components/common/package';
import { useInsight, useInsights } from '../../services/query/useInsights';
import { InsightCard } from '../../components/insights/InsightCard';
import { useConsultationModal } from '../../context/ConsultationModalContext';
import { InsightCardsSkeleton, InsightDetailSkeleton } from '../../components/ui/Skeleton';
import { resolveAuthor } from '../../utils/resolveAuthor';
import {
  GoldEyebrow,
  PublicBand,
  PublicPage,
  marketingCardSx,
  publicGaps,
  publicHeaderSx,
} from '../../components/layout/publicRhythm';

export const InsightDetail = () => {
  const { slug } = useParams();
  const { data: insight, isPending: insightPending } = useInsight(slug);
  const { data: insights = [], isPending: insightsPending } = useInsights({ publishedOnly: true });
  const { openConsultation } = useConsultationModal();
  const [copied, setCopied] = useState(false);
  const [readProgress, setReadProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setReadProgress(0);
        return;
      }
      setReadProgress(Math.min(100, Math.max(0, Math.round((scrollTop / docHeight) * 100))));
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [slug]);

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

  const consultTopic =
    insight?.category === 'GST' ? 'GST Filing & Indirect Tax' : 'Income Tax Advisory';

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

  const author = resolveAuthor(insight.author);
  const formattedDate = new Date(insight.publishAt).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const quickJumpSections = [
    (insight.newsSource || insight.sourceUrl) && { id: 'section-source', label: 'Regulatory Source' },
    insight.firmTake && { id: 'section-firm-take', label: 'Strategic Firm Take' },
    insight.keyImplications?.length > 0 && { id: 'section-implications', label: 'Key Implications' },
    { id: 'section-analysis', label: 'Full Analysis' },
  ].filter(Boolean);

  return (
    <PublicPage>
      {/* Reading progress indicator */}
      <Box
        aria-hidden="true"
        sx={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          height: 3,
          zIndex: 1300,
          bgcolor: 'transparent',
          pointerEvents: 'none',
        }}
      >
        <Box
          sx={{
            height: '100%',
            width: `${readProgress}%`,
            bgcolor: 'primary.main',
            transition: 'width 0.1s linear',
          }}
        />
      </Box>

      <PublicBand bleed sx={{ ...publicHeaderSx, textAlign: 'left', py: { xs: 5, sm: 6 } }}>
        <KasmStack spacing={2.5} sx={{ maxWidth: 1120, mx: 'auto' }}>
          <Stack
            direction="row"
            spacing={1}
            sx={{ alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1.5 }}
          >
            <KasmStack direction="row" spacing={1} sx={{ alignItems: 'center', fontSize: 12, fontWeight: 600, color: 'text.secondary' }}>
              <KasmTypography component={Link} to="/" sx={{ fontSize: 12, fontWeight: 600, color: 'inherit', textDecoration: 'none', '&:hover': { color: 'primary.main' } }}>
                Home
              </KasmTypography>
              <span>/</span>
              <KasmTypography component={Link} to="/insights" sx={{ fontSize: 12, fontWeight: 600, color: 'inherit', textDecoration: 'none', '&:hover': { color: 'primary.main' } }}>
                Insights
              </KasmTypography>
              <span>/</span>
              <KasmTypography component="span" sx={{ fontSize: 12, fontWeight: 700, color: 'primary.main' }}>
                {insight.category}
              </KasmTypography>
            </KasmStack>

            <Typography
              component={Link}
              to="/insights"
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.5,
                fontSize: 12,
                fontWeight: 700,
                color: 'text.secondary',
                textDecoration: 'none',
                '&:hover': { color: 'primary.main' },
              }}
            >
              <KasmIcon name="arrow-left" size={14} />
              All Insights
            </Typography>
          </Stack>

          <KasmStack spacing={1.75} sx={{ maxWidth: 840 }}>
            <KasmStack direction="row" spacing={1.25} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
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
                {insight.category}
              </KasmTypography>
              <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center', color: 'text.secondary' }}>
                <KasmIcon name="clock" size={13} />
                <KasmTypography sx={{ fontSize: 12, fontWeight: 600, color: 'text.secondary' }}>
                  {insight.readTimeMinutes} min read
                </KasmTypography>
              </Stack>
              <KasmTypography component="span" sx={{ color: 'text.disabled' }}>
                •
              </KasmTypography>
              <KasmTypography sx={{ fontSize: 12, fontWeight: 500, color: 'text.secondary' }}>
                {formattedDate}
              </KasmTypography>
            </KasmStack>

            <KasmTypography
              component="h1"
              sx={{ fontSize: { xs: 28, sm: 38, lg: 44 }, fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.18 }}
            >
              {insight.title}
            </KasmTypography>

            <KasmTypography sx={{ fontSize: { xs: 15, sm: 17 }, color: 'text.secondary', lineHeight: 1.7 }}>
              {insight.summary}
            </KasmTypography>
          </KasmStack>

          <KasmBox
            sx={{
              pt: 2.5,
              borderTop: 1,
              borderColor: 'divider',
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              alignItems: { xs: 'flex-start', sm: 'center' },
              justifyContent: 'space-between',
              gap: 2,
            }}
          >
            <KasmStack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
              {author.avatar ? (
                <KasmBox
                  component="img"
                  src={author.avatar}
                  alt={author.name}
                  sx={{ width: 44, height: 44, borderRadius: '50%', objectFit: 'cover', border: 1, borderColor: 'divider' }}
                />
              ) : (
                <KasmBox
                  sx={{
                    width: 44,
                    height: 44,
                    borderRadius: '50%',
                    bgcolor: 'secondary.light',
                    color: 'primary.main',
                    fontWeight: 800,
                    fontSize: 14,
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  {author.initials}
                </KasmBox>
              )}
              <KasmBox>
                <KasmTypography sx={{ fontWeight: 800, fontSize: 14 }}>{author.name}</KasmTypography>
                <KasmTypography sx={{ fontSize: 12, color: 'text.secondary' }}>
                  {author.role ? `${author.role} • ` : ''}KASM & Co.
                </KasmTypography>
              </KasmBox>
            </KasmStack>

            <KasmStack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
              <Button
                size="small"
                variant="outlined"
                onClick={handleShare}
                startIcon={<KasmIcon name={copied ? 'check' : 'share-2'} size={14} />}
                sx={{ borderRadius: '4px', px: 2, py: 0.9, height: 'auto', fontWeight: 700, fontSize: 12, whiteSpace: 'nowrap' }}
              >
                {copied ? 'Link Copied' : 'Share Article'}
              </Button>
              <Button
                size="small"
                variant="contained"
                disableElevation
                onClick={() => openConsultation(consultTopic)}
                sx={{ borderRadius: '4px', px: 2, py: 0.9, height: 'auto', fontWeight: 700, fontSize: 12, whiteSpace: 'nowrap' }}
              >
                Consult on this Topic
              </Button>
            </KasmStack>
          </KasmBox>
        </KasmStack>
      </PublicBand>

      {/* Main 2-column reading layout */}
      <KasmBox
        sx={{
          maxWidth: 1120,
          mx: 'auto',
          width: '100%',
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1fr) 310px' },
          gap: { xs: 4, lg: 5 },
          alignItems: 'start',
        }}
      >
        {/* Left: Article Content Column */}
        <KasmStack spacing={4} sx={{ minWidth: 0 }}>
          {insight.featuredImage && (
            <KasmBox
              sx={{
                borderRadius: 2,
                overflow: 'hidden',
                border: 1,
                borderColor: 'divider',
                aspectRatio: '16 / 9',
                bgcolor: 'action.hover',
              }}
            >
              <KasmBox
                component="img"
                src={insight.featuredImage}
                alt={insight.title}
                sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              />
            </KasmBox>
          )}

          {(insight.newsSource || insight.sourceUrl) && (
            <KasmBox
              id="section-source"
              sx={{
                ...marketingCardSx,
                p: 3,
                borderLeft: '4px solid',
                borderLeftColor: 'primary.main',
                scrollMarginTop: '96px',
              }}
            >
              <KasmStack direction="row" spacing={0.75} sx={{ alignItems: 'center', color: 'primary.main', mb: 0.75 }}>
                <KasmIcon name="rss" size={16} />
                <KasmTypography sx={{ fontSize: 12, fontWeight: 800, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                  Regulatory Source & Context
                </KasmTypography>
              </KasmStack>
              {insight.newsSource && (
                <KasmTypography sx={{ fontSize: 14, fontWeight: 700 }}>{insight.newsSource}</KasmTypography>
              )}
              {insight.newsDate ? (
                <KasmTypography sx={{ fontSize: 12, color: 'text.secondary', mt: 0.25 }}>
                  Dated: {insight.newsDate}
                </KasmTypography>
              ) : null}
              {insight.sourceUrl ? (
                <KasmTypography
                  component="a"
                  href={insight.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 0.5,
                    mt: 1.25,
                    fontSize: 13,
                    fontWeight: 700,
                    color: 'primary.main',
                    textDecoration: 'none',
                    '&:hover': { textDecoration: 'underline' },
                  }}
                >
                  <KasmIcon name="external-link" size={14} />
                  Read Official Reference
                </KasmTypography>
              ) : null}
            </KasmBox>
          )}

          {insight.firmTake && (
            <KasmBox
              id="section-firm-take"
              sx={{
                bgcolor: '#131b2e',
                color: 'common.white',
                p: { xs: 3, sm: 4 },
                borderRadius: 2,
                border: '1px solid rgba(51, 65, 85, 0.9)',
                borderTop: '3px solid #D4AF37',
                scrollMarginTop: '96px',
              }}
            >
              <GoldEyebrow icon="badge-check" sx={{ mb: 1.5 }}>
                KASM & Co. Strategic Firm Take
              </GoldEyebrow>
              <KasmTypography
                sx={{ fontSize: { xs: 15, sm: 16 }, color: '#f1f5f9', fontStyle: 'italic', lineHeight: 1.75 }}
              >
                &quot;{insight.firmTake}&quot;
              </KasmTypography>
              <KasmTypography sx={{ fontSize: 12, color: '#94a3b8', textAlign: 'right', pt: 1.5, fontWeight: 600 }}>
                — Senior Advisory Practice Panel
              </KasmTypography>
            </KasmBox>
          )}

          {insight.keyImplications && insight.keyImplications.length > 0 && (
            <Card
              id="section-implications"
              elevation={0}
              sx={{ ...marketingCardSx, p: { xs: 3, sm: 3.5 }, scrollMarginTop: '96px' }}
            >
              <KasmStack direction="row" spacing={1} sx={{ alignItems: 'center', color: 'primary.main', mb: 2 }}>
                <KasmIcon name="list-checks" size={16} />
                <KasmTypography sx={{ fontSize: 12, fontWeight: 800, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                  Key Actionable Implications for Leadership
                </KasmTypography>
              </KasmStack>
              <KasmStack component="ul" spacing={1.5} sx={{ listStyle: 'none', m: 0, p: 0 }}>
                {insight.keyImplications.map((imp, idx) => (
                  <KasmStack component="li" key={imp} direction="row" spacing={1.5} sx={{ alignItems: 'flex-start' }}>
                    <KasmBox
                      sx={{
                        width: 22,
                        height: 22,
                        borderRadius: '50%',
                        bgcolor: 'secondary.light',
                        color: 'primary.main',
                        fontSize: 11,
                        fontWeight: 800,
                        display: 'grid',
                        placeItems: 'center',
                        flexShrink: 0,
                        mt: '2px',
                      }}
                    >
                      {idx + 1}
                    </KasmBox>
                    <KasmTypography sx={{ fontSize: 14, color: 'text.secondary', lineHeight: 1.7 }}>{imp}</KasmTypography>
                  </KasmStack>
                ))}
              </KasmStack>
            </Card>
          )}

          <Card
            id="section-analysis"
            elevation={0}
            sx={{
              ...marketingCardSx,
              p: { xs: 3, sm: 4.5 },
              scrollMarginTop: '96px',
            }}
          >
            <Typography
              component="div"
              sx={{
                whiteSpace: 'pre-line',
                fontSize: { xs: 15, sm: 16 },
                color: 'text.primary',
                lineHeight: 1.85,
              }}
            >
              {insight.content}
            </Typography>
          </Card>

          {insight.tags?.length > 0 && (
            <KasmStack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
              <KasmTypography sx={{ fontSize: 12, fontWeight: 800, color: 'text.secondary', mr: 0.5 }}>
                Tagged with:
              </KasmTypography>
              {insight.tags.map((tag) => (
                <KasmChip key={tag} label={`#${tag}`} size="small" color="primary" variant="bordered" />
              ))}
            </KasmStack>
          )}
        </KasmStack>

        {/* Right: Sticky Reading Companion Sidebar (lg and above) */}
        <Stack
          spacing={2.5}
          sx={{
            display: { xs: 'none', lg: 'flex' },
            position: 'sticky',
            top: 96,
          }}
        >
          <Card elevation={0} sx={{ ...marketingCardSx, p: 2.5 }}>
            <Typography
              sx={{
                fontSize: 11,
                fontWeight: 800,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: 'text.secondary',
                mb: 1.5,
              }}
            >
              On this page
            </Typography>
            <Stack spacing={0.5} component="nav" aria-label="Article sections">
              {quickJumpSections.map((section) => (
                <Typography
                  key={section.id}
                  component="a"
                  href={`#${section.id}`}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    py: 0.75,
                    px: 1.25,
                    borderRadius: 1,
                    fontSize: 13,
                    fontWeight: 600,
                    color: 'text.secondary',
                    textDecoration: 'none',
                    '&:hover': {
                      bgcolor: 'action.hover',
                      color: 'primary.main',
                    },
                  }}
                >
                  <Box
                    component="span"
                    sx={{ width: 5, height: 5, borderRadius: '50%', bgcolor: 'primary.main', flexShrink: 0 }}
                  />
                  {section.label}
                </Typography>
              ))}
            </Stack>
          </Card>

          <Card elevation={0} sx={{ ...marketingCardSx, p: 2.5 }}>
            <Typography sx={{ fontSize: 15, fontWeight: 800, mb: 0.75 }}>
              Need guidance on this topic?
            </Typography>
            <Typography sx={{ fontSize: 13, color: 'text.secondary', lineHeight: 1.65, mb: 2 }}>
              Speak directly with our {insight.category} practice leads for tailored statutory advice.
            </Typography>
            <Stack spacing={1}>
              <Button
                fullWidth
                size="small"
                variant="contained"
                disableElevation
                onClick={() => openConsultation(consultTopic)}
                sx={{ borderRadius: '4px', py: 1.1, fontWeight: 700, fontSize: 13 }}
              >
                Book a Consultation
              </Button>
              <Button
                fullWidth
                size="small"
                variant="outlined"
                onClick={handleShare}
                startIcon={<KasmIcon name={copied ? 'check' : 'share-2'} size={14} />}
                sx={{ borderRadius: '4px', py: 1, fontWeight: 700, fontSize: 12 }}
              >
                {copied ? 'Link Copied' : 'Copy Article Link'}
              </Button>
            </Stack>
          </Card>
        </Stack>
      </KasmBox>

      {(insightsPending || relatedInsights.length > 0) && (
        <KasmBox component="section" sx={{ pt: 3, borderTop: 1, borderColor: 'divider' }}>
          <KasmBox sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: publicGaps.insightGrid }}>
            <KasmTypography component="h3" sx={{ lineHeight: 1.25, fontSize: 24, fontWeight: 800 }}>
              Related Financial Analysis
            </KasmTypography>
            <KasmTypography
              component={Link}
              to="/insights"
              sx={{ fontSize: 12, fontWeight: 800, color: 'primary.main', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
            >
              View All Insights →
            </KasmTypography>
          </KasmBox>
          {insightsPending ? (
            <InsightCardsSkeleton count={3} />
          ) : (
            <KasmBox
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
                gap: publicGaps.insightGrid,
              }}
            >
              {relatedInsights.map((rel) => (
                <InsightCard key={rel.id} insight={rel} />
              ))}
            </KasmBox>
          )}
        </KasmBox>
      )}
    </PublicPage>
  );
};
