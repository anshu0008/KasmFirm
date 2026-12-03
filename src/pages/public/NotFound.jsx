import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@mui/material';
import { KasmBox, KasmStack, KasmTypography } from '../../components/common/package';
import { PublicPage } from '../../components/layout/publicRhythm';

export const NotFound = () => (
  <PublicPage>
    <KasmStack
      component="section"
      spacing={2}
      sx={{ maxWidth: 720, mx: 'auto', textAlign: 'center', py: { xs: 6, sm: 8 } }}
      aria-labelledby="not-found-title"
    >
      <KasmTypography sx={{ fontSize: 14, fontWeight: 800, color: 'primary.main' }}>404</KasmTypography>
      <KasmTypography
        id="not-found-title"
        component="h1"
        sx={{ fontSize: 36, fontWeight: 800, lineHeight: 1.2, color: 'text.primary' }}
      >
        Page not found
      </KasmTypography>
      <KasmTypography sx={{ color: 'text.secondary' }}>
        The requested page may have moved or is no longer available.
      </KasmTypography>
      <KasmBox sx={{ pt: 2 }}>
        <Button
          variant="contained"
          component={Link}
          to="/"
          sx={{ borderRadius: '4px', px: 3, py: 1.25, height: 'auto', fontWeight: 700 }}
        >
          Return home
        </Button>
      </KasmBox>
    </KasmStack>
  </PublicPage>
);
