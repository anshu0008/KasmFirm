// KasmDropdownOptions.jsx
// @ts-nocheck
/* eslint-disable react/prop-types */
import React from 'react';
import KasmBox from './KasmBox';
import KasmTypography from './KasmTypography';
import KasmCheckbox from './KasmCheckbox';

// KEY DESIGN TOKENS
const OPTION_BORDER_RADIUS = 0.5;

/**
 * KasmDropdownOptions - A single option row inside KasmDropdownPanel
 *
 * @component
 * @description
 * KasmDropdownOptions renders a single selectable option with optional checkbox and icon.
 * Supports keyboard navigation (Enter/Space) and visual selected/hover states.
 *
 * @param {Object} option - Option object: { label: string, value: *, icon?: ReactNode, metaData?: ReactNode, disabled?: boolean }
 * @param {boolean} [selected=false] - If true, marks the option as selected (aria-selected + checkbox checked)
 * @param {boolean} [indeterminate=false] - If true, renders checkbox in indeterminate state (for Select All)
 * @param {boolean} [showCheckbox=false] - If true, renders a checkbox before the label
 * @param {boolean} [showIcons=false] - If true, renders the option's icon before the label
 * @param {function} onSelect - Click/keydown handler called when the option is activated
 *
 * @returns {React.ReactElement} A single option row element
 */
const KasmDropdownOptions = ({
  option,
  selected,
  indeterminate,
  showCheckbox,
  showIcons,
  onSelect,
}) => {
  const disabled = Boolean(option?.disabled);

  const handleKeyDown = (e) => {
    if (disabled) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelect();
    }
  };

  return (
    <KasmBox
      role="option"
      aria-selected={selected}
      aria-disabled={disabled || undefined}
      tabIndex={disabled ? -1 : 0}
      onClick={disabled ? undefined : onSelect}
      onKeyDown={handleKeyDown}
      title={typeof option?.label === 'string' ? option.label : undefined}
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        mx: 0.5,
        py: 1.5,
        px: 2,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        borderRadius: OPTION_BORDER_RADIUS,
        overflow: 'hidden',
        minWidth: 0,
        bgcolor: 'background.paper',
        ...(selected && !disabled
          ? { bgcolor: (theme) => theme.palette.action.hover }
          : null),
        ...(disabled
          ? {}
          : {
              '&:hover': {
                bgcolor: (theme) => theme.palette.action.hover,
              },
            }),
        '&:focus-visible': {
          outline: (theme) =>
            `2px solid ${theme.palette.primary?.main || theme.palette.lavenderBlue?.[80]}`,
          outlineOffset: '2px',
        },
      }}
    >
      {showCheckbox && (
        <KasmCheckbox
          name={'dropdown-checkbox'}
          checked={selected}
          indeterminate={indeterminate}
          disabled={disabled}
        />
      )}

      {showIcons && option?.icon && (
        <KasmBox sx={{ flexShrink: 0 }}>{option?.icon}</KasmBox>
      )}

      <KasmTypography
        variant="body1"
        color={(theme) => theme.palette.text.primary}
        noWrap
        ellipsis
        sx={{ flex: 1, minWidth: 0 }}
      >
        {option?.label}
      </KasmTypography>

      {option?.metaData && (
        <KasmTypography
          variant="captionMedium"
          color={(theme) => theme.palette.text.secondary}
          noWrap
          sx={{ flexShrink: 0, ml: 1 }}
        >
          {option.metaData}
        </KasmTypography>
      )}
    </KasmBox>
  );
};

export default KasmDropdownOptions;

/**
 * ## Features
 * - Click and keyboard (Enter/Space) activation
 * - Checkbox support with indeterminate state for "Select All"
 * - Optional icon rendering from option object
 * - Hover highlight and focus-visible outline for accessibility
 * - WCAG compliant with role="option", aria-selected, and tabIndex
 *
 * ## Examples
 *
 * ```jsx
 * <KasmDropdownOptions
 *   option={{ label: 'Active', value: 'active' }}
 *   selected={true}
 *   showCheckbox
 *   onSelect={() => handleSelect('active')}
 * />
 * ```
 */
