import React from 'react';
import { Button, Card } from '@mui/material';
import {
  KasmBox,
  KasmChip,
  KasmIcon,
  KasmStack,
  KasmTypography,
} from '../../components/common/package';
import { leadershipTeam } from '../../data/mockData';
import { useConsultationModal } from '../../context/ConsultationModalContext';
import {
  PublicBand,
  PublicPage,
  SectionIntro,
  marketingCardHoverSx,
  marketingCardPadding,
  navyBandSx,
  publicGaps,
  publicHeaderSx,
} from '../../components/layout/publicRhythm';

function PartnerCard({ partner, onConsult }) {
  const credentials = partner.credentials.split(',').map((item) => item.trim()).filter(Boolean);
  const firstName = partner.name.split(' ')[0];
  const initials = partner.name.split(' ').map((part) => part[0]).join('').slice(0, 2);

  return (
    <Card
      elevation={0}
      component="article"
      sx={{
        ...marketingCardHoverSx,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        minWidth: 0,
      }}
    >
      <KasmBox sx={{ position: 'relative', height: { xs: 256, sm: 288 }, bgcolor: 'action.hover', overflow: 'hidden' }}>
        {partner.image ? (
          <KasmBox
            component="img"
            src={partner.image}
            alt=""
            sx={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 15%', display: 'block' }}
          />
        ) : (
          <KasmTypography
            aria-hidden="true"
            sx={{
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 48,
              fontWeight: 800,
              color: 'primary.main',
            }}
          >
            {initials}
          </KasmTypography>
        )}
        <KasmBox
          sx={{
            position: 'absolute',
            insetInline: 0,
            bottom: 0,
            background: 'linear-gradient(to top, #131b2e 0%, rgba(19,27,46,0.75) 55%, transparent 100%)',
            px: 2.5,
            pt: 8,
            pb: 2,
          }}
        >
          <KasmTypography component="h3" sx={{ fontSize: 20, fontWeight: 800, lineHeight: 1.3, color: 'common.white', letterSpacing: '-0.02em' }}>
            {partner.name}
          </KasmTypography>
          <KasmTypography sx={{ mt: 0.5, fontSize: 14, fontWeight: 500, color: 'gold.main', lineHeight: 1.4 }}>
            {partner.role}
          </KasmTypography>
        </KasmBox>
      </KasmBox>

      <KasmStack
        spacing={2}
        sx={{
          p: { xs: 2.5, sm: marketingCardPadding },
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
        }}
      >
        {credentials.length > 0 && (
          <KasmBox
            component="ul"
            aria-label={`${partner.name} credentials`}
            sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, listStyle: 'none', m: 0, p: 0 }}
          >
            {credentials.map((item) => (
              <KasmBox component="li" key={item}>
                <KasmChip label={item} size="small" color="primary" variant="bordered" shape="rounded" />
              </KasmBox>
            ))}
          </KasmBox>
        )}

        {partner.bio ? (
          <KasmTypography sx={{ fontSize: 14, color: 'text.secondary', lineHeight: 1.7 }}>{partner.bio}</KasmTypography>
        ) : null}

        {partner.email ? (
          <KasmTypography sx={{ fontSize: 14, fontWeight: 600, color: 'primary.main' }}>
            {partner.email}
          </KasmTypography>
        ) : null}

        {partner.experience ? (
          <KasmStack direction="row" spacing={1} sx={{ mt: 'auto', alignItems: 'flex-start' }}>
            <KasmBox sx={{ color: 'gold.main', flexShrink: 0, mt: '1px' }}>
              <KasmIcon name="award" size={16} />
            </KasmBox>
            <KasmTypography sx={{ fontSize: 12, fontWeight: 500, color: 'text.secondary', lineHeight: 1.5 }}>
              {partner.experience}
            </KasmTypography>
          </KasmStack>
        ) : null}

        <KasmBox sx={{ pt: 0.5 }}>
          <Button
            variant="outlined"
            fullWidth
            onClick={onConsult}
            sx={{
              borderRadius: '4px',
              px: 2.5,
              py: 1.15,
              height: 'auto',
              fontWeight: 700,
              fontSize: 13,
            }}
          >
            Consult with {firstName}
          </Button>
        </KasmBox>
      </KasmStack>
    </Card>
  );
}

