/**
 * Single-line height for Kasm buttons, inputs, dropdowns, and autocompletes.
 * Medium is the toolbar control height (36). Small and large step by 4px.
 */
export const CONTROL_HEIGHT = {
  small: 32,
  medium: 36,
  large: 40,
};

/**
 * @param {string} size
 * @returns {number}
 */
export const getControlHeight = (size) =>
  CONTROL_HEIGHT[size] ?? CONTROL_HEIGHT.medium;

/**
 * Border-box lock so a border, icon, or wrapping label cannot change the height.
 * @param {string} size
 * @returns {{ boxSizing: string, height: string, minHeight: string, maxHeight: string }}
 */
export const controlHeightSx = (size) => {
  const pixels = `${getControlHeight(size)}px`;
  return {
    boxSizing: 'border-box',
    height: pixels,
    minHeight: pixels,
    maxHeight: pixels,
  };
};
