// @ts-nocheck
/* eslint-disable react/prop-types */
import React from 'react';
import { Box as MuiBox } from '@mui/material';

/**
 * KasmBox - A wrapper around MUI Box component
 *
 * A versatile container component that serves as a wrapper with access to theme
 * and allows for quick styling using the sx prop. It's the fundamental building
 * block for creating layouts.
 *
 * @component
 * @example
 * // Basic box with styling
 * <KasmBox sx={{ p: 2, bgcolor: 'background.paper' }}>
 *   <p>Content here</p>
 * </KasmBox>
 *
 * @example
 * // Box as different HTML element
 * <KasmBox component="section" sx={{ mb: 4 }}>
 *   <p>Section content</p>
 * </KasmBox>
 *
 * @example
 * // Flex container
 * <KasmBox sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
 *   <span>Item 1</span>
 *   <span>Item 2</span>
 * </KasmBox>
 *
 * @example
 * // With transitions (ref forwarding)
 * <Fade>
 *   <KasmBox sx={{ p: 2 }}>
 *     <p>Animated content</p>
 *   </KasmBox>
 * </Fade>
 */
const KasmBox = React.forwardRef((props, ref) => {
  return <MuiBox ref={ref} {...props} />;
});

KasmBox.displayName = 'KasmBox';

export default KasmBox;
