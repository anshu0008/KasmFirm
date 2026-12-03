import { useMemo } from 'react';
import { controlHeightSx, getControlHeight } from '../const/controlHeights';

/**
 * Locked single-line height for a button, input, dropdown, or autocomplete.
 * @param {string} [size]
 * @returns {{ height: number, sx: { boxSizing: string, height: string, minHeight: string, maxHeight: string } }}
 */
export default function useControlHeight(size) {
  return useMemo(() => ({
    height: getControlHeight(size),
    sx: controlHeightSx(size),
  }), [size]);
}
