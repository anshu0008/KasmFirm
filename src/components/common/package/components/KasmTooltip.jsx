// KasmTooltip.jsx
// @ts-nocheck
/* eslint-disable react/prop-types */
import React from 'react';
import { Tooltip, Link } from '@mui/material';
import KasmBox from './KasmBox';
import KasmTypography from './KasmTypography';
import KasmButton from './KasmButton';
import { ReactComponent as InfoOutlinedIcon } from '../assets/icons/info.svg';
import { ReactComponent as ArrowRightIcon } from '../assets/icons/arrow-right.svg';

const SURFACE = { padding: '12px 16px', borderRadius: '8px' };

// Transparent chrome: the content paints its own surface.
const transparentSx = (theme) => ({
  padding: 0,
  maxWidth: 'none',
  backgroundColor: 'transparent',
  boxShadow: 'none',
  color: 'inherit',
  '& .MuiTypography-root': { color: 'inherit' },
  '& .landscape-relation-tooltip .MuiTypography-body5, & .landscape-title-card .MuiTypography-body5':
    { color: `${theme.palette?.tooltip?.labelText} !important` },
});

// Light card used by the info and rich variants.
const cardSx = (theme) => {
  const { surfaceBackground, surfaceText, surfaceBorder } =
    theme.palette?.tooltip ?? {};
  return {
    ...SURFACE,
    wordBreak: 'break-word',
    backgroundColor: surfaceBackground,
    color: `${surfaceText} !important`,
    border: `1px solid ${surfaceBorder}`,
    boxShadow: 3,
    '& .MuiTypography-root': { color: 'inherit !important' },
    '& .MuiTooltip-arrow': {
      color: surfaceBackground,
      '&::before': { border: `1px solid ${surfaceBorder}` },
    },
  };
};

const VARIANT_SX = {
  default: (theme) => ({
    ...SURFACE,
    padding: '4px 8px',
    maxWidth: '360px',
    whiteSpace: 'pre-line',
    wordBreak: 'break-word',
    boxShadow: 'none',
    backgroundColor: theme.palette?.tooltip?.background,
    color: `${theme.palette?.tooltip?.text} !important`,
    '& .MuiTypography-root': {
      color: `${theme.palette?.tooltip?.text} !important`,
    },
    '& .MuiTooltip-arrow': { color: theme.palette?.tooltip?.background },
  }),
  info: (theme) => ({
    ...cardSx(theme),
    maxWidth: '320px',
    '& .MuiTypography-body3': {
      color: `${theme.palette?.tooltip?.surfaceSecondaryText} !important`,
    },
  }),
  rich: (theme) => ({
    ...cardSx(theme),
    maxWidth: '400px',
    maxHeight: '200px',
    overflow: 'auto',
  }),
  guided: (theme) => ({
    ...transparentSx(theme),
    '& .MuiTypography-root': {
      color: `${theme.palette?.tooltip?.guidedText} !important`,
    },
    '& .MuiTypography-subtitle3, & .MuiLink-root': {
      color: `${theme.palette?.tooltip?.guidedAccent} !important`,
    },
  }),
  content: transparentSx,
};

// Tooltips are portalled outside the zoomed #root (see App.css), so the inner
// box is zoomed to match the app.
const BASE_SX = { zoom: 'var(--app-compact-zoom, 1)' };

const isEmptyTitle = (title) =>
  title == null ||
  title === false ||
  (typeof title === 'string' && title.trim() === '');

const GuidedContent = ({
  title,
  subtitle,
  currentStep,
  totalSteps,
  learnMoreLink,
  onSkip,
  onNext,
}) => (
  <KasmBox
    role="dialog"
    aria-modal="false"
    aria-labelledby={title ? 'guided-tooltip-title' : undefined}
    aria-describedby={subtitle ? 'guided-tooltip-description' : undefined}
    sx={{
      backgroundColor: 'background.default',
      color: 'text.primary',
      borderRadius: '12px',
      padding: '20px',
      maxWidth: '400px',
      boxShadow: 4,
    }}
  >
    {currentStep && totalSteps && (
      <KasmBox sx={{ mb: 1 }}>
        <KasmTypography variant="captionMedium">
          {currentStep}/{totalSteps}
        </KasmTypography>
      </KasmBox>
    )}
    {title && (
      <KasmBox sx={{ mb: 1 }}>
        <KasmTypography
          id="guided-tooltip-title"
          variant="h4"
          component="span"
        >
          {title}
        </KasmTypography>
      </KasmBox>
    )}
    {subtitle && (
      <KasmBox sx={{ mb: 2 }}>
        <KasmTypography id="guided-tooltip-description" variant="body1">
          {subtitle}
        </KasmTypography>
      </KasmBox>
    )}
    {learnMoreLink && (
      <Link
        href={learnMoreLink}
        target="_blank"
        rel="noopener noreferrer"
        underline="always"
        variant="subtitle1"
        aria-label={`Learn more about ${title || 'this feature'}`}
        sx={{
          color: 'primary.main',
          mb: 2,
          display: 'inline-block',
          cursor: 'pointer',
        }}
      >
        Learn more
      </Link>
    )}
    <KasmBox
      sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mt: 2 }}
    >
      {onSkip && (
        <KasmButton
          endIcon={<ArrowRightIcon width={16} height={16} />}
          variant="text"
          size="small"
          onClick={onSkip}
        >
          Skip
        </KasmButton>
      )}
      {onNext && (
        <KasmButton
          endIcon={<ArrowRightIcon width={16} height={16} />}
          variant="contained"
          size="small"
          onClick={onNext}
        >
          Next
        </KasmButton>
      )}
    </KasmBox>
  </KasmBox>
);

