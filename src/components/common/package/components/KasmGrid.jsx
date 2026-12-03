import React from 'react';
import { Grid as MuiGrid } from '@mui/material';

/**
 * KasmGrid - A wrapper around MUI Grid component
 *
 * Provides a responsive grid layout system based on a 12-column grid.
 * Use container prop to create a grid container and item prop for grid items.
 *
 * @component
 * @example
 * // Grid container with spacing
 * <KasmGrid container spacing={2}>
 *   <KasmGrid size={{ xs: 12, md: 6 }}>
 *     <p>Column 1</p>
 *   </KasmGrid>
 *   <KasmGrid size={{ xs: 12, md: 6 }}>
 *     <p>Column 2</p>
 *   </KasmGrid>
 * </KasmGrid>
 *
 * @example
 * // Responsive grid
 * <KasmGrid container spacing={3}>
 *   <KasmGrid size={{xs: 12, sm: 6, md: 4, lg: 3}}>
 *     <p>Responsive column</p>
 *   </KasmGrid>
 * </KasmGrid>
 *
 * @example
 * // With transitions (ref forwarding)
 * <Fade>
 *   <KasmGrid container spacing={2}>
 *     <p>Animated grid</p>
 *   </KasmGrid>
 * </Fade>
 */
const KasmGrid = React.forwardRef((props, ref) => {
  return <MuiGrid ref={ref} {...props} />;
});

KasmGrid.displayName = 'KasmGrid';

export default KasmGrid;
