import React from 'react';
import { Skeleton } from '@mui/material';

export function KasmSkeleton({
  width = '100%',
  height = 16,
  variant = 'rounded',
  sx,
}) {
  return (
    <Skeleton
      variant={variant}
      animation="wave"
      width={width}
      height={height}
      sx={{
        bgcolor: 'action.hover',
        transform: 'none',
        borderRadius: variant === 'circular' ? '999px' : '8px',
        ...sx,
      }}
    />
  );
}

export default KasmSkeleton;
