import React, { useEffect, useState } from 'react';
import { Alert } from '@mui/material';
import { Bone, LoadingRegion } from '../../components/ui/Skeleton';
import { useSearchParams } from 'react-router-dom';
import { api } from '../../services/api';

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
        return;
      }
    };
    unsubscribe();
  }, [searchParams]);

  return (
    <section className="max-w-xl mx-auto px-6 py-24 text-center" aria-labelledby="unsubscribe-title">
      <h1 id="unsubscribe-title" className="text-3xl font-extrabold text-[#131b2e]">
        Newsletter preferences
      </h1>
      <div className="mt-6">
        {state.loading && (
          <LoadingRegion label="Updating subscription" className="mx-auto max-w-md space-y-3">
            <Bone height={18} width="70%" className="mx-auto" />
            <Bone height={56} />
          </LoadingRegion>
        )}
        {state.success && <Alert severity="success">You have been unsubscribed successfully.</Alert>}
        {state.error && <Alert severity="error">{state.error}</Alert>}
      </div>
    </section>
  );
};
