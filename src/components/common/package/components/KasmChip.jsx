// @ts-nocheck
/* eslint-disable react/prop-types */
import React from 'react';
import { Chip } from '@mui/material';

/**
 * KasmChip - A comprehensive chip component built on MUI Chip
 *
 * @component
 * @description
 * KasmChip is a wrapper around Material-UI's Chip component that extends its functionality
 * with custom shape variants and a new 'bordered' variant while maintaining controlled prop exposure.
 *
 * Unknown props (for example Autocomplete `getTagProps`: `data-item-index`, `tabIndex`, `onFocus`)
 * and `sx` are forwarded to the underlying MUI Chip.
 *
 * @param {string} id - HTML id attribute
 * @param {string} title - Tooltip text
 * @param {string} label - The content of the component
 * @param {string} variant - The variant to use: 'filled' | 'outlined' | 'bordered' | 'text'
 * @param {string} color - The color: 'primary' | 'secondary' | 'error' | 'warning' | 'info' | 'success' | 'high' | 'medium' | 'low'
 * @param {string} size - The size: 'small' | 'medium'
 * @param {string} shape - Custom shape: 'rounded' | 'sharp' | 'pill' | 'sm_pill' | 'circle'
 * @param {boolean} disabled - If true, the component is disabled
 * @param {function} onDelete - Delete handler (shows delete icon)
 * @param {function} onClick - Click handler (makes chip clickable)
 * @param {boolean} clickable - If true, chip is clickable (defaults to true if onClick is provided)
 * @param {React.ReactNode} icon - Icon element (shows before label)
 * @param {React.ReactNode} startIcon - Icon at the start (custom prop)
 * @param {string} className - Additional CSS class names (theme className variants)
 * @param {object|function|array} sx - Additional MUI sx styles (merged after Kasm styles)
 * @param {string|number} minWidth - Minimum width
 * @param {string|number} maxWidth - Maximum width
 * @param {string|number} minHeight - Minimum height
 * @param {string|number} maxHeight - Maximum height
 *
 * @returns {React.ReactElement} A chip element
 *
 * ## Variants
 * - `filled`: Solid background (MUI default)
 * - `outlined`: Border with transparent background (MUI default)
 * - `bordered`: Light-toned background with matching text and border colors
 * - `text`: No background or border, colored text only
 *
 * ## Shape Variants
 * - `rounded`: Default rounded chip (borderRadius: 6px)
 * - `sharp`: Sharp corners (borderRadius: 2px)
 * - `pill`: Fully rounded (borderRadius: 16px)
 * - `sm_pill`: Fully rounded, compact chip (18px height)
 * - `circle`: Perfect circle (icon-only; label hidden)
 */

const DEFAULT_CHIP_PROPS = {
  size: 'small',
  variant: 'filled',
  clickable: false,
  disabled: false,
};

const SHAPE_RADIUS_MAP = {
  rounded: '6px',
  sharp: '2px',
  pill: '16px',
  sm_pill: '16px',
  circle: '50%',
};

const SHAPE_CLASS_MAP = {
  rounded: 'solytics-chip--shape-rounded',
  sharp: 'solytics-chip--shape-sharp',
  pill: 'solytics-chip--shape-pill',
  sm_pill: 'solytics-chip--shape-sm-pill',
  circle: 'solytics-chip--shape-circle',
};

const getChipColorMap = (theme) => {
  const fallback = {
    backgroundColor: theme.palette.action?.hover || 'transparent',
    color: theme.palette.text?.primary,
    borderColor: theme.palette.divider,
  };
  const chip = theme.palette.chip || {};
  const info = chip.info || fallback;
  return {
    high: chip.error || fallback,
    error: chip.error || fallback,
    medium: info,
    primary: info,
    info,
    low: chip.success || fallback,
    success: chip.success || fallback,
    warning: chip.warning || fallback,
    secondary: chip.secondary || fallback,
  };
};