const InfoContent = ({ title, subtitle, showIcon }) => (
  <KasmBox sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
    {showIcon && (
      <KasmBox
        component={InfoOutlinedIcon}
        aria-hidden
        sx={{
          width: '18px',
          height: '18px',
          flexShrink: 0,
          mt: '2px',
          color: 'text.secondary',
        }}
      />
    )}
    <KasmBox>
      {title && (
        <KasmBox sx={{ mb: 0.5 }}>
          <KasmTypography variant="h6">{title}</KasmTypography>
        </KasmBox>
      )}
      {subtitle && (
        <KasmTypography variant="caption">{subtitle}</KasmTypography>
      )}
    </KasmBox>
  </KasmBox>
);

/**
 * Standard tooltip for the whole platform. Wraps MUI Tooltip; all styling is
 * owned here (variants + theme `palette.tooltip` tokens) and cannot be
 * overridden by callers.
 *
 * Variants:
 * - default: short text on the primary bubble
 * - rich: longer or custom content on a light, scrollable card
 * - info: icon + heading (`title`) + description (`subtitle`) on a light card
 * - guided: onboarding step with Skip / Next
 * - content: transparent chrome for content that paints its own surface
 *
 * @param {React.ReactNode} children - Trigger element
 * @param {React.ReactNode} title - Body (default/rich/content) or heading (info/guided)
 * @param {string} subtitle - Description for info/guided
 * @param {'default'|'rich'|'info'|'guided'|'content'} variant
 * @param {string} placement - Default 'top'
 * @param {boolean} arrow - Default false
 * @param {boolean} open - Controlled open state
 * @param {function} onClose
 * @param {boolean} showIcon - Info icon in the info variant (default true)
 * @param {number} currentStep - Guided only
 * @param {number} totalSteps - Guided only
 * @param {string} learnMoreLink - Guided only
 * @param {function} onSkip - Guided only
 * @param {function} onNext - Guided only
 * @param {boolean} disableHoverListener
 * @param {boolean} disableFocusListener
 * @param {boolean} disableTouchListener
 * Any other props (e.g. `onClick`, `className` injected by a parent such as
 * Chip's `deleteIcon`) are forwarded to the trigger element.
 *
 * @example
 * <KasmTooltip title="Edit">
 *   <KasmIconButton aria-label="Edit"><EditIcon /></KasmIconButton>
 * </KasmTooltip>
 *
 * @example
 * <KasmTooltip variant="info" title="Override" subtitle="Requires justification.">
 *   <span>Details</span>
 * </KasmTooltip>
 */
const KasmTooltip = ({
  children,
  title,
  subtitle,
  variant = 'default',
  placement = 'top',
  arrow = false,
  showIcon = true,
  open,
  onClose,
  disableHoverListener,
  disableFocusListener,
  disableTouchListener,
  currentStep,
  totalSteps,
  learnMoreLink,
  onSkip,
  onNext,
  ...triggerProps
}) => {
  if (!children) return null;

  let content;
  if (variant === 'guided') {
    content = (
      <GuidedContent
        title={title}
        subtitle={subtitle}
        currentStep={currentStep}
        totalSteps={totalSteps}
        learnMoreLink={learnMoreLink}
        onSkip={onSkip}
        onNext={onNext}
      />
    );
  } else if (variant === 'info') {
    content = (
      <InfoContent title={title} subtitle={subtitle} showIcon={showIcon} />
    );
  } else if (isEmptyTitle(title)) {
    return React.isValidElement(children)
      ? React.cloneElement(children, triggerProps)
      : children;
  } else if (typeof title === 'string' || typeof title === 'number') {
    content = (
      <KasmTypography
        variant="captionMedium"
        component="span"
        color="inherit"
      >
        {title}
      </KasmTypography>
    );
  } else {
    content = title;
  }

  return (
    <Tooltip
      {...triggerProps}
      title={content}
      placement={placement}
      arrow={arrow}
      open={open}
      onClose={onClose}
      disableHoverListener={disableHoverListener}
      disableFocusListener={disableFocusListener}
      disableTouchListener={disableTouchListener}
      slotProps={{
        tooltip: { sx: [BASE_SX, VARIANT_SX[variant] ?? VARIANT_SX.default] },
      }}
    >
      {children}
    </Tooltip>
  );
};

export default KasmTooltip;
