// @ts-nocheck
/* eslint-disable react/prop-types */
import React, { useMemo } from 'react';
import { Alert } from '@mui/material';

import { ReactComponent as CheckIcon } from '../assets/icons/check.svg';
import { ReactComponent as InfoIcon } from '../assets/icons/info.svg';
import { ReactComponent as ErrorIcon } from '../assets/icons/circle-alert.svg';
import { ReactComponent as WarningIcon } from '../assets/icons/triangle-alert.svg';
import { ReactComponent as CircleCheckIcon } from '../assets/icons/circle-check.svg';
import KasmBox from './KasmBox';
import KasmTypography from './KasmTypography';

// icon map
const ICON_MAP = {
  success: { text: CheckIcon, default: CircleCheckIcon },
  info: { text: InfoIcon, default: InfoIcon },
  error: { text: ErrorIcon, default: ErrorIcon },
  warning: { text: WarningIcon, default: WarningIcon },
};

const ICON_COLOR = (variant, color, theme) => {
  if (variant === 'text' && color === 'success') {
    return theme.palette.skyBlue[50];
  }
  if (variant === 'filled') {
    return theme.palette[color].contrastText;
  }

  return 'inherit';
};

// Common base styles for alert container
const BASE_ALERT_STYLES = {
  width: '100%',
  display: 'flex',
  alignItems: 'flex-start',
  boxSizing: 'border-box',
};

const ALERT_TYPE_STYLES = {
  alertMessage: (theme) => ({
    ...theme.typography.caption,
    borderRadius: '4px',
    padding: '8px 16px',
    gap: '8px',
  }),
  snackbarMessage: (theme) => ({
    ...theme.typography.body2,
    minHeight: '54px',
    borderRadius: '6px',
    gap: '8px',
  }),
};

// Common icon box styles
const BASE_ICON_BOX_STYLES = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
};

// Filled / emphasised alerts use the medium-weight variant of the type's size
const MEDIUM_TEXT_VARIANT = {
  alertMessage: 'captionMedium',
  snackbarMessage: 'subtitle1',
};

// Common variant-specific style helpers
const filledVariant = (theme, color, type) => ({
  ...theme.typography[MEDIUM_TEXT_VARIANT[type]],
  backgroundColor: theme.palette[color].main,
  color: theme.palette[color].contrastText,
});

const lightVariant = (theme, color, type) => {
  if (color === 'success') {
    return {
      backgroundColor: theme.palette.background.default,
      color: theme.palette.text.primary,
      border: `1px solid ${theme.palette.grey[60]}`,
    };
  }
  if (color === 'error') {
    return {
      backgroundColor: theme.palette.error[20],
      color: theme.palette.error[70],
      border: `1px solid ${theme.palette.grey[60]}`,
    };
  }
  if (color === 'warning') {
    return {
      backgroundColor: theme.palette.warning[20],
      color: theme.palette.warning[80],
      border: `1px solid ${theme.palette.grey[60]}`,
    };
  }
  if (color === 'info') {
    if (theme.palette.mode === 'dark') {
      return {
        backgroundColor: theme.palette.action.hover,
        color: theme.palette.text.primary,
        border: `1px solid ${theme.palette.info.main}`,
      };
    }

    // Use different blue for alertMessage vs snackbarMessage
    return {
      backgroundColor:
        type === 'alertMessage'
          ? theme.palette.blue[10]
          : theme.palette.lavenderBlue[10],
      color: theme.palette.text.primary,
      border:
        type === 'alertMessage'
          ? `1px solid ${theme.palette.skyBlue[30]}`
          : `1px solid ${theme.palette.lavenderBlue[30]}`,
    };
  }
  return {};
};

const textVariant = (theme, color, type) => {
  if (color === 'success') {
    return {
      backgroundColor: 'transparent',
      ...theme.typography[MEDIUM_TEXT_VARIANT[type]],
      color: theme.palette.skyBlue[50],
      border: `1px solid ${theme.palette.grey[60]}`,
    };
  }
  return {
    backgroundColor: 'transparent',
    color: theme.palette[color].main,
  };
};

