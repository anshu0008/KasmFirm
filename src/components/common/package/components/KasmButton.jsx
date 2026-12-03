// @ts-nocheck
/* eslint-disable react/prop-types */
import React from 'react';
import { Button } from '@mui/material';
import useControlHeight from '../hooks/useControlHeight';

// KEY DESIGN TOKENS
const BUTTON_BORDER_RADIUS = 0.5; // 4px
const GAP_BETWEEN_ICON_AND_TEXT = 0.5; // 4px

/**
 * KasmButton - A comprehensive button component built on MUI Button
 *
 * @component
 * @description
 * KasmButton is a wrapper around Material-UI's Button component that extends its functionality
 * with custom shape variants and variant styles. Visual styling is owned by the theme and this
 * wrapper, so `sx` and `style` are intentionally not forwarded. Every other prop (className,
 * aria-*, data-*, component, href, form, value, tabIndex, autoFocus, loading, event handlers, ...)
 * is passed through to the underlying MUI Button, and the ref is forwarded to its root element.
 *
 * @param {React.ReactNode} children - The content of the component
 * @param {string} variant - The variant to use: 'contained' | 'outlined' | 'text' | 'link' | 'error'
 * @param {string} color - The color of the component: 'primary' | 'secondary' | 'success' | 'error' | 'info' | 'warning'
 * @param {string} size - The size of the component: 'small' | 'medium' | 'large'
 * @param {string} shape - Custom shape variant: 'pill' | 'circle' | 'square' | 'rectangle' | 'sharp' | 'block'
 * @param {boolean} disabled - If true, the component is disabled
 * @param {React.ReactNode} startIcon - Element placed before the children
 * @param {React.ReactNode} endIcon - Element placed after the children
 * @param {boolean} fullWidth - If true, the button will take up the full width
 * @param {string|number} minWidth - Minimum width for the button (e.g., '100px', 100)
 * @param {string|number} maxWidth - Maximum width for the button (e.g., '500px', 500)
 * @param {function} onClick - Click handler function
 * @param {string} href - The URL to link to when button is clicked
 * @param {React.ElementType} component - The component used for the root node
 * @param {string} title - Tooltip text shown on hover
 * @param {string} type - The type of button: 'button' | 'submit' | 'reset'
 * @param {string} name - Name attribute for form submission
 * @param {string} value - Value attribute for form submission
 * @param {boolean} autoFocus - If true, the button will be focused when mounted
 * @param {string} id - HTML id attribute
 * @param {string} className - Additional CSS class name (use for theme className variants)
 * @param {boolean} loading - If true, shows the MUI loading indicator and disables the button
 * @param {React.Ref} ref - Forwarded to the root button element (required by Tooltip, Menu anchors)
 *
 * @returns {React.ReactElement} A button element
 */
