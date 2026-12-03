// KasmPaper.jsx
// @ts-nocheck
/* eslint-disable react/prop-types */
import React from 'react';
import { Paper as MuiPaper } from '@mui/material';
import { alpha } from '@mui/material/styles';

// Default props as constants
const DEFAULT_ELEVATION = 1;
const DEFAULT_VARIANT = 'elevation';
const DEFAULT_SQUARE = false;

// Custom elevation shadows
const getElevationShadows = (theme) => ({
  0: 'none',
  1: `0 1px 2px 0 ${alpha(theme.palette.common.black, 0.05)}`,
  2: `0 2px 4px 0 ${alpha(theme.palette.common.black, 0.08)}`,
  3: `0 4px 8px 0 ${alpha(theme.palette.common.black, 0.12)}`,
});

const validateElevation = (elevation) => {
  if (elevation === undefined) return undefined;
  const clamped = Math.min(Math.max(elevation, 0), 3);
  if (elevation < 0 || elevation > 3) {
    console.warn(
      `[KasmPaper] Invalid elevation "${elevation}". Expected a number between 0 and 3. Using clamped value: ${clamped}`
    );
  }
  return clamped;
};

/**
 * KasmPaper - A wrapper around MUI Paper component
 *
 * Paper is a container component that mimics the physical properties of paper
 * with elevation shadows. It's commonly used for cards, modals, and sections.
 *
 * @component
 * @example
 * // Basic paper with elevation
 * <KasmPaper elevation={2} p={3}>
 *   <p>Content on paper</p>
 * </KasmPaper>
 *
 * @example
 * // Outlined variant
 * <KasmPaper variant="outlined" p={2}>
 *   <p>Paper with border</p>
 * </KasmPaper>
 *
 * @example
 * // Custom styled paper
 * <KasmPaper
 *   elevation={3}
 *   p={3}
 *   minWidth="300px"
 *   bgcolor="action.hover"
 * >
 *   <p>Styled paper content</p>
 * </KasmPaper>
 */
const KasmPaper = React.forwardRef(
  (
    {
      children,
      elevation = DEFAULT_ELEVATION,
      variant = DEFAULT_VARIANT,
      square = DEFAULT_SQUARE,
      // Dimension props
      height,
      width,
      minHeight,
      maxHeight,
      minWidth,
      maxWidth,
      // Spacing props
      p,
      pt,
      pr,
      pb,
      pl,
      px,
      py,
      m,
      mt,
      mr,
      mb,
      ml,
      mx,
      my,
      // Color props
      bgcolor,
      sx,
      className,
      ...otherProps
    },
    ref
  ) => {
    // Validate elevation is between 0-3
    const validElevation = validateElevation(elevation);

    // Build sx object from individual props
    const sxStyles = {
      // Dimension styles
      ...(height && { height }),
      ...(width && { width }),
      ...(minHeight && { minHeight }),
      ...(maxHeight && { maxHeight }),
      ...(minWidth && { minWidth }),
      ...(maxWidth && { maxWidth }),
      // Padding styles
      ...(p !== undefined && { p }),
      ...(pt !== undefined && { pt }),
      ...(pr !== undefined && { pr }),
      ...(pb !== undefined && { pb }),
      ...(pl !== undefined && { pl }),
      ...(px !== undefined && { px }),
      ...(py !== undefined && { py }),
      // Margin styles
      ...(m !== undefined && { m }),
      ...(mt !== undefined && { mt }),
      ...(mr !== undefined && { mr }),
      ...(mb !== undefined && { mb }),
      ...(ml !== undefined && { ml }),
      ...(mx !== undefined && { mx }),
      ...(my !== undefined && { my }),
      // Color styles
      ...(bgcolor && { bgcolor }),
      borderRadius: 0.5,
    };

    // Build props object for MUI Paper
    const paperProps = {
      ref,
      elevation: 0, // Disable MUI elevation, use custom shadows
      variant,
      square,
      className,
      sx: (theme) => ({
        // Theme-based styling
        ...(variant === 'outlined' && {
          borderColor: theme.palette.divider,
        }),
        ...(variant === 'elevation' && {
          boxShadow: getElevationShadows(theme)[validElevation],
        }),
        ...sxStyles,
        ...(typeof sx === 'function' ? sx(theme) : sx),
      }),
      ...otherProps,
    };

    return <MuiPaper {...paperProps}>{children}</MuiPaper>;
  }
);

KasmPaper.displayName = 'KasmPaper';

export default KasmPaper;
