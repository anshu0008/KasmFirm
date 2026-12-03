import React from 'react';
import { Link } from 'react-router-dom';
import {
  Box,
  Button,
  Card,
  Stack,
  Typography,
} from '@mui/material';
import { KasmAccordian } from '../../components/common/package';
import { KasmIcon } from '../../components/common/package/components/KasmIcon';
import { initialServices, initialIndustries, initialFAQs, weeklyMarketWrap } from '../../data/mockData';
import { TestimonialCarousel } from '../../components/common/TestimonialCarousel';
import { useInsights } from '../../services/query/useInsights';
import { InsightCard } from '../../components/insights/InsightCard';
import { DailyTakeCard } from '../../components/insights/DailyTakeCard';
import { WeeklyMarketWrapCard } from '../../components/insights/WeeklyMarketWrapCard';
import { NewsletterSubscribeForm } from '../../components/common/NewsletterSubscribeForm';
import { useConsultationModal } from '../../context/ConsultationModalContext';
import { InsightCardsSkeleton, InsightListSkeleton } from '../../components/ui/Skeleton';
import {
  PublicBand,
  PublicPage,
  SectionIntro,
  ctaBannerSx,
  marketingCardHoverSx,
  marketingCardPadding,
  navyBandSx,
  publicGaps,
  publicH1HeroSx,
  publicH2Sx,
  publicH2SmSx,
  tintedPanelSx,
} from '../../components/layout/publicRhythm';

const hasWeeklyDigest =
  Boolean(weeklyMarketWrap?.title)
  && Boolean(weeklyMarketWrap?.description)
  && Array.isArray(weeklyMarketWrap?.highlights)
  && weeklyMarketWrap.highlights.length > 0;

const pillars = [
  {
    icon: 'shield',
    title: 'Institutional Integrity',
    desc: 'Zero-tolerance for compliance ambiguity. We build robust documentation frameworks that withstand rigorous departmental audits.',
    tone: 'secondary.light',
  },
  {
    icon: 'chart-column',
    title: 'Forward-Looking Advisory',
    desc: 'We don’t just record past financial data; we model upcoming tax shifts, cash flow forecasts, and capital allocation strategies.',
    tone: 'background.default',
  },
  {
    icon: 'users',
    title: 'Partner-Led Engagements',
    desc: 'Direct access to senior partners with 20+ years of appellate litigation, corporate restructuring, and audit experience.',
    tone: 'secondary.light',
  },
  {
    icon: 'gauge',
    title: 'Automated Precision',
    desc: 'State-of-the-art reconciliation software to match GST 2B ledgers, automate TDS computations, and expedite filings.',
    tone: 'background.default',
  },
];

const roadmap = [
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
];

const heroPrimaryBtnSx = {
  borderRadius: '4px',
  px: 2.5,
  py: 1.25,
  height: 'auto',
  fontWeight: 700,
  fontSize: 14,
  whiteSpace: 'nowrap',
  boxShadow: '0px 6px 16px rgba(0, 40, 142, 0.20)',
  '&:hover': {
    boxShadow: '0px 8px 22px rgba(0, 40, 142, 0.28)',
  },
};

const heroOutlineBtnSx = {
  borderRadius: '4px',
  px: 2.5,
  py: 1.25,
  height: 'auto',
  fontWeight: 700,
  fontSize: 14,
  whiteSpace: 'nowrap',
  borderWidth: 1.5,
  '&:hover': { borderWidth: 1.5 },
};

const Eyebrow = ({ icon, children, sx }) => (
  <Stack
    direction="row"
    spacing={0.75}
    sx={{
      alignItems: 'center',
      justifyContent: 'center',
      color: 'primary.main',
      ...sx,
    }}
  >
    {icon ? <KasmIcon name={icon} size={14} /> : null}
    <Typography
      component="span"
      sx={{
        fontSize: 12,
        fontWeight: 800,
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
        color: 'inherit',
      }}
    >
      {children}
    </Typography>
  </Stack>
);

