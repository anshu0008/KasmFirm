import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  KasmAlert,
  KasmBox,
  KasmButton,
  KasmSectionCard,
  KasmStack,
  KasmTypography,
} from '../common/package';
import { api } from '../../services/api';
import { useCalendarStatus, useDisconnectCalendar } from '../../services/query/useApiQueries';

export function CalendarConnection() {
  const [params, setParams] = useSearchParams();
  const statusQuery = useCalendarStatus();
  const disconnect = useDisconnectCalendar();
  const [error, setError] = useState('');
  const [connecting, setConnecting] = useState(false);
  const status = statusQuery.data || { connected: false };
  const notice = params.get('calendar');

  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => {
      params.delete('calendar');
      setParams(params, { replace: true });
    }, 6000);
    return () => clearTimeout(timer);
  }, [notice, params, setParams]);

  const connect = async () => {
    setError('');
    setConnecting(true);
    try {
      const started = await api.calendar.startConnect();
      if (!started?.url) throw new Error('Google Calendar could not be opened.');
      window.location.assign(started.url);
    } catch (err) {
      setError(err?.message || 'Google Calendar could not be opened.');
      setConnecting(false);
    }
  };

  return (
    <KasmSectionCard
      title="Google Calendar"
      subtitle="Connect your own calendar so a claimed ticket can create a Meet and invite the client."
    >
      <KasmStack spacing={2}>
        {notice === 'connected' && <KasmAlert severity="success">Google Calendar is connected.</KasmAlert>}
        {notice === 'error' && <KasmAlert severity="error">Google Calendar could not be connected. Try again from this page.</KasmAlert>}
        {error && <KasmAlert severity="error">{error}</KasmAlert>}
        {status.connected ? (
          <KasmStack direction={{ xs: 'column', sm: 'row' }} spacing={1} sx={{ alignItems: { sm: 'center' }, justifyContent: 'space-between' }}>
            <KasmTypography variant="body2">Connected as {status.googleEmail}</KasmTypography>
            <KasmButton
              variant="outlined"
              color="error"
              size="small"
              loading={disconnect.isPending}
              onClick={() => disconnect.mutate()}
            >
              Disconnect
            </KasmButton>
          </KasmStack>
        ) : (
          <KasmBox>
            <KasmButton onClick={connect} loading={connecting || statusQuery.isPending}>Connect Google Calendar</KasmButton>
          </KasmBox>
        )}
      </KasmStack>
    </KasmSectionCard>
  );
}
