import React from 'react';
import PropTypes from 'prop-types';
import { KasmBox, KasmIcon, KasmStack, KasmTypography } from '../common/package';

/** Public website spacing and rich surface tokens (MUI sx). */
export const publicGaps = {
  home: { xs: '80px', sm: '112px' },
  standard: '64px',
  titleToGrid: 6,
  sectionTitle: 1.5,
  cardGrid: 3,
  insightGrid: 4,
  twoCol: 6,
  cta: 2,
};

export const publicColumnSx = {
  width: '100%',
  maxWidth: 1280,
  mx: 'auto',
  px: { xs: 2, sm: 4 },
  boxSizing: 'border-box',
};

export const publicPageSx = {
  ...publicColumnSx,
  padding: { xs: '0px 16px 64px', sm: '0px 32px 64px' },
};

export const marketingCardSx = {
  borderRadius: 2,
  border: '1px solid',
  borderColor: (theme) =>
    theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.10)' : '#e3e1eb',
  bgcolor: 'background.paper',
  boxShadow: 'none',
  transition: 'transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease',
};

export const marketingCardHoverSx = {
  ...marketingCardSx,
  '&:hover': {
    transform: 'translateY(-3px)',
    borderColor: (theme) =>
      theme.palette.mode === 'dark' ? 'rgba(142, 162, 232, 0.45)' : 'rgba(0, 40, 142, 0.30)',
    boxShadow: (theme) =>
      theme.palette.mode === 'dark'
        ? '0px 14px 36px rgba(0, 0, 0, 0.42)'
        : '0px 12px 32px rgba(15, 23, 42, 0.10)',
  },
};

export const tintedPanelSx = {
  borderRadius: 3,
  p: { xs: 4, sm: 6 },
  border: '1px solid',
  borderColor: (theme) =>
    theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.10)' : 'rgba(196, 197, 213, 0.45)',
  bgcolor: (theme) =>
    theme.palette.mode === 'dark' ? '#1a2744' : 'rgba(218, 226, 253, 0.32)',
};

export const ctaBannerSx = {
  background: 'linear-gradient(90deg, #00288e 0%, #173bab 50%, #131b2e 100%)',
  borderRadius: 3,
  p: { xs: 4, sm: 7 },
  color: 'common.white',
  boxShadow: '0px 20px 45px rgba(19, 27, 46, 0.24)',
  overflow: 'hidden',
};

/** 24px card padding — never portal p:2 */
export const marketingCardPadding = 3;

/**
 * Display headings must set lineHeight when overriding fontSize.
 * KasmTypography defaults to body1 (14/20), so large fontSize alone collapses lines.
 */
export const publicH1Sx = {
  fontSize: { xs: 36, sm: 48 },
  fontWeight: 800,
  letterSpacing: '-0.03em',
  lineHeight: 1.15,
};

export const publicH1HeroSx = {
  fontSize: { xs: 36, sm: 48, lg: 56 },
  fontWeight: 800,
  letterSpacing: '-0.03em',
  lineHeight: 1.12,
};

export const publicH2Sx = {
  fontSize: { xs: 28, sm: 36 },
  fontWeight: 800,
  letterSpacing: '-0.02em',
  lineHeight: 1.2,
};

export const publicH2SmSx = {
  fontSize: 28,
  fontWeight: 800,
  letterSpacing: '-0.02em',
  lineHeight: 1.25,
};

export const publicH3Sx = {
  fontSize: 20,
  fontWeight: 800,
  letterSpacing: '-0.02em',
  lineHeight: 1.3,
};

export const publicHeaderSx = {
  py: { xs: 7, sm: 8 },
  textAlign: 'center',
  borderBottom: '1px solid',
  borderColor: 'divider',
  background: (theme) =>
    theme.palette.mode === 'dark'
      ? 'linear-gradient(180deg, #1a2336 0%, #0e1424 100%)'
      : 'linear-gradient(180deg, #eef2f7 0%, #f4f6fb 100%)',
};

export const navyBandSx = {
  py: { xs: 8, sm: 10 },
  bgcolor: (theme) => (theme.palette.mode === 'dark' ? '#161f33' : '#131b2e'),
  color: 'common.white',
};

export function PublicPage({ children, rhythm = 'standard' }) {
  const gap = rhythm === 'home' ? publicGaps.home : publicGaps.standard;
  return (
    <KasmStack spacing={0} sx={{ ...publicPageSx, gap }}>
      {children}
    </KasmStack>
  );
}

PublicPage.propTypes = {
  children: PropTypes.node,
  rhythm: PropTypes.oneOf(['home', 'standard']),
};

export function PublicBand({ children, bleed = false, sx, innerSx }) {
  if (!bleed) {
    return (
      <KasmBox component="section" sx={sx}>
        {children}
      </KasmBox>
    );
  }

  return (
    <KasmBox
      component="section"
      sx={[
        {
          width: '100vw',
          position: 'relative',
          left: '50%',
          transform: 'translateX(-50%)',
          boxSizing: 'border-box',
        },
        sx,
      ]}
    >
      <KasmBox sx={[publicColumnSx, innerSx]}>{children}</KasmBox>
    </KasmBox>
  );
}

PublicBand.propTypes = {
  children: PropTypes.node,
  bleed: PropTypes.bool,
  sx: PropTypes.oneOfType([PropTypes.object, PropTypes.array, PropTypes.func]),
  innerSx: PropTypes.object,
};

export function SectionIntro({ eyebrow, title, subtitle, align = 'center', maxWidth = 720 }) {
  return (
    <KasmStack
      spacing={publicGaps.sectionTitle}
      sx={{
        textAlign: align,
        maxWidth,
        mx: align === 'center' ? 'auto' : 0,
        mb: publicGaps.titleToGrid,
      }}
    >
      {eyebrow}
      {title}
      {subtitle}
    </KasmStack>
  );
}

export function GoldEyebrow({ icon, children, align = 'left', sx }) {
  return (
    <KasmStack
      direction="row"
      spacing={1}
      sx={{
        alignItems: 'center',
        justifyContent: align === 'center' ? 'center' : 'flex-start',
        color: '#D4AF37',
        ...sx,
      }}
    >
      {icon ? <KasmIcon name={icon} size={16} /> : null}
      <KasmTypography
        component="span"
        sx={{
          fontSize: 12,
          fontWeight: 800,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: '#D4AF37',
        }}
      >
        {children}
      </KasmTypography>
    </KasmStack>
  );
}

GoldEyebrow.propTypes = {
  icon: PropTypes.string,
  children: PropTypes.node,
  align: PropTypes.oneOf(['left', 'center']),
  sx: PropTypes.object,
};

SectionIntro.propTypes = {
  eyebrow: PropTypes.node,
  title: PropTypes.node,
  subtitle: PropTypes.node,
  align: PropTypes.oneOf(['left', 'center']),
  maxWidth: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
};
