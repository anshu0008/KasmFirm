import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Card } from '@mui/material';
import {
  KasmBox,
  KasmDropdownInput,
  KasmIcon,
  KasmInput,
  KasmNoDataPresent,
  KasmStack,
  KasmTypography,
} from '../../components/common/package';
import { initialServices } from '../../data/mockData';
import { useConsultationModal } from '../../context/ConsultationModalContext';
import {
  PublicBand,
  PublicPage,
  marketingCardHoverSx,
  marketingCardPadding,
  publicGaps,
  publicHeaderSx,
} from '../../components/layout/publicRhythm';

export const Services = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBadge, setSelectedBadge] = useState('All');
  const { openConsultation } = useConsultationModal();

  const badges = ['All', ...new Set(initialServices.map((service) => service.badge).filter(Boolean))];
  const badgeOptions = badges.map((b) => ({ label: b, value: b }));

  const filteredServices = initialServices.filter((srv) => {
    const matchesSearch =
      srv.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      srv.shortDescription.toLowerCase().includes(searchQuery.toLowerCase()) ||
      srv.overview.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesBadge = selectedBadge === 'All' || srv.badge === selectedBadge;
    return matchesSearch && matchesBadge;
  });

  const handleBook = (title) => {
    openConsultation(title);
  };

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
            Practice Directory
          </KasmTypography>
          <KasmTypography
            component="h1"
            sx={{ fontSize: { xs: 36, sm: 48 }, fontWeight: 800, lineHeight: 1.15, letterSpacing: '-0.03em' }}
          >
            Institutional Financial Capabilities
          </KasmTypography>
          <KasmTypography sx={{ fontSize: 16, color: 'text.secondary', lineHeight: 1.7, maxWidth: 640, mx: 'auto' }}>
            Comprehensive chartered accountancy, litigation, cross-border remittance, and audit solutions engineered for
            accuracy and regulatory compliance.
          </KasmTypography>

          <KasmStack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1.5}
            sx={{ maxWidth: 640, mx: 'auto', width: '100%', pt: 3 }}
          >
            <KasmBox sx={{ flex: 1 }}>
              <KasmInput
                id="services-search-input"
                name="services-search"
                fullWidth
                size="small"
                placeholder="Search services (e.g. GST, NRI, FEMA, Audit, 80-IAC)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                startAdornment={<KasmIcon name="search" size={18} />}
              />
            </KasmBox>
            <KasmBox sx={{ width: { xs: '100%', sm: 192 } }}>
              <KasmDropdownInput
                id="services-badge-filter"
                name="services-badge"
                size="small"
                fullWidth
                value={selectedBadge}
                onChange={(e) => setSelectedBadge(e.target.value)}
                options={badgeOptions}
                placeholder="Filter"
              />
            </KasmBox>
          </KasmStack>
        </KasmStack>
      </PublicBand>

      <KasmBox component="section">
        <KasmBox
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '1fr 1fr', lg: 'repeat(3, 1fr)' },
            gap: publicGaps.insightGrid,
          }}
        >
          {filteredServices.map((service) => (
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
              <KasmBox sx={{ flex: 1 }}>
                <KasmBox sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                  <KasmBox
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
                  </KasmBox>
                  {service.badge ? (
                    <KasmTypography
                      sx={{
                        fontSize: 11,
                        fontWeight: 800,
                        letterSpacing: '0.06em',
                        textTransform: 'uppercase',
                        bgcolor: 'action.hover',
                        color: 'text.secondary',
                        px: 1.25,
                        py: 0.5,
                        borderRadius: 0.5,
                      }}
                    >
                      {service.badge}
                    </KasmTypography>
                  ) : null}
                </KasmBox>

                <KasmTypography
                  component="h3"
                  sx={{ fontSize: 20, fontWeight: 800, lineHeight: 1.3, mb: 1 }}
                >
                  <KasmBox
                    component={Link}
                    to={`/services/${service.slug}`}
                    sx={{ color: 'inherit', textDecoration: 'none', '&:hover': { color: 'primary.main' } }}
                  >
                    {service.title}
                  </KasmBox>
                </KasmTypography>
                <KasmTypography sx={{ fontSize: { xs: 12, sm: 14 }, color: 'text.secondary', lineHeight: 1.7, mb: 3 }}>
                  {service.shortDescription}
                </KasmTypography>

                <KasmStack spacing={1} sx={{ mb: 3 }}>
                  <KasmTypography
                    sx={{
                      fontSize: 11,
                      fontWeight: 800,
                      letterSpacing: '0.06em',
                      textTransform: 'uppercase',
                      color: 'text.secondary',
                    }}
                  >
                    Core Deliverables
                  </KasmTypography>
                  {service.deliverables.slice(0, 3).map((item) => (
                    <KasmStack key={item} direction="row" spacing={1} sx={{ alignItems: 'flex-start' }}>
                      <KasmBox sx={{ color: 'success.main', mt: '2px' }}>
                        <KasmIcon name="circle-check" size={14} />
                      </KasmBox>
                      <KasmTypography sx={{ fontSize: 12, color: 'text.secondary' }}>{item}</KasmTypography>
                    </KasmStack>
                  ))}
                </KasmStack>
              </KasmBox>

              <KasmBox
                sx={{
                  mt: 'auto',
                  pt: 2,
                  borderTop: 1,
                  borderColor: 'divider',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 1.5,
                }}
              >
                <KasmTypography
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
                  Deep Dive <KasmIcon name="arrow-right" size={14} />
                </KasmTypography>
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => handleBook(service.title)}
                  sx={{
                    borderRadius: '4px',
                    px: 2,
                    py: 0.75,
                    height: 'auto',
                    fontWeight: 700,
                    fontSize: 12,
                    whiteSpace: 'nowrap',
                  }}
                >
                  Book Advisory
                </Button>
              </KasmBox>
            </Card>
          ))}
        </KasmBox>

        {filteredServices.length === 0 && (
          <KasmNoDataPresent
            title="No matching services found"
            message='Try searching with another keyword like "Tax", "GST", "Audit", or "FEMA".'
            variant="iconWithText"
            height="auto"
          >
            <Button
              variant="text"
              onClick={() => {
                setSearchQuery('');
                setSelectedBadge('All');
              }}
              sx={{ borderRadius: '4px', fontWeight: 700 }}
            >
              Reset Filters
            </Button>
          </KasmNoDataPresent>
        )}
      </KasmBox>
    </PublicPage>
  );
};