const KasmButton = ({
  children,
  id,
  onClick,
  title,
  type = 'button',
  name,
  variant = 'contained',
  color = 'primary',
  size = 'medium',
  shape,
  disabled = false,
  startIcon,
  endIcon,
  fullWidth = false,
  minWidth,
  maxWidth,
  ariaLabel,
  // Styling is owned by the theme and this wrapper; inline overrides are intentionally dropped.
  sx: _sx,
  style: _style,
  // React 19: ref is a regular prop, forwarded to the root button element.
  ref,
  ...rest
}) => {
  const { sx: controlSx } = useControlHeight(size);
  const DEFAULT_BUTTON_PROPS = {
    disableElevation: true,
    disableRipple: false,
    disableFocusRipple: true,
    focusRipple: false,
    centerRipple: false,
    touchRippleRef: undefined,
    TouchRippleProps: undefined,
  };

  const getVariantStyles = (theme) => {
    const errorMain = theme.palette.error?.main || '#ba1a1a';
    const paper = theme.palette.background?.paper || '#ffffff';

    const variantStyleMap = {
      text: {},
      link: {
        typography: 'captionMedium',
        minWidth: 'auto',
        padding: 0,
        textDecoration: 'none',
        '&&:hover': {
          backgroundColor: 'transparent !important',
          textDecoration: 'underline !important',
        },
      },
      contained: {
        borderRadius: BUTTON_BORDER_RADIUS,
        padding: `0 ${size === 'small' ? '10px' : '16px'} !important`,
      },
      outlined: {
        padding: `0 ${size === 'small' ? '10px' : '16px'} !important`,
        borderRadius: BUTTON_BORDER_RADIUS,
        background: theme.palette.background?.default,
        border: `1px solid ${theme.palette.divider}`,
      },
      // White surface + red label for destructive secondary actions
      error: {
        padding: `0 ${size === 'small' ? '10px' : '16px'} !important`,
        borderRadius: BUTTON_BORDER_RADIUS,
        backgroundColor: `${paper} !important`,
        color: `${errorMain} !important`,
        border: `1px solid ${errorMain}`,
        '&:hover': {
          backgroundColor: `${paper} !important`,
          color: `${errorMain} !important`,
          borderColor: errorMain,
        },
        '&.Mui-disabled': {
          backgroundColor: paper,
          color: theme.palette.error?.light || errorMain,
          borderColor: theme.palette.divider,
          opacity: 0.6,
        },
      },
    };
    return variantStyleMap[variant] ?? {};
  };

  const getShapeStyles = () => {
    if (!shape) return {};

    const shapeStyleMap = {
      pill: {
        borderRadius: 16,
      },
      circle: {
        borderRadius: '50%',
        minWidth: 40,
        width: 40,
        height: 40,
        padding: 0,
        '&.MuiButton-sizeSmall': {
          minWidth: 32,
          width: 32,
          height: 32,
        },
        '&.MuiButton-sizeLarge': {
          minWidth: 48,
          width: 48,
          height: 48,
        },
      },
      square: {
        borderRadius: '4px',
        minWidth: 40,
        width: 40,
        height: 40,
        padding: 0,
        '&.MuiButton-sizeSmall': {
          minWidth: 32,
          width: 32,
          height: 32,
        },
        '&.MuiButton-sizeLarge': {
          minWidth: 48,
          width: 48,
          height: 48,
        },
      },
      rectangle: {
        borderRadius: '4px',
      },
      sharp: {
        borderRadius: 0,
      },
      block: {
        width: '100%',
        height: '100%',
        display: 'block',
      },
    };

    return shapeStyleMap[shape] ?? {};
  };

  const isErrorVariant = variant === 'error';
  const muiVariant = variant === 'link' || isErrorVariant ? 'text' : variant;
  const muiColor = isErrorVariant ? 'error' : color;

  const buttonProps = {
    ...DEFAULT_BUTTON_PROPS,
    ...rest,
    ...(type && { type }),
    ...(variant && { variant: muiVariant }),
    ...(muiColor && { color: muiColor }),
    ...(size && { size }),
    ...(disabled === true ? { disabled: true } : { disabled: false }),
    ...((fullWidth || shape === 'block') && { fullWidth: true }),
    ...(title && { title }),
    ...(onClick && { onClick }),
    ...(name && { name }),
    ...(id && { id }),
    ...(startIcon && { startIcon }),
    ...(endIcon && { endIcon }),
    ...(ariaLabel && { 'aria-label': ariaLabel }),
    sx: (theme) => ({
      ...getVariantStyles(theme),
      ...(variant !== 'link' &&
      shape !== 'circle' &&
      shape !== 'square' &&
      shape !== 'block'
        ? controlSx
        : {}),
      ...getShapeStyles(),
      ...(minWidth && { minWidth }),
      ...(maxWidth && { maxWidth }),
      boxShadow: 'none',
      // Buttons have a fixed height, so labels must stay on one line.
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      gap: GAP_BETWEEN_ICON_AND_TEXT,
      alignItems: 'center',
      // Keep start/end icons on the same vertical centre as the label.
      // lineHeight: 0 + block SVG removes baseline gap that lifts icons above text.
      '& .MuiButton-startIcon, & .MuiButton-endIcon': {
        margin: 0,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        lineHeight: 0,
        '& svg': {
          display: 'block',
        },
      },
      '& .solytics-button-label': {
        display: 'inline-flex',
        alignItems: 'center',
        gap: GAP_BETWEEN_ICON_AND_TEXT,
        minWidth: 0,
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
        lineHeight: '20px',
      },
      outline: 'none',
      '&:hover': {
        boxShadow: 'none',
        outline: 'none',
      },
      '&:active': {
        boxShadow: 'none',
        outline: 'none',
      },
      '&:focus': {
        boxShadow: 'none',
        outline: 'none',
      },
      '&:focus-visible': {
        outline: `2px solid ${theme.palette?.primary?.main}`,
        outlineOffset: '2px',
      },
      '&.Mui-disabled': {
        borderColor: 'currentColor',
        cursor: 'not-allowed',
        pointerEvents: 'auto',
      },
    }),
  };

  return (
    <Button ref={ref} {...buttonProps}>
      {children !== undefined && children !== null ? (
        <span className="solytics-button-label">{children}</span>
      ) : null}
    </Button>
  );
};

