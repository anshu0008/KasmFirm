import React, { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import { KasmBox } from '../common/package';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { ConsultationModalProvider } from '../../context/ConsultationModalContext';
import { PageSkeleton } from '../ui/Skeleton';

export const PublicLayout = () => {
  return (
    <ConsultationModalProvider>
      <KasmBox
        sx={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          bgcolor: 'background.default',
        }}
      >
        <KasmBox
          component="a"
          href="#main-content"
          sx={{
            position: 'absolute',
            left: -9999,
            top: 'auto',
            width: 1,
            height: 1,
            overflow: 'hidden',
            '&:focus': {
              position: 'fixed',
              zIndex: 100,
              left: 16,
              top: 16,
              width: 'auto',
              height: 'auto',
              overflow: 'visible',
              px: 2,
              py: 1,
              borderRadius: 1,
              bgcolor: 'background.paper',
              color: 'primary.main',
              boxShadow: 3,
              fontWeight: 700,
              fontSize: 14,
            },
          }}
        >
          Skip to main content
        </KasmBox>
        <Navbar />
        <KasmBox
          component="main"
          id="main-content"
          tabIndex={-1}
          sx={{ flex: 1, minWidth: 0, overflowX: 'clip' }}
        >
          <Suspense fallback={<PageSkeleton />}>
            <Outlet />
          </Suspense>
        </KasmBox>
        <Footer />
      </KasmBox>
    </ConsultationModalProvider>
  );
};