export const Home = () => {
  const { data: insights = [], isPending: insightsPending } = useInsights({ publishedOnly: true });
  const { openConsultation } = useConsultationModal();
  const featuredInsights = insights.filter((i) => !i.isDailyTake).slice(0, 3);
  const dailyTakes = insights.filter((i) => i.isDailyTake).slice(0, 3);
  const showFeatured = insightsPending || featuredInsights.length > 0;
  const showDailyTakes = insightsPending || dailyTakes.length > 0;
  const showWeeklyDigest = hasWeeklyDigest;
  const showInsightsSection = showFeatured || showDailyTakes || showWeeklyDigest;

  return (
    <PublicPage rhythm="home">
      {/* 1. HERO */}
      <PublicBand
        bleed
        sx={{
          borderBottom: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.default',
        }}
        innerSx={{ py: { xs: 5, sm: 8 } }}
      >
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', lg: '7fr 5fr' },
            gap: publicGaps.twoCol,
            alignItems: 'center',
          }}
        >
          <Stack spacing={3} sx={{ textAlign: 'left' }}>
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 1,
                alignSelf: 'flex-start',
                px: 1.75,
                py: 0.75,
                borderRadius: 999,
                bgcolor: 'secondary.light',
                color: 'primary.main',
                fontSize: 12,
                fontWeight: 800,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                border: '1px solid',
                borderColor: (theme) =>
                  theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.12)' : 'rgba(0,40,142,0.12)',
              }}
            >
              <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'primary.main' }} />
              Chartered Accountants & Strategic Financial Advisors
            </Box>

            <Typography component="h1" sx={{ ...publicH1HeroSx, color: 'text.primary' }}>
              Strategic Financial Expertise for{' '}
              <Box component="span" sx={{ color: 'primary.main', position: 'relative', display: 'inline-block', zIndex: 0 }}>
                Confident Decisions
                <Box
                  sx={{
                    position: 'absolute',
                    bottom: 4,
                    left: 0,
                    width: '100%',
                    height: 8,
                    bgcolor: 'rgba(212, 175, 55, 0.32)',
                    borderRadius: 0.5,
                    zIndex: -1,
                  }}
                />
              </Box>
            </Typography>

            <Typography sx={{ fontSize: { xs: 16, sm: 18 }, color: 'text.secondary', lineHeight: 1.7, maxWidth: 640 }}>
              KASM & Co. delivers institutional-grade tax advisory, statutory assurance, FEMA cross-border structuring,
              and corporate finance solutions. We turn regulatory complexity into strategic enterprise advantage.
            </Typography>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ alignItems: { xs: 'stretch', sm: 'center' }, pt: 0.5 }}>
              <Button
                id="hero-book-consultation-btn"
                variant="contained"
                onClick={() => openConsultation()}
                startIcon={<KasmIcon name="calendar" size={18} />}
                sx={heroPrimaryBtnSx}
              >
                Book Strategic Consultation
              </Button>
              <Button
                id="hero-explore-services-btn"
                variant="outlined"
                component={Link}
                to="/services"
                sx={heroOutlineBtnSx}
              >
                Explore 8 Practice Areas
              </Button>
            </Stack>

            <Box sx={{ pt: 2, borderTop: 1, borderColor: 'divider' }}>
              <Typography sx={{ fontSize: 12, color: 'text.secondary', mb: 1, fontWeight: 500 }}>
                Stay updated with our weekly corporate finance intelligence:
              </Typography>
              <NewsletterSubscribeForm variant="hero" source="Hero Section" />
            </Box>
          </Stack>

          <Box sx={{ position: 'relative' }}>
            <Box
              sx={{
                position: 'relative',
                borderRadius: 2.5,
                overflow: 'hidden',
                boxShadow: '0px 24px 48px rgba(15, 23, 42, 0.16)',
                border: '1px solid',
                borderColor: (theme) =>
                  theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.65)',
                bgcolor: 'background.paper',
              }}
            >
              <Box
                component="img"
                src="/images/hero-advisory.svg"
                alt="KASM & Co. Strategic Financial Advisory"
                sx={{ width: '100%', height: { xs: 320, sm: 384 }, objectFit: 'cover', display: 'block' }}
              />
              <Box
                sx={{
                  position: 'absolute',
                  bottom: { xs: 12, sm: 16 },
                  left: { xs: 12, sm: 16 },
                  right: { xs: 12, sm: 16 },
                  bgcolor: (theme) =>
                    theme.palette.mode === 'dark' ? 'rgba(26, 35, 54, 0.94)' : 'rgba(255, 255, 255, 0.95)',
                  backdropFilter: 'blur(12px)',
                  p: { xs: 1.5, sm: 2 },
                  borderRadius: 1.5,
                  boxShadow: '0px 10px 28px rgba(15, 23, 42, 0.14)',
                  border: '1px solid',
                  borderColor: 'divider',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                }}
              >
                {[
                  ['25+ Years', 'ICAI Excellence', 'primary.main'],
                  ['500+', 'Corporate Clients', 'text.primary'],
                  ['₹1,000Cr+', 'Assets Advised', 'gold.main'],
                ].map(([value, label, color], idx) => (
                  <Box
                    key={label}
                    sx={{
                      px: { xs: 0.75, sm: 1.5 },
                      textAlign: 'center',
                      borderLeft: idx ? '1px solid' : 'none',
                      borderColor: 'divider',
                    }}
                  >
                    <Typography sx={{ fontSize: { xs: 16, sm: 24 }, fontWeight: 800, color, lineHeight: 1.2 }}>
                      {value}
                    </Typography>
                    <Typography
                      sx={{
                        fontSize: { xs: 10, sm: 11 },
                        color: 'text.secondary',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.04em',
                        mt: 0.25,
                        lineHeight: 1.2,
                      }}
                    >
                      {label}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </Box>
          </Box>
        </Box>
      </PublicBand>

      {/* 2. PROVEN EXPERTISE */}
      <Box
        component="section"
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: '5fr 7fr' },
          gap: publicGaps.twoCol,
          alignItems: 'center',
        }}
      >
        <Stack spacing={2} sx={{ textAlign: 'left' }}>
          <Eyebrow icon="award" sx={{ justifyContent: 'flex-start', '& svg': { color: 'gold.main' } }}>
            The KASM & Co. Standard
          </Eyebrow>
          <Typography component="h2" sx={{ ...publicH2Sx, color: 'text.primary' }}>
            Decades of Proven Financial Stewardship
          </Typography>
          <Typography sx={{ fontSize: 14, color: 'text.secondary', lineHeight: 1.7 }}>
            Founded on principles of unwavering ethical integrity, technical mastery, and bespoke client attention,
            KASM & Co. has evolved into one of Raipur’s premier Chartered Accountancy firms.
          </Typography>
          <Typography sx={{ fontSize: 14, color: 'text.secondary', lineHeight: 1.7 }}>
            We bridge the gap between traditional statutory compliance and dynamic executive financial strategy,
            assisting business leaders in protecting margins and unlocking capital efficiency.
          </Typography>
          <Box sx={{ pt: 1 }}>
            <Button
              variant="text"
              component={Link}
              to="/about"
              endIcon={<KasmIcon name="arrow-right" size={16} />}
              sx={{ px: 0, fontWeight: 800, fontSize: 14, height: 'auto', '&:hover': { bgcolor: 'transparent' } }}
            >
              Learn About Our History & Founding Partners
            </Button>
          </Box>
        </Stack>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
            gap: publicGaps.cardGrid,
          }}
        >
          {pillars.map((pillar) => (
            <Card
              key={pillar.title}
              elevation={0}
              component="article"
              sx={{ ...marketingCardHoverSx, p: marketingCardPadding, height: '100%' }}
            >
              <Stack spacing={1.5}>
                <Box
                  sx={{
                    width: 44,
                    height: 44,
                    borderRadius: 1.5,
                    bgcolor: pillar.tone,
                    color: 'primary.main',
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  <KasmIcon name={pillar.icon} size={20} />
                </Box>
                <Typography component="h3" sx={{ fontWeight: 800, lineHeight: 1.3, fontSize: 18 }}>
                  {pillar.title}
                </Typography>
                <Typography sx={{ fontSize: 12, color: 'text.secondary', lineHeight: 1.7 }}>
                  {pillar.desc}
                </Typography>
              </Stack>
            </Card>
          ))}
        </Box>
      </Box>

      {/* 3. SERVICES */}
      <Box component="section">
        <SectionIntro
          eyebrow={<Eyebrow icon="landmark">Practice Capabilities</Eyebrow>}
          title={
            <Typography component="h2" sx={publicH2Sx}>
              Comprehensive Financial & Compliance Solutions
            </Typography>
          }
          subtitle={
            <Typography sx={{ fontSize: 14, color: 'text.secondary', lineHeight: 1.7 }}>
              Tailored multi-disciplinary services spanning corporate tax, statutory assurance, cross-border capital
              management, and private wealth governance.
            </Typography>
          }
        />

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1fr 1fr', lg: 'repeat(4, 1fr)' },
            gap: publicGaps.cardGrid,
          }}
        >
          {initialServices.map((service) => (
            <Card
              key={service.id}
              elevation={0}
              component="article"
              sx={{
                ...marketingCardHoverSx,
                p: marketingCardPadding,
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <Box sx={{ flex: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                  <Box
                    sx={{
                      width: 48,
                      height: 48,
                      borderRadius: 1.5,
                      bgcolor: 'secondary.light',
                      color: 'primary.main',
                      display: 'grid',
                      placeItems: 'center',
                    }}
                  >
                    <KasmIcon name={service.iconName} size={22} />
                  </Box>
                  {service.badge ? (
                    <Typography
                      sx={{
                        fontSize: 10,
                        fontWeight: 800,
                        letterSpacing: '0.06em',
                        textTransform: 'uppercase',
                        bgcolor: 'action.hover',
                        color: 'text.secondary',
                        px: 1,
                        py: 0.5,
                        borderRadius: 1,
                      }}
                    >
                      {service.badge}
                    </Typography>
                  ) : null}
                </Box>

                <Typography component="h3" sx={{ fontWeight: 800, lineHeight: 1.3, fontSize: 18, mb: 1 }}>
                  {service.title}
                </Typography>
                <Typography
                  sx={{
                    fontSize: 12.5,
                    color: 'text.secondary',
                    lineHeight: 1.65,
                    mb: 2.5,
                  }}
                >
                  {service.shortDescription}
                </Typography>
              </Box>

              <Box
                sx={{
                  mt: 'auto',
                  pt: 2,
                  borderTop: 1,
                  borderColor: 'divider',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 1,
                }}
              >
                <Typography
                  component={Link}
                  to={`/services/${service.slug}`}
                  sx={{
                    fontSize: 12,
                    fontWeight: 800,
                    color: 'primary.main',
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 0.5,
                  }}
                >
                  View Details <KasmIcon name="arrow-right" size={14} />
                </Typography>
                <Box
                  component="button"
                  type="button"
                  onClick={() => openConsultation(service.title)}
                  sx={{
                    border: 0,
                    background: 'none',
                    cursor: 'pointer',
                    fontSize: 11,
                    fontWeight: 700,
                    color: 'text.secondary',
                    p: 0,
                    '&:hover': { color: 'primary.main' },
                  }}
                >
                  Book Call
                </Box>
              </Box>
            </Card>
          ))}
        </Box>
      </Box>

      {/* 4. ROADMAP */}
      <PublicBand bleed sx={navyBandSx}>
        <SectionIntro
          eyebrow={
            <Eyebrow icon="route" sx={{ color: '#D4AF37' }}>
              Methodology & Execution
            </Eyebrow>
          }
          title={
            <Typography component="h2" sx={{ ...publicH2Sx, color: '#ffffff' }}>
              The 5-Step KASM Client Roadmap
            </Typography>
          }
          subtitle={
            <Typography sx={{ fontSize: 14, color: '#cbd5e1', lineHeight: 1.7 }}>
              How we transform complex corporate accounts into streamlined, audit-proof financial engines.
            </Typography>
          }
        />

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: 'repeat(5, 1fr)' },
            gap: publicGaps.cardGrid,
          }}
        >
          {roadmap.map((item) => (
            <Card
              key={item.step}
              elevation={0}
              sx={{
                p: marketingCardPadding,
                bgcolor: 'rgba(30, 41, 59, 0.65)',
                borderRadius: 2.5,
                border: '1px solid rgba(51, 65, 85, 0.85)',
                color: '#ffffff',
                height: '100%',
              }}
            >
              <Typography sx={{ fontSize: 28, fontWeight: 800, lineHeight: 1.25, color: '#D4AF37', mb: 1.5 }}>
                {item.step}
              </Typography>
              <Typography component="h3" sx={{ fontSize: 16, fontWeight: 800, color: '#ffffff', mb: 1 }}>
                {item.title}
              </Typography>
              <Typography sx={{ fontSize: 12, color: '#cbd5e1', lineHeight: 1.7 }}>
                {item.desc}
              </Typography>
            </Card>
          ))}
        </Box>
      </PublicBand>

      {/* 5. TESTIMONIALS */}
      <Box component="section" sx={tintedPanelSx}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', lg: '5fr 7fr' },
            gap: 5,
            alignItems: 'center',
          }}
        >
          <Stack spacing={2}>
            <Eyebrow icon="badge-check" sx={{ justifyContent: 'flex-start' }}>
              Leadership Endorsement
            </Eyebrow>
            <Typography component="h2" sx={publicH2SmSx}>
              Why Visionary Founders & CFOs Rely on KASM & Co.
            </Typography>
            <Typography sx={{ fontSize: 14, color: 'text.secondary', lineHeight: 1.7 }}>
              When scaling enterprise valuation, you cannot afford tax penalties or delayed fundraising diligence. Our
              partner-level dedication ensures total peace of mind.
            </Typography>
            <Box sx={{ pt: 1 }}>
              <Button variant="contained" onClick={() => openConsultation()} sx={heroPrimaryBtnSx}>
                Schedule Your Executive Discovery Session
              </Button>
            </Box>
          </Stack>
          <TestimonialCarousel />
        </Box>
      </Box>

      {/* 6. INDUSTRIES */}
      <Box component="section">
        <SectionIntro
          eyebrow={<Eyebrow icon="building-2">Sector Specializations</Eyebrow>}
          title={
            <Typography component="h2" sx={publicH2Sx}>
              Industries We Empower Across India & Overseas
            </Typography>
          }
          subtitle={
            <Typography sx={{ fontSize: 14, color: 'text.secondary', lineHeight: 1.7 }}>
              Deep domain expertise tailored to specific accounting rules, statutory caps, and operational workflows.
            </Typography>
          }
        />

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', lg: 'repeat(5, 1fr)' },
            gap: 2.5,
          }}
        >
          {initialIndustries.map((ind) => (
            <Card
              key={ind.id}
              elevation={0}
              component="article"
              sx={{
                ...marketingCardHoverSx,
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
                '&:hover img': { transform: 'scale(1.06)' },
              }}
            >
              <Box
                sx={{
                  position: 'relative',
                  aspectRatio: '16 / 10',
                  overflow: 'hidden',
                  bgcolor: 'action.hover',
                }}
              >
                <Box
                  component="img"
                  src={ind.image}
                  alt={ind.name}
                  loading="lazy"
                  sx={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    display: 'block',
                    transition: 'transform 0.5s ease',
                  }}
                />
              </Box>
              <Stack sx={{ p: 2.25, flex: 1 }}>
                <Box sx={{ flex: 1 }}>
                  <Typography component="h3" sx={{ fontWeight: 800, fontSize: 15, lineHeight: 1.3, mb: 0.75 }}>
                    {ind.name}
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: 12,
                      color: 'text.secondary',
                      lineHeight: 1.6,
                      mb: 2,
                    }}
                  >
                    {ind.description}
                  </Typography>
                </Box>
                <Box sx={{ mt: 'auto', pt: 1.5, borderTop: 1, borderColor: 'divider' }}>
                  <Box
                    component="button"
                    type="button"
                    onClick={() => openConsultation(ind.name)}
                    sx={{
                      border: 0,
                      background: 'none',
                      cursor: 'pointer',
                      fontSize: 12,
                      fontWeight: 800,
                      color: 'primary.main',
                      p: 0,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 0.5,
                      '&:hover': { textDecoration: 'underline' },
                    }}
                  >
                    Industry Advisory <KasmIcon name="arrow-right" size={14} />
                  </Box>
                </Box>
              </Stack>
            </Card>
          ))}
        </Box>
      </Box>

      {/* 7. INSIGHTS */}
      {showInsightsSection ? (
        <Box component="section">
          {showFeatured ? (
            <>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: { xs: 'column', md: 'row' },
                  justifyContent: 'space-between',
                  alignItems: { xs: 'flex-start', md: 'flex-end' },
                  gap: 2,
                  mb: 5,
                  pb: 2,
                  borderBottom: 1,
                  borderColor: 'divider',
                }}
              >
                <Box>
                  <Eyebrow icon="rss" sx={{ justifyContent: 'flex-start', mb: 0.5 }}>
                    Executive Thought Leadership
                  </Eyebrow>
                  <Typography component="h2" sx={publicH2SmSx}>
                    Latest Financial Insights & Statutory Updates
                  </Typography>
                </Box>
                <Button
                  variant="outlined"
                  size="small"
                  component={Link}
                  to="/insights"
                  endIcon={<KasmIcon name="arrow-right" size={16} />}
                  sx={{ borderRadius: '4px', px: 2, py: 1, height: 'auto', fontWeight: 700 }}
                >
                  View All Insights Hub
                </Button>
              </Box>

              {insightsPending ? (
                <Box sx={{ mb: showDailyTakes || showWeeklyDigest ? 6 : 0 }}>
                  <InsightCardsSkeleton count={3} />
                </Box>
              ) : featuredInsights.length > 0 ? (
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
                    gap: publicGaps.insightGrid,
                    mb: showDailyTakes || showWeeklyDigest ? 6 : 0,
                  }}
                >
                  {featuredInsights.map((insight) => (
                    <InsightCard key={insight.id} insight={insight} />
                  ))}
                </Box>
              ) : null}
            </>
          ) : null}

          {showDailyTakes || showWeeklyDigest ? (
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: '1fr',
                  lg: showDailyTakes && showWeeklyDigest ? '7fr 5fr' : '1fr',
                },
                gap: publicGaps.insightGrid,
                alignItems: 'stretch',
              }}
            >
              {showDailyTakes ? (
                <Stack spacing={2}>
                  <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                    <Box sx={{ color: 'primary.main', display: 'inline-flex' }}>
                      <KasmIcon name="zap" size={20} />
                    </Box>
                    <Typography component="h3" sx={{ fontWeight: 800, lineHeight: 1.3, fontSize: 18 }}>
                      Daily Takes: Quick Executive Digests
                    </Typography>
                  </Stack>
                  {insightsPending ? (
                    <InsightListSkeleton />
                  ) : (
                    <Stack spacing={2}>
                      {dailyTakes.map((take) => (
                        <DailyTakeCard key={take.id} insight={take} />
                      ))}
                    </Stack>
                  )}
                </Stack>
              ) : null}

              {showWeeklyDigest ? (
                <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                  <WeeklyMarketWrapCard />
                </Box>
              ) : null}
            </Box>
          ) : null}
        </Box>
      ) : null}

      {/* 8. FAQ */}
      <Box component="section" sx={{ maxWidth: 896, mx: 'auto', width: '100%' }}>
        <SectionIntro
          eyebrow={<Eyebrow icon="messages-square">Frequently Asked Questions</Eyebrow>}
          title={
            <Typography component="h2" sx={publicH2SmSx}>
              Answers to Common Financial Inquiries
            </Typography>
          }
        />
        <Stack spacing={1.5}>
          {initialFAQs.map((faq, idx) => (
            <Box
              key={idx}
              sx={{
                ...marketingCardHoverSx,
                borderRadius: 2,
                overflow: 'hidden',
                '& .MuiAccordion-root': {
                  boxShadow: 'none',
                  border: 'none',
                  bgcolor: 'transparent',
                  width: '100%',
                  maxWidth: '100%',
                },
              }}
            >
              <KasmAccordian title={faq.question} name={`home-faq-${idx}`} fullWidth size="large" disableGutters>
                <Typography sx={{ fontSize: { xs: 12, sm: 14 }, color: 'text.secondary', lineHeight: 1.7 }}>
                  {faq.answer}
                </Typography>
              </KasmAccordian>
            </Box>
          ))}
        </Stack>
      </Box>

      {/* 9. FINAL CTA */}
      <Box
        component="section"
        sx={{
          ...ctaBannerSx,
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 4,
        }}
      >
        <Stack spacing={1.5} sx={{ maxWidth: 640 }}>
          <Typography
            sx={{
              bgcolor: '#D4AF37',
              color: '#131b2e',
              fontSize: 10,
              fontWeight: 800,
              px: 1.25,
              py: 0.5,
              borderRadius: 0.75,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              alignSelf: 'flex-start',
            }}
          >
            Priority Partner Engagement
          </Typography>
          <Typography component="h2" sx={{ ...publicH2Sx, color: '#ffffff' }}>
            Ready to Solidify Your Enterprise Financial Strategy?
          </Typography>
          <Typography sx={{ fontSize: 14, color: '#e2e8f0', lineHeight: 1.7 }}>
            Book a confidential one-on-one discovery session with our senior Chartered Accountants. We will review your
            tax structures, statutory assurance status, and growth roadmap.
          </Typography>
        </Stack>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ width: { xs: '100%', md: 'auto' } }}>
          <Button
            id="cta-banner-consultation-btn"
            variant="contained"
            onClick={() => openConsultation()}
            sx={{
              bgcolor: '#ffffff',
              color: '#00288e',
              fontWeight: 800,
              borderRadius: '4px',
              px: 2.5,
              py: 1.25,
              height: 'auto',
              whiteSpace: 'nowrap',
              boxShadow: '0px 8px 20px rgba(0, 0, 0, 0.18)',
              '&:hover': { bgcolor: '#f4f2fc' },
            }}
          >
            Schedule Consultation
          </Button>
          <Button
            variant="outlined"
            component={Link}
            to="/contact"
            sx={{
              color: '#ffffff',
              borderColor: 'rgba(255, 255, 255, 0.75)',
              fontWeight: 700,
              borderRadius: '4px',
              px: 2.5,
              py: 1.25,
              height: 'auto',
              whiteSpace: 'nowrap',
              '&:hover': {
                borderColor: '#ffffff',
                bgcolor: 'rgba(255, 255, 255, 0.10)',
              },
            }}
          >
            Contact Offices
          </Button>
        </Stack>
      </Box>
    </PublicPage>
  );
};
