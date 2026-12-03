// @ts-nocheck
import React from 'react';
import { KasmBox, KasmChip } from './package';

/**
 * Inline filter chips for admin table toolbars (8px gap).
 * Place opposite the search field with parent `justifyContent: space-between` and `gap: 1`.
 */
export function AdminFilterChips({ options = [], value, onChange, ariaLabel = 'Filters' }) {
  if (!options.length) return null;

  return (
    <KasmBox
      role="group"
      aria-label={ariaLabel}
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 1,
        justifyContent: 'flex-end',
      }}
    >
      {options.map((option) => {
        const selected = value === option.value;
        return (
          <KasmChip
            key={option.value}
            label={option.label}
            size="small"
            shape="pill"
            color={selected ? (option.color || 'primary') : 'secondary'}
            variant={selected ? 'filled' : 'outlined'}
            clickable
            onClick={() => onChange?.(option.value)}
          />
        );
      })}
    </KasmBox>
  );
}

export default AdminFilterChips;