const KasmChip = ({
  id,
  title,
  label,
  variant = 'filled',
  color = 'primary',
  size = 'small',
  shape = 'rounded',
  disabled = false,
  onDelete,
  onClick,
  icon,
  startIcon,
  clickable,
  className,
  sx: sxProp,
  minWidth,
  maxWidth,
  minHeight,
  maxHeight,
  ...rest
}) => {
  const getVariantStyles = (theme) => {
    const colorMap = getChipColorMap(theme);
    const selectedColor = colorMap[color] || colorMap.primary;

    const variantStyleMap = {
      filled: {
        ...selectedColor,
        '&:hover': {
          backgroundColor: selectedColor.backgroundColor,
          opacity: 0.9,
        },
        '& .MuiChip-deleteIcon': {
          color: selectedColor.color,
          '&:hover': {
            color: selectedColor.color,
            opacity: 0.7,
          },
        },
        '& .MuiChip-icon': {
          color: selectedColor.color,
        },
        '& .MuiChip-label': {
          color: selectedColor.color,
        },
      },
      outlined: {
        border: `1px solid ${theme.palette.divider}`,
        backgroundColor: 'transparent',
      },
      bordered: {
        ...selectedColor,
        border: `1px solid ${selectedColor.borderColor}`,
        '&:hover': {
          backgroundColor: selectedColor.backgroundColor,
          opacity: 0.9,
        },
        '& .MuiChip-deleteIcon': {
          color: selectedColor.color,
          '&:hover': {
            color: selectedColor.color,
            opacity: 0.7,
          },
        },
        '& .MuiChip-icon': {
          color: selectedColor.color,
        },
        '& .MuiChip-label': {
          color: selectedColor.color,
        },
      },
      text: {
        backgroundColor: 'transparent',
        border: 'none',
        color: selectedColor.color,
        '&:hover': {
          backgroundColor: theme.palette.action.hover,
        },
        '& .MuiChip-deleteIcon': {
          color: selectedColor.color,
          '&:hover': {
            color: selectedColor.color,
            opacity: 0.7,
          },
        },
        '& .MuiChip-icon': {
          color: selectedColor.color,
        },
        '& .MuiChip-label': {
          color: selectedColor.color,
        },
      },
    };
    return variantStyleMap[variant] || variantStyleMap.filled;
  };

  const resolvedIcon = startIcon || icon;
  const isClickable = clickable !== undefined ? clickable : Boolean(onClick);
  const shapeClassName = SHAPE_CLASS_MAP[shape] || SHAPE_CLASS_MAP.rounded;
  const mergedClassName = ['solytics-chip', shapeClassName, className]
    .filter(Boolean)
    .join(' ');

  const chipProps = {
    ...DEFAULT_CHIP_PROPS,
    ...rest,
    ...(shape !== 'circle' && { label }),
    ...(variant !== 'bordered' && variant !== 'text' && { variant }),
    ...(variant !== 'bordered' && variant !== 'text' && { color }),
    size,
    disabled,
    clickable: isClickable,
    className: mergedClassName,
    ...(onClick && { onClick }),
    ...(onDelete && { onDelete }),
    ...(resolvedIcon && { icon: resolvedIcon }),
    ...(id && { id }),
    ...(title && { title }),
    // An sx function must return an object, never an array, so the Kasm
    // styles are one function item and the caller's sx follows it in the array.
    sx: [
      (theme) => {
        const colorMap = getChipColorMap(theme);
        const selectedColor = colorMap[color] || colorMap.primary;

        return {
          ...getVariantStyles(theme),
          borderRadius: SHAPE_RADIUS_MAP[shape] || SHAPE_RADIUS_MAP.rounded,
          ...(minWidth && { minWidth }),
          ...(maxWidth && { maxWidth }),
          ...(minHeight && { minHeight }),
          ...(maxHeight && { maxHeight }),

          '&': {
            color: selectedColor.color,

            '& .MuiChip-label': {
              color: selectedColor.color,
              ...(shape !== 'circle' && {
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }),
            },

            '& .MuiChip-icon': {
              color: selectedColor.color,
              ...(shape === 'circle'
                ? {
                    margin: '0px',
                    padding: '0px',
                  }
                : {
                    marginLeft: '6px',
                    marginRight: '-2px',
                  }),
            },

            '& .MuiChip-deleteIcon': {
              color: selectedColor.color,
              '&:hover': {
                color: selectedColor.color,
                opacity: 0.7,
              },
            },
          },

          '&:focus-visible': {
            outline: `2px solid ${theme.palette.primary.main}`,
            outlineOffset: '2px',
          },

          ...(isClickable &&
            !disabled && {
              cursor: 'pointer',
              '&:hover': {
                opacity: 0.8,
              },
              '&:active': {
                opacity: 0.9,
              },
            }),
        };
      },
      // sx arrays cannot be nested, so flatten a caller-supplied array.
      ...[].concat(sxProp ?? []),
    ],
  };

  if (variant === 'bordered' || variant === 'text') {
    chipProps.variant = 'filled';
  }

  return <Chip {...chipProps} />;
};

export default KasmChip;