const corePillars = [
  {
    icon: 'shield-check',
    title: 'Statutory Independence',
    desc: 'Unyielding objectivity in audit and assurance, ensuring investor confidence across every financial statement we certify.',
  },
  {
    icon: 'lock',
    title: 'Complete Discretion',
    desc: 'Bank-grade confidentiality protocols protecting client business models, cap tables, and private family office assets.',
  },
  {
    icon: 'zap',
    title: 'Rapid Responsiveness',
    desc: 'Direct partner communication channels. No bureaucratic delays when urgent assessment deadlines arise.',
  },
  {
    icon: 'chart-column',
    title: 'Enterprise Value Creation',
    desc: 'Unlocking legitimate tax incentives, optimizing cash flows, and enhancing bottom-line profitability for our clients.',
  },
];

export const About = () => {
  const { openConsultation } = useConsultationModal();

  return (
    <PublicPage>
      <PublicBand bleed sx={publicHeaderSx}>
        <KasmStack spacing={2} sx={{ maxWidth: 800, mx: 'auto', textAlign: 'center' }}>
          <KasmTypography
            sx={{
              alignSelf: 'center',
              bgcolor: 'secondary.light',
              color: 'primary.main',
              fontSize: 12,
              fontWeight: 800,
              px: 1.5,
              py: 0.5,
              borderRadius: 999,
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
            }}
          >
            About KASM & Co.
          </KasmTypography>
          <KasmTypography
            component="h1"
            sx={{ fontSize: { xs: 36, sm: 48 }, fontWeight: 800, lineHeight: 1.15, letterSpacing: '-0.03em', color: 'text.primary' }}
          >
            Built on Uncompromising Ethics & Strategic Vision
          </KasmTypography>
          <KasmTypography sx={{ fontSize: { xs: 16, sm: 18 }, color: 'text.secondary', lineHeight: 1.7, maxWidth: 720, mx: 'auto' }}>
            Established under the regulations of the Institute of Chartered Accountants of India, KASM & Co. has spent
            over two decades serving as the trusted financial vanguard for corporate enterprises, visionary founders,
            and private family offices.
          </KasmTypography>
        </KasmStack>
      </PublicBand>

      <KasmBox
        component="section"
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: '1fr 1fr' },
          gap: publicGaps.twoCol,
          alignItems: 'center',
        }}
      >
        <KasmStack spacing={3}>
          <KasmStack direction="row" spacing={1} sx={{ alignItems: 'center', color: 'primary.main' }}>
            <KasmBox sx={{ color: 'gold.main' }}>
              <KasmIcon name="notebook-pen" size={16} />
            </KasmBox>
            <KasmTypography sx={{ fontSize: 12, fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              Our Genesis
            </KasmTypography>
          </KasmStack>
          <KasmTypography component="h2" sx={{ fontSize: 28, fontWeight: 800, lineHeight: 1.25, letterSpacing: '-0.02em' }}>
            From Traditional Ledger Auditing to Executive Financial Co-Pilots
          </KasmTypography>
          <KasmTypography sx={{ fontSize: 14, color: 'text.secondary', lineHeight: 1.7 }}>
            KASM & Co. was founded with a clear objective: to modernize Chartered Accountancy in India by coupling
            unyielding regulatory rigor with forward-thinking financial strategy.
          </KasmTypography>
          <KasmTypography sx={{ fontSize: 14, color: 'text.secondary', lineHeight: 1.7 }}>
            While traditional firms focus solely on historical data entry and post-facto compliance, our partners work
            alongside executive boards to engineer tax-efficient corporate holding structures, manage cross-border
            capital inflows under RBI regulations, and automate complex GST reconciliations.
          </KasmTypography>
          <KasmBox sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, pt: 0.5 }}>
            <KasmBox sx={{ p: 2, bgcolor: 'action.hover', borderRadius: 1.5, border: 1, borderColor: 'divider' }}>
              <KasmTypography sx={{ fontSize: 24, fontWeight: 800, lineHeight: 1.25, color: 'primary.main' }}>FRN: 148920W</KasmTypography>
              <KasmTypography sx={{ fontSize: 12, color: 'text.secondary', fontWeight: 500 }}>
                ICAI Firm Registration
              </KasmTypography>
            </KasmBox>
            <KasmBox sx={{ p: 2, bgcolor: 'action.hover', borderRadius: 1.5, border: 1, borderColor: 'divider' }}>
              <KasmTypography sx={{lineHeight: 1.25,  fontSize: 24, fontWeight: 800 }}>3 Raipur Hubs</KasmTypography>
              <KasmTypography sx={{ fontSize: 12, color: 'text.secondary', fontWeight: 500 }}>
                Civil Lines, Shankar Nagar & VIP Road
              </KasmTypography>
            </KasmBox>
          </KasmBox>
        </KasmStack>

        <KasmBox sx={{ borderRadius: 2, overflow: 'hidden', boxShadow: 4, border: 1, borderColor: 'divider' }}>
          <KasmBox
            component="img"
            src="/images/about-firm.svg"
            alt="KASM & Co. Boardroom"
            sx={{ width: '100%', height: 320, objectFit: 'cover', display: 'block' }}
          />
        </KasmBox>
      </KasmBox>

      <KasmBox component="section">
        <SectionIntro
          eyebrow={
            <KasmTypography sx={{ fontSize: 12, fontWeight: 800, color: 'primary.main', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              Practice Leadership
            </KasmTypography>
          }
          title={
            <KasmTypography component="h2" sx={{ fontSize: 28, fontWeight: 800, lineHeight: 1.25, letterSpacing: '-0.02em' }}>
              Meet the Senior Partners Behind KASM & Co.
            </KasmTypography>
          }
          subtitle={
            <KasmTypography sx={{ fontSize: 14, color: 'text.secondary' }}>
              Every client engagement is directed by veteran Chartered Accountants with deep domain mastery.
            </KasmTypography>
          }
        />

        <KasmBox
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
            gap: publicGaps.cardGrid,
            alignItems: 'stretch',
          }}
        >
          {leadershipTeam.map((partner) => (
            <PartnerCard
              key={partner.id}
              partner={partner}
              onConsult={() => openConsultation(undefined, { id: partner.id, name: partner.name })}
            />
          ))}
        </KasmBox>
      </KasmBox>

      <PublicBand bleed sx={navyBandSx}>
        <SectionIntro
          eyebrow={
            <KasmTypography sx={{ fontSize: 12, fontWeight: 800, color: 'gold.main', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              Guiding Ethos
            </KasmTypography>
          }
          title={
            <KasmTypography component="h2" sx={{ fontSize: 28, fontWeight: 800, lineHeight: 1.25, color: 'common.white', letterSpacing: '-0.02em' }}>
              Our Core Pillars of Practice
            </KasmTypography>
          }
        />

        <KasmBox
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', lg: 'repeat(4, 1fr)' },
            gap: publicGaps.cardGrid,
          }}
        >
          {corePillars.map((pillar) => (
            <Card
              key={pillar.title}
              elevation={0}
              component="article"
              sx={{
                p: marketingCardPadding,
                bgcolor: 'rgba(30,41,59,0.65)',
                borderRadius: 2.5,
                border: '1px solid rgba(51,65,85,0.85)',
                color: 'common.white',
                height: '100%',
              }}
            >
              <KasmStack spacing={1.5}>
                <KasmBox sx={{ color: 'gold.main' }}>
                  <KasmIcon name={pillar.icon} size={28} />
                </KasmBox>
                <KasmTypography component="h3" sx={{ fontWeight: 800, lineHeight: 1.3, fontSize: 18, color: 'common.white' }}>
                  {pillar.title}
                </KasmTypography>
                <KasmTypography sx={{ fontSize: 12, color: 'rgba(203,213,225,1)', lineHeight: 1.7 }}>
                  {pillar.desc}
                </KasmTypography>
              </KasmStack>
            </Card>
          ))}
        </KasmBox>
      </PublicBand>

      <KasmStack spacing={2} sx={{ textAlign: 'center', maxWidth: 800, mx: 'auto' }}>
        <KasmTypography component="h2" sx={{lineHeight: 1.25,  fontSize: { xs: 24, sm: 28 }, fontWeight: 800 }}>
          Work with Raipur’s Leading Chartered Accountants
        </KasmTypography>
        <KasmTypography sx={{ fontSize: 14, color: 'text.secondary', maxWidth: 480, mx: 'auto' }}>
          Contact our senior partners to discuss tax planning, statutory audits, or corporate restructuring for your
          company.
        </KasmTypography>
        <KasmBox sx={{ pt: 1 }}>
          <Button
            variant="contained"
            onClick={() => openConsultation()}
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
            Schedule Partner Meeting
          </Button>
        </KasmBox>
      </KasmStack>
    </PublicPage>
  );
};
