import React from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { Button, Card } from '@mui/material';
import {
  KasmBox,
  KasmIcon,
  KasmStack,
  KasmTypography,
} from '../../components/common/package';
import { initialServices } from '../../data/mockData';
import { useConsultationModal } from '../../context/ConsultationModalContext';
import {
  GoldEyebrow,
  PublicBand,
  PublicPage,
  marketingCardHoverSx,
  marketingCardPadding,
  publicGaps,
  publicHeaderSx,
} from '../../components/layout/publicRhythm';

export const ServiceDetail = () => {
  const { slug } = useParams();
  const { openConsultation } = useConsultationModal();

  const service = initialServices.find((s) => s.slug === slug);

  if (!service) {
    return <Navigate to="/services" replace />;
  }

  return (
    <PublicPage>
      <PublicBand bleed sx={publicHeaderSx}>
        <KasmStack spacing={3} sx={{ maxWidth: 800, mx: 'auto' }}>
          <KasmStack direction="row" spacing={1} sx={{ alignItems: 'center', fontSize: 12, fontWeight: 600, color: 'text.secondary' }}>
            <KasmTypography component={Link} to="/" sx={{ fontSize: 12, fontWeight: 600, color: 'inherit', textDecoration: 'none', '&:hover': { color: 'primary.main' } }}>
              Home
            </KasmTypography>
            <KasmTypography component="span" sx={{ fontSize: 12 }}>/</KasmTypography>
            <KasmTypography component={Link} to="/services" sx={{ fontSize: 12, fontWeight: 600, color: 'inherit', textDecoration: 'none', '&:hover': { color: 'primary.main' } }}>
              Services
            </KasmTypography>
            <KasmTypography component="span" sx={{ fontSize: 12 }}>/</KasmTypography>
            <KasmTypography component="span" sx={{ fontSize: 12, fontWeight: 600, color: 'primary.main' }}>
              {service.title}
            </KasmTypography>
          </KasmStack>

          <KasmStack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={3}
            sx={{ alignItems: { xs: 'flex-start', sm: 'center' }, justifyContent: 'space-between' }}
          >
            <KasmStack spacing={1}>
              <KasmStack
                direction="row"
                spacing={1}
                sx={{
                  alignItems: 'center',
                  alignSelf: 'flex-start',
                  px: 1.5,
                  py: 0.5,
                  borderRadius: 0.5,
                  bgcolor: 'secondary.light',
                  color: 'primary.main',
                  fontSize: 12,
                  fontWeight: 800,
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                }}
              >
                <KasmIcon name={service.iconName} size={14} />
                {service.badge} Practice
              </KasmStack>
              <KasmTypography
                component="h1"
                sx={{ fontSize: { xs: 28, sm: 36, lg: 48 }, fontWeight: 800, lineHeight: 1.2, letterSpacing: '-0.03em' }}
              >
                {service.title}
              </KasmTypography>
              <KasmTypography sx={{ fontSize: { xs: 16, sm: 18 }, color: 'text.secondary', maxWidth: 640, lineHeight: 1.7 }}>
                {service.shortDescription}
              </KasmTypography>
            </KasmStack>

            <Button
              variant="contained"
              onClick={() => openConsultation(service.title)}
              startIcon={<KasmIcon name="calendar" size={18} />}
              sx={{
                borderRadius: '4px',
                px: 2.5,
                py: 1.25,
                height: 'auto',
                fontWeight: 700,
                fontSize: 14,
                whiteSpace: 'nowrap',
                flexShrink: 0,
                boxShadow: '0px 6px 16px rgba(0, 40, 142, 0.20)',
              }}
            >
              Book Partner Session
            </Button>
          </KasmStack>
        </KasmStack>
      </PublicBand>

      <KasmStack spacing={8} sx={{ maxWidth: 800, mx: 'auto', width: '100%' }}>
        <Card
          elevation={0}
          component="section"
          sx={{ ...marketingCardHoverSx, p: { xs: 3, sm: 5 } }}
        >
          <KasmTypography component="h2" sx={{ fontSize: 24, fontWeight: 800, lineHeight: 1.25, mb: 2 }}>
            Overview & Regulatory Context
          </KasmTypography>
          <KasmTypography sx={{ fontSize: { xs: 14, sm: 16 }, color: 'text.secondary', lineHeight: 1.7 }}>
            {service.overview}
          </KasmTypography>
        </Card>

        <KasmBox
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
            gap: publicGaps.insightGrid,
          }}
        >
          <Card
            elevation={0}
            component="section"
            sx={{ ...marketingCardHoverSx, p: marketingCardPadding }}
          >
            <KasmStack direction="row" spacing={1} sx={{ alignItems: 'center', color: 'primary.main', mb: 2 }}>
              <KasmIcon name="list-checks" size={16} />
              <KasmTypography sx={{ fontSize: 12, fontWeight: 800, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                Scope & Core Deliverables
              </KasmTypography>
            </KasmStack>
            <KasmTypography component="h3" sx={{ fontSize: 20, fontWeight: 800, lineHeight: 1.3, mb: 2 }}>
              What We Deliver
            </KasmTypography>
            <KasmStack component="ul" spacing={1.5} sx={{ listStyle: 'none', m: 0, p: 0 }}>
              {service.deliverables.map((del) => (
                <KasmStack component="li" key={del} direction="row" spacing={1.5} sx={{ alignItems: 'flex-start' }}>
                  <KasmBox sx={{ color: 'success.main', mt: '2px' }}>
                    <KasmIcon name="circle-check" size={16} />
                  </KasmBox>
                  <KasmTypography sx={{ fontSize: { xs: 12, sm: 14 }, color: 'text.secondary', lineHeight: 1.7 }}>
                    {del}
                  </KasmTypography>
                </KasmStack>
              ))}
            </KasmStack>
          </Card>

          <Card
            elevation={0}
            component="section"
            sx={{ ...marketingCardHoverSx, p: marketingCardPadding }}
          >
            <KasmStack direction="row" spacing={1} sx={{ alignItems: 'center', color: 'error.main', mb: 2 }}>
              <KasmIcon name="triangle-alert" size={16} />
              <KasmTypography sx={{ fontSize: 12, fontWeight: 800, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                Pain Points Eliminated
              </KasmTypography>
            </KasmStack>
            <KasmTypography component="h3" sx={{ fontSize: 20, fontWeight: 800, lineHeight: 1.3, mb: 2 }}>
              Challenges We Resolve
            </KasmTypography>
            <KasmStack component="ul" spacing={1.5} sx={{ listStyle: 'none', m: 0, p: 0 }}>
              {service.clientProblemsAddressed.map((prob) => (
                <KasmStack component="li" key={prob} direction="row" spacing={1.5} sx={{ alignItems: 'flex-start' }}>
                  <KasmBox sx={{ color: 'error.main', mt: '2px' }}>
                    <KasmIcon name="circle-x" size={16} />
                  </KasmBox>
                  <KasmTypography sx={{ fontSize: { xs: 12, sm: 14 }, color: 'text.secondary', lineHeight: 1.7 }}>
                    {prob}
                  </KasmTypography>
                </KasmStack>
              ))}
            </KasmStack>
          </Card>
        </KasmBox>

        <KasmStack spacing={3}>
          <KasmStack spacing={1} sx={{ textAlign: 'center', maxWidth: 560, mx: 'auto' }}>
            <KasmTypography sx={{ fontSize: 12, fontWeight: 800, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'primary.main' }}>
              Operational Workflow
            </KasmTypography>
            <KasmTypography component="h2" sx={{lineHeight: 1.25,  fontSize: { xs: 24, sm: 28 }, fontWeight: 800 }}>
              How We Execute This Service
            </KasmTypography>
          </KasmStack>

          <KasmBox
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', lg: 'repeat(4, 1fr)' },
              gap: publicGaps.cardGrid,
            }}
          >
            {service.processSteps.map((p) => (
              <Card
                key={p.step}
                elevation={0}
                component="article"
                sx={{ ...marketingCardHoverSx, p: marketingCardPadding }}
              >
                <KasmTypography sx={{ fontSize: 24, fontWeight: 800, lineHeight: 1.25, color: 'primary.main', mb: 1.5 }}>
                  {p.step}
                </KasmTypography>
                <KasmTypography component="h4" sx={{ fontWeight: 800, fontSize: 16, mb: 1 }}>
                  {p.title}
                </KasmTypography>
                <KasmTypography sx={{ fontSize: 12, color: 'text.secondary', lineHeight: 1.7 }}>
                  {p.description}
                </KasmTypography>
              </Card>
            ))}
          </KasmBox>
        </KasmStack>

        <KasmBox
          sx={{
            bgcolor: '#131b2e',
            color: 'common.white',
            p: { xs: 4, sm: 5 },
            borderRadius: 2,
            boxShadow: 4,
          }}
        >
          <GoldEyebrow icon="badge-check" sx={{ mb: 2 }}>
            Strategic ROI
          </GoldEyebrow>
          <KasmTypography component="h3" sx={{ fontSize: 24, fontWeight: 800, lineHeight: 1.25, color: 'common.white', mb: 3 }}>
            The KASM Advantage in {service.title}
          </KasmTypography>
          <KasmBox
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
              gap: publicGaps.cardGrid,
            }}
          >
            {service.benefits.map((ben) => (
              <KasmBox
                key={ben}
                sx={{
                  p: 2,
                  bgcolor: 'rgba(30,41,59,0.6)',
                  borderRadius: 1.5,
                  border: '1px solid',
                  borderColor: 'rgba(51,65,85,1)',
                }}
              >
                <KasmBox sx={{ color: 'gold.main', mb: 1 }}>
                  <KasmIcon name="star" size={18} />
                </KasmBox>
                <KasmTypography sx={{ fontSize: 12, color: 'rgba(226,232,240,1)', lineHeight: 1.7, fontWeight: 500 }}>
                  {ben}
                </KasmTypography>
              </KasmBox>
            ))}
          </KasmBox>
        </KasmBox>

        <KasmStack
          spacing={2}
          sx={{
            textAlign: 'center',
            p: { xs: 4, sm: 6 },
            borderRadius: 3,
            border: 1,
            borderColor: 'rgba(196,197,213,0.5)',
            background: (theme) =>
              theme.palette.mode === 'dark'
                ? 'linear-gradient(90deg, rgba(26,35,54,0.8), rgba(20,28,44,0.9))'
                : 'linear-gradient(90deg, rgba(218,226,253,0.45), #eef2f7)',
          }}
        >
          <KasmTypography component="h3" sx={{lineHeight: 1.25,  fontSize: 24, fontWeight: 800 }}>
            Ready to Discuss Your {service.title} Requirements?
          </KasmTypography>
          <KasmTypography sx={{ fontSize: 14, color: 'text.secondary', maxWidth: 480, mx: 'auto' }}>
            Schedule a direct session with our senior chartered accountants to review your ledgers and timelines.
          </KasmTypography>
          <KasmBox sx={{ pt: 1 }}>
            <Button
              variant="contained"
              onClick={() => openConsultation(service.title)}
              sx={{
                borderRadius: '4px',
                px: 3,
                py: 1.25,
                height: 'auto',
                fontWeight: 700,
                fontSize: 14,
                boxShadow: '0px 6px 16px rgba(0, 40, 142, 0.20)',
              }}
            >
              Book Partner Session for {service.title}
            </Button>
          </KasmBox>
        </KasmStack>
      </KasmStack>
    </PublicPage>
  );
};
