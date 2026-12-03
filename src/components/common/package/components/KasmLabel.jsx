// KasmLabel.jsx
// @ts-nocheck
/* eslint-disable react/prop-types */
import React from 'react';
import { FormLabel } from '@mui/material';
import { ReactComponent as InfoIcon } from '../assets/icons/info.svg';

import KasmTooltip from './KasmTooltip';
import KasmIconButton from './KasmIconButton';

/**
 * KasmLabel - A form label component with optional info icon tooltip
 *
 * @component
 * @description
 * KasmLabel renders a MUI FormLabel with static positioning, consistent typography,
 * and an optional info icon with tooltip. It inherits error/disabled/focused states from
 * a parent FormControl. Used internally by KasmInput, KasmDropdownInput, and KasmAutocomplete.
 *
 * @param {string} id - The id of the input this label is associated with (used in htmlFor)
 * @param {string} label - Label text to display
 * @param {boolean} [required=false] - If true, displays an asterisk (*) after the label
 * @param {Object} [infoIcon] - Info icon configuration: { tooltip: string, placement?: string, icon?: ReactNode }
 * @param {boolean} [disabled=false] - If true, renders in disabled color state
 * @param {boolean} [error=false] - If true, applies error color state
 * @param {boolean} [focused=false] - If true, applies focused color state
 *
 * @returns {React.ReactElement|null} A FormLabel element, or null if label or id is missing
 */

const KasmLabel = ({
  id,
  label,
  required = false,
  infoIcon, // { tooltip, placement, icon }
  disabled = false,
  error = false,
  focused = false,
}) => {
  if (!label || !id) return null;

  return (
    <FormLabel
      htmlFor={id}
      onClick={(e) => e.preventDefault()}
      sx={(theme) => ({
        typography: 'caption',
        display: 'flex',
        alignItems: 'center',
        color: theme.palette.text?.primary,
        marginBottom: '4px',
        pointerEvents: 'auto',
        cursor: 'default',
        '& .MuiFormLabel-asterisk': {
          verticalAlign: 'middle',
          color: theme.palette.error?.main,
        },
        '&.Mui-focused': {
          color:
            theme.palette.lavenderBlue?.[80] || theme.palette.primary?.main,
        },
        '&.Mui-error': {
          color: theme.palette.error?.main,
        },
        '&.Mui-disabled': {
          color: theme.palette.text?.disabled,
        },
      })}
      required={required}
      disabled={disabled}
      error={error}
      focused={focused}
    >
      {label}
      {/* Info Icon With Tooltip */}
      {infoIcon && (
        <KasmTooltip
          title={infoIcon?.tooltip}
          placement={infoIcon?.placement || 'right'}
          variant="default"
        >
          <KasmIconButton
            className="solytics-label-info-button"
            size="small"
            aria-label={infoIcon?.tooltip || `${label} information`}
            color="primary"
            sx={{ ml: 0.3 }}
          >
            {infoIcon?.icon || <InfoIcon width={14} height={14} />}
          </KasmIconButton>
        </KasmTooltip>
      )}
    </FormLabel>
  );
};

export default KasmLabel;

/**
 * ## Features
 * - Static positioning (no floating/transform behaviour from InputLabel)
 * - Inherits error, disabled, and focused color states from parent FormControl
 * - Optional info icon with KasmTooltip (hover to show tooltip)
 * - Pointer events always enabled (tooltip hover works inside FormControl)
 * - Custom or default SVG info icon support
 * - WCAG compliant with htmlFor linking to input id
 *
 * ## Examples
 *
 * ```jsx
 * // Basic label
 * <KasmLabel id="email-input" label="Email" />
 *
 * // Required label with info tooltip
 * <KasmLabel
 *   id="name-input"
 *   label="Full Name"
 *   required
 *   infoIcon={{ tooltip: 'Enter your legal name', placement: 'right' }}
 * />
 *
 * // Disabled label
 * <KasmLabel id="field-input" label="Disabled Field" disabled />
 * ```
 */
