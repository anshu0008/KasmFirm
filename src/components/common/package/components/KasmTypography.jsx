// KasmTypography.jsx
// @ts-nocheck
/* eslint-disable react/prop-types */
import React from 'react';
import { Typography as MuiTypography } from '@mui/material';

// Default props as constants
const DEFAULT_VARIANT = 'body1';
const DEFAULT_COMPONENT = undefined; // MUI will auto-determine based on variant
const DEFAULT_ALIGN = 'inherit';
const DEFAULT_COLOR = 'text.primary';
const DEFAULT_GUTTER_BOTTOM = false;
const DEFAULT_NO_WRAP = false;
const DEFAULT_PARAGRAPH = false;

/**
 * KasmTypography - A wrapper around MUI Typography component
 *
 * Used to present design and content clearly and efficiently.
 * Supports various text styles defined in the theme.
 *
 * @component
 * @example
 * // Heading
 * <KasmTypography variant="h1">Main Heading</KasmTypography>
 *
 * @example
 * // Body text with custom styling
 * <KasmTypography
 *   variant="body1"
 *   color="text.secondary"
 *   sx={{ mb: 2 }}
 * >
 *   Paragraph text
 * </KasmTypography>
 *
 * @example
 * // Custom component
 * <KasmTypography variant="h6" component="h2">
 *   Semantic heading
 * </KasmTypography>
 */
const KasmTypography = React.forwardRef(function KasmTypography(
  {
    children,
    variant = DEFAULT_VARIANT,
    component = DEFAULT_COMPONENT,
    align = DEFAULT_ALIGN,
    color = DEFAULT_COLOR,
    gutterBottom = DEFAULT_GUTTER_BOTTOM,
    noWrap = DEFAULT_NO_WRAP,
    paragraph = DEFAULT_PARAGRAPH,
    ellipsis = false,
    href,
    target,
    rel,
    onClick,
    type,
    // Props injected by MUI Tooltip through cloneElement.
    // These must be explicitly forwarded so tooltip hover/focus/touch works.
    onMouseOver,
    onMouseLeave,
    onFocus,
    onBlur,
    onTouchStart,
    onTouchEnd,
    'aria-describedby': ariaDescribedBy,
    className,
    showUnderlineOnHover = false,
    title,
    sx = {},
    // Any other MUI Typography / DOM prop (id, role, tabIndex, aria-*,
    // onKeyDown, style, ...) is passed through unchanged.
    ...rest
  },
  ref
) {
  const typography = (
    <MuiTypography
      {...rest}
      ref={ref}
      variant={variant}
      {...(component ? { component } : {})}
      align={align}
      gutterBottom={gutterBottom}
      noWrap={noWrap}
      {...(paragraph ? { paragraph: true } : {})}
      {...(href !== undefined && { href })}
      {...(target !== undefined && { target })}
      {...(rel !== undefined && { rel })}
      {...(onClick !== undefined && { onClick })}
      {...(type !== undefined && { type })}
      {...(onMouseOver !== undefined && { onMouseOver })}
      {...(onMouseLeave !== undefined && { onMouseLeave })}
      {...(onFocus !== undefined && { onFocus })}
      {...(onBlur !== undefined && { onBlur })}
      {...(onTouchStart !== undefined && { onTouchStart })}
      {...(onTouchEnd !== undefined && { onTouchEnd })}
      {...(ariaDescribedBy !== undefined && {
        'aria-describedby': ariaDescribedBy,
      })}
      {...(className !== undefined && { className })}
      // sx is composed as an array so callers can pass an object, a function
      // or an array (all supported by MUI), with the caller's sx applied last.
      sx={[
        {
          ...(color && { color }),
          ...(component === 'a' && {
            cursor: 'pointer',
            '&:hover': {
              textDecoration: showUnderlineOnHover ? 'underline' : 'none',
            },
          }),
          ...(ellipsis && {
            display: 'block',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            maxWidth: '100%',
          }),
          ...(!noWrap &&
            !ellipsis && {
              whiteSpace: 'normal', // Allow wrapping when noWrap is false
              wordWrap: 'break-word',
            }),
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      // Native tooltip as fallback when not using KasmTooltip
      title={title ?? (ellipsis ? children : undefined)}
    >
      {children}
    </MuiTypography>
  );

  return typography;
});

export default KasmTypography;