const VARIANT_MAP = {
  alertMessage: {
    filled: (theme, color) => filledVariant(theme, color, 'alertMessage'),
    light: (theme, color) => lightVariant(theme, color, 'alertMessage'),
    text: (theme, color) => textVariant(theme, color, 'alertMessage'),
  },
  snackbarMessage: {
    filled: (theme, color) => filledVariant(theme, color, 'snackbarMessage'),
    light: (theme, color) => lightVariant(theme, color, 'snackbarMessage'),
    text: (theme, color) => textVariant(theme, color, 'snackbarMessage'),
  },
};

const getAriaProps = (color) => ({
  role: color === 'error' || color === 'warning' ? 'alert' : 'status',
  'aria-live':
    color === 'error' || color === 'warning' ? 'assertive' : 'polite',
});

const KasmAlert = React.forwardRef(
  (
    {
      children,
      message,
      variant = 'light',
      color = 'success',
      severity,
      icon = true,
      type = 'alertMessage', // 'alertMessage' | 'snackbarMessage'
      messageVariant = type === 'alertMessage' ? 'caption' : 'body2',
      noWrap = false,
      action,
      onClose,
      sx,
    },
    ref
  ) => {
    const resolvedMessage = message ?? children;
    const resolvedColor = severity ?? color;

    // Unified icon logic
    const Icon =
      ICON_MAP[resolvedColor]?.[variant === 'text' ? 'text' : 'default'];
    const iconBoxSx = useMemo(
      () => (theme) => ({
        ...BASE_ICON_BOX_STYLES,
        height: type === 'snackbarMessage' ? 24 : 16,
        width: type === 'snackbarMessage' ? 24 : 16,
        color: ICON_COLOR(variant, resolvedColor, theme),
      }),
      [type, variant, resolvedColor]
    );

    const iconElement = useMemo(() => {
      if (!icon) return null;
      if (React.isValidElement(icon)) return icon;
      if (!Icon) return null;
      return (
        <KasmBox sx={iconBoxSx}>
          <Icon width={16} height={16} />
        </KasmBox>
      );
    }, [icon, Icon, iconBoxSx]);

    // Style logic
    const alertSx = useMemo(
      () => (theme) => ({
        ...BASE_ALERT_STYLES,
        ...ALERT_TYPE_STYLES[type](theme),
        ...VARIANT_MAP[type][variant](theme, resolvedColor),
        '& .MuiAlert-message': {
          padding: 0,
          minWidth: 0,
          flex: 1,
          whiteSpace: noWrap ? 'nowrap' : 'normal',
          overflow: noWrap ? 'hidden' : 'visible',
          textOverflow: noWrap ? 'ellipsis' : 'clip',
          overflowWrap: noWrap ? 'normal' : 'anywhere',
          wordBreak: noWrap ? 'normal' : 'break-word',
        },
        '& .MuiAlert-icon': { padding: 0, marginRight: 0 },
        ...(typeof sx === 'function' ? sx(theme) : sx),
      }),
      [type, variant, resolvedColor, noWrap, sx]
    );

    const ariaProps = useMemo(
      () => getAriaProps(resolvedColor),
      [resolvedColor]
    );

    const messageNode = (
      <KasmTypography
        variant={messageVariant}
        component="div"
        noWrap={noWrap}
        sx={{
          color: 'inherit',
          whiteSpace: noWrap ? 'nowrap' : 'normal',
          overflow: noWrap ? 'hidden' : 'visible',
          textOverflow: noWrap ? 'ellipsis' : 'clip',
          overflowWrap: noWrap ? 'normal' : 'anywhere',
          wordBreak: noWrap ? 'normal' : 'break-word',
        }}
      >
        {resolvedMessage}
      </KasmTypography>
    );

    return (
      <Alert
        {...ariaProps}
        ref={ref}
        aria-atomic="true"
        tabIndex={0}
        icon={iconElement}
        severity={resolvedColor}
        action={action}
        onClose={onClose}
        sx={alertSx}
      >
        {messageNode}
      </Alert>
    );
  }
);

KasmAlert.displayName = 'KasmAlert';

export default KasmAlert;
