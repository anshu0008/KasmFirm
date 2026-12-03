import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { KasmAlert, KasmBox, KasmStack, KasmTypography } from '../../components/common/package';
import { Bone, LoadingRegion } from '../../components/ui/Skeleton';
import { api } from '../../services/api';
import { PublicPage } from '../../components/layout/publicRhythm';

export const Unsubscribe = () => {
  const [searchParams] = useSearchParams();
  const [state, setState] = useState({ loading: true, error: '', success: false });

  useEffect(() => {
    const unsubscribe = async () => {
      const token = searchParams.get('token');
      if (!token) {
        setState({ loading: false, error: 'This unsubscribe link is invalid or unavailable.', success: false });
        return;
      }
      try {
        await api.subscribers.unsubscribe(token);
        setState({ loading: false, error: '', success: true });
      } catch (error) {
        setState({ loading: false, error: error.message, success: false });
      }
    };
    unsubscribe();
  }, [searchParams]);

  return (
    <PublicPage>
      <KasmStack
        component="section"
        spacing={3}
        sx={{ maxWidth: 560, mx: 'auto', textAlign: 'center', py: { xs: 6, sm: 8 } }}
        aria-labelledby="unsubscribe-title"
      >
        <KasmTypography
          id="unsubscribe-title"
          component="h1"
          sx={{ fontSize: 28, fontWeight: 800, lineHeight: 1.25, color: 'text.primary' }}
        >
          Newsletter preferences
        </KasmTypography>
        <KasmBox>
          {state.loading && (
            <LoadingRegion label="Updating subscription">
              <KasmStack spacing={1.5} sx={{ alignItems: 'center', maxWidth: 420, mx: 'auto' }}>
                <Bone height={18} width="70%" />
                <Bone height={56} />
              </KasmStack>
            </LoadingRegion>
          )}
          {state.success && <KasmAlert severity="success">You have been unsubscribed successfully.</KasmAlert>}
          {state.error && <KasmAlert severity="error">{state.error}</KasmAlert>}
        </KasmBox>
      </KasmStack>
    </PublicPage>
  );
};
