// @ts-nocheck
import React from 'react';
import { Stack as MuiStack } from '@mui/material';

/**
 * KasmStack - A wrapper around MUI Stack component
 *
 * Manages layout of immediate children along the vertical or horizontal axis
 * with optional spacing between them. Ideal for 1-dimensional layouts.
 *
 * @component
 * @example
 * // Vertical stack with spacing (default)
 * <KasmStack spacing={2}>
 *   <Item>Item 1</Item>
 *   <Item>Item 2</Item>
 *   <Item>Item 3</Item>
 * </KasmStack>
 *
 * @example
 * // Horizontal stack with dividers
 * <KasmStack
 *   direction="row"
 *   spacing={2}
 *   divider={<KasmDivider orientation="vertical" flexItem />}
 * >
 *   <Item>Item 1</Item>
 *   <Item>Item 2</Item>
 * </KasmStack>
 *
 * @example
 * // Responsive stack (column on mobile, row on desktop)
 * <KasmStack
 *   direction={{ xs: 'column', sm: 'row' }}
 *   spacing={{ xs: 1, sm: 2, md: 4 }}
 * >
 *   <Item>Item 1</Item>
 *   <Item>Item 2</Item>
 * </KasmStack>
 *
 * @example
 * // With transitions (ref forwarding)
 * <Fade>
 *   <KasmStack spacing={2}>
 *     <p>Animated stack</p>
 *   </KasmStack>
 * </Fade>
 */
const KasmStack = React.forwardRef((props, ref) => {
  return <MuiStack ref={ref} {...props} />;
});

KasmStack.displayName = 'KasmStack';

export default KasmStack;