export default KasmButton;

/**
 * ## Features
 * - Theme-owned styling - `sx` and `style` are not forwarded; all other props pass through
 * - Forwards ref (works as a Tooltip / Menu anchor child)
 * - Custom shape variants: pill, circle, square, rectangle/sharp, block
 * - Custom variant styles: contained, outlined, text (customizable via variantStyleMap)
 * - Icon support (startIcon, endIcon)
 * - Theme integration
 * - Responsive design
 * - No shadows/elevation by default (matches theme)
 *
 * ## Standard Variants
 * - `contained`: Button with solid background
 * - `outlined`: Button with border and transparent background
 * - `text`: Button with no border or background
 *
 * ## Custom Shape Variants
 * Additional shape-related variants can be applied via the `shape` prop:
 *
 * ### pill
 * Softer than default but not a circle.
 * - borderRadius: 12–16px
 *
 * ### circle
 * Perfect circle for icon-only buttons (play, plus, close).
 * - borderRadius: 50%
 * - minWidth: 40px
 * - padding: 0
 *
 * ### square
 * Exact square shape with equal width and height for all sizes.
 * - borderRadius: 0.5px
 * - width: 40px (medium), 32px (small), 48px (large)
 * - height: 40px (medium), 32px (small), 48px (large)
 *
 * ### rectangle / sharp
 * Minimal radius or zero radius, more "enterprise" look.
 * - borderRadius: 0.5px (rectangle) or 0 (sharp)
 *
 * ### block
 * Full-width button for mobile forms.
 * - width: 100%
 * - display: block
 *
 * ## Customizing Variants
 * You can customize variant styles by modifying the `variantStyleMap` in the `variantStyles` useMemo hook.
 * This allows you to add custom styles for contained, outlined, or text variants.
 *
 * ## Examples
 *
 * ```jsx
 * // Standard button
 * <KasmButton variant="contained" color="primary">
 *   Click Me
 * </KasmButton>
 *
 * // Pill shape
 * <KasmButton variant="contained" shape="pill">
 *   Primary CTA
 * </KasmButton>
 *
 * // Icon circle button
 * <KasmButton shape="circle" variant="contained">
 *   <AddIcon />
 * </KasmButton>
 *
 * // Square button (exact square)
 * <KasmButton shape="square" variant="contained">
 *   <Icon />
 * </KasmButton>
 *
 * // Rectangle/Sharp button
 * <KasmButton shape="rectangle" variant="outlined">
 *   Enterprise Style
 * </KasmButton>
 *
 * // Block button (full width)
 * <KasmButton shape="block" variant="contained">
 *   Submit Form
 * </KasmButton>
 *
 * // With icons
 * <KasmButton startIcon={<Icon />} endIcon={<Icon />}>
 *   Button with Icons
 * </KasmButton>
 *
 * // With onClick handler
 * <KasmButton onClick={() => handleClick()}>
 *   Click Me
 * </KasmButton>
 *
 * // With title tooltip
 * <KasmButton title="Click to submit form">
 *   Submit
 * </KasmButton>
 *
 * // Form button
 * <KasmButton type="submit" name="submitBtn" value="submit">
 *   Submit Form
 * </KasmButton>
 *
 * // File upload (renders a label wrapping a hidden input)
 * <KasmButton component="label" variant="outlined" startIcon={<UploadIcon width={18} height={18} />}>
 *   Upload File
 *   <input hidden type="file" onChange={handleFileChange} />
 * </KasmButton>
 *
 * // Inside a Tooltip / as a Menu anchor (ref is forwarded)
 * <Tooltip title="More actions">
 *   <KasmButton aria-haspopup="menu" aria-expanded={open} onClick={handleOpen}>
 *     Actions
 *   </KasmButton>
 * </Tooltip>
 *
 * // With min/max width
 * <KasmButton minWidth="150px" maxWidth="300px">
 *   Responsive Width
 * </KasmButton>
 * ```
 * */
