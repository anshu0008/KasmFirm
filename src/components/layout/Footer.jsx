import React from 'react';
import { Link } from 'react-router-dom';
import { KasmBox, KasmStack, KasmTypography } from '../common/package';
import { initialServices, offices } from '../../data/mockData';
import { NewsletterSubscribeForm } from '../common/NewsletterSubscribeForm';
import { publicColumnSx } from './publicRhythm';

const linkSx = {
  color: 'rgba(148,163,184,1)',
  textDecoration: 'none',
  fontSize: 12,
  display: 'inline-flex',
  alignItems: 'center',
  gap: 0.75,
  '&:hover': { color: 'common.white' },
};

const LEGAL_LINKS = [
  { to: '/privacy', label: 'Privacy Policy' },
  { to: '/terms', label: 'Terms of Service' },
  { to: '/ethics', label: 'ICAI Ethics' },
];

export const Footer = () => {
  return (
    <KasmBox
      component="footer"
      sx={{
        bgcolor: '#131b2e',
        color: 'rgba(203,213,225,0.95)',
        pt: 8,
        pb: 6,
        borderTop: '1px solid',
        borderColor: 'rgba(30,41,59,1)',
      }}
    >
      <KasmBox sx={publicColumnSx}>
        <KasmBox
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              md: 'repeat(2, 1fr)',
              lg: '2fr 1fr 1fr 1fr',
            },
            gap: 5,
            pb: 6,
            borderBottom: '1px solid',
            borderColor: 'rgba(30,41,59,1)',
          }}
        >
          <KasmStack spacing={3}>
            <KasmStack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
              <KasmBox
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: 1.5,
                  bgcolor: 'primary.main',
                  color: 'primary.contrastText',
                  display: 'grid',
                  placeItems: 'center',
                  fontWeight: 800, lineHeight: 1.3,
                  fontSize: 20,
                  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.2)',
                }}
              >
                K
              </KasmBox>
              <KasmBox>
                <KasmTypography sx={{ fontWeight: 800, lineHeight: 1.3, fontSize: 18, color: 'common.white', letterSpacing: '-0.02em' }}>
                  KASM{' '}
                  <KasmBox component="span" sx={{ color: '#3755c3', fontWeight: 500 }}>
                    &
                  </KasmBox>{' '}
                  CO.
                </KasmTypography>
                <KasmTypography
                  sx={{
                    fontSize: 10,
                    fontWeight: 800,
                    letterSpacing: '0.14em',
                    textTransform: 'uppercase',
                    color: 'gold.main',
                  }}
                >
                  Chartered Accountants
                </KasmTypography>
              </KasmBox>
            </KasmStack>

            <KasmTypography sx={{ fontSize: 14, color: 'rgba(148,163,184,1)', lineHeight: 1.7, maxWidth: 360 }}>
              Strategic financial leadership, direct tax advisory, statutory assurance, and international FEMA
              compliance for growing enterprises, startups, and private family offices.
            </KasmTypography>

            <KasmStack spacing={1}>
              <KasmTypography
                sx={{
                  fontSize: 12,
                  fontWeight: 800,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: 'rgba(203,213,225,1)',
                }}
              >
                Subscribe to Weekly Intelligence
              </KasmTypography>
              <NewsletterSubscribeForm variant="inline" source="Footer Subscription" />
            </KasmStack>
          </KasmStack>

          <KasmBox>
            <KasmTypography
              component="h4"
              sx={{
                color: 'gold.main',
                fontWeight: 800,
                fontSize: 14,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                mb: 2,
              }}
            >
              Practice Areas
            </KasmTypography>
            <KasmStack component="ul" spacing={1.25} sx={{ listStyle: 'none', m: 0, p: 0 }}>
              {initialServices.slice(0, 6).map((service) => (
                <KasmBox component="li" key={service.id}>
                  <KasmBox component={Link} to={`/services/${service.slug}`} sx={linkSx}>
                    <KasmBox component="span" sx={{ color: 'rgba(71,85,105,1)' }}>
                      ›
                    </KasmBox>
                    {service.title}
                  </KasmBox>
                </KasmBox>
              ))}
              <KasmBox component="li">
                <KasmBox
                  component={Link}
                  to="/services"
                  sx={{ ...linkSx, color: '#3755c3', fontWeight: 700, '&:hover': { color: 'common.white' } }}
                >
                  View All Services →
                </KasmBox>
              </KasmBox>
            </KasmStack>
          </KasmBox>

          <KasmBox>
            <KasmTypography
              component="h4"
              sx={{
                color: 'gold.main',
                fontWeight: 800,
                fontSize: 14,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                mb: 2,
              }}
            >
              Company
            </KasmTypography>
            <KasmStack component="ul" spacing={1.25} sx={{ listStyle: 'none', m: 0, p: 0 }}>
              {[
                ['/', 'Home'],
                ['/about', 'About Our Firm & Partners'],
                ['/services', 'Services Directory'],
                ['/insights', 'Insights & Market Briefs'],
                ['/contact', 'Office Locations'],
                ['/admin/login', 'Staff & Partner Login'],
              ].map(([to, label]) => (
                <KasmBox component="li" key={to + label}>
                  <KasmBox
                    component={Link}
                    to={to}
                    sx={{
                      ...linkSx,
                      ...(to === '/admin/login'
                        ? { color: 'rgba(100,116,139,1)', '&:hover': { color: 'rgba(203,213,225,1)' } }
                        : {}),
                    }}
                  >
                    {label}
                  </KasmBox>
                </KasmBox>
              ))}
            </KasmStack>
          </KasmBox>

          <KasmBox>
            <KasmTypography
              component="h4"
              sx={{
                color: 'gold.main',
                fontWeight: 800,
                fontSize: 14,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                mb: 2,
              }}
            >
              Raipur Offices
            </KasmTypography>
            <KasmStack spacing={2}>
              {offices.map((office) => (
                <KasmBox key={office.id}>
                  <KasmTypography sx={{ fontWeight: 700, fontSize: 12, color: 'rgba(226,232,240,1)' }}>
                    {office.shortName}
                  </KasmTypography>
                  <KasmTypography sx={{ fontSize: 11, color: 'rgba(148,163,184,1)' }}>
                    {office.footerAddress}
                  </KasmTypography>
                </KasmBox>
              ))}
            </KasmStack>
          </KasmBox>
        </KasmBox>

        <KasmStack
          spacing={1}
          sx={{
            py: 3,
            borderBottom: '1px solid',
            borderColor: 'rgba(30,41,59,1)',
            fontSize: 11,
            color: 'rgba(100,116,139,1)',
            lineHeight: 1.7,
          }}
        >
          <KasmTypography sx={{ fontWeight: 700, fontSize: 11, color: 'rgba(148,163,184,1)' }}>
            ICAI Compliance Notice:
          </KasmTypography>
          <KasmTypography sx={{ fontSize: 11, color: 'inherit', lineHeight: 1.7 }}>
            As per the guidelines issued by the Institute of Chartered Accountants of India (ICAI), Chartered
            Accountants in India are not permitted to solicit clients or advertise their services. The content on
            this website is solely intended for informational purposes and to facilitate communication between the
            firm and existing clients or interested users upon their explicit request. It does not constitute formal
            legal or tax counsel.
          </KasmTypography>
        </KasmStack>

        <KasmStack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
          sx={{
            pt: 3,
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: 12,
            color: 'rgba(100,116,139,1)',
          }}
        >
          <KasmTypography sx={{ fontSize: 12, color: 'inherit' }}>
            © {new Date().getFullYear()} KASM & Co. Chartered Accountants. All rights reserved. FRN: 148920W.
          </KasmTypography>
          <KasmStack direction="row" spacing={3} sx={{ alignItems: 'center' }}>
            {LEGAL_LINKS.map(({ to, label }, index) => (
              <React.Fragment key={to}>
                {index > 0 && <KasmTypography component="span">•</KasmTypography>}
                <KasmBox
                  component={Link}
                  to={to}
                  sx={{
                    fontSize: 12,
                    color: 'inherit',
                    textDecoration: 'none',
                    '&:hover': { color: 'rgba(148,163,184,1)' },
                  }}
                >
                  {label}
                </KasmBox>
              </React.Fragment>
            ))}
          </KasmStack>
        </KasmStack>
      </KasmBox>
    </KasmBox>
  );
};
