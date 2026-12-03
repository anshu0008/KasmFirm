import React from 'react';
import { KasmBox, KasmIcon, KasmIconButton, KasmTypography } from '../common/package';
import { useThemeMode } from '../../theme/ThemeModeProvider';

export function PortalMark({ tone = 'default', compact = false }) {
  const inverse = tone === 'inverse';

  return (
    <KasmBox sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
      <KasmBox
        aria-hidden="true"
        sx={{
          width: compact ? 40 : 48,
          height: compact ? 40 : 48,
          borderRadius: 1.5,
          bgcolor: 'primary.main',
          color: 'primary.contrastText',
          display: 'grid',
          placeItems: 'center',
          fontWeight: 800,
          fontSize: compact ? 18 : 22,
          flexShrink: 0,
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.2)',
        }}
      >
        K
      </KasmBox>
      <KasmBox sx={{ minWidth: 0 }}>
        <KasmTypography
          sx={{
            fontWeight: 800,
            letterSpacing: '-0.02em',
            lineHeight: 1.1,
            fontSize: compact ? 16 : 18,
            color: inverse ? '#ffffff' : 'secondary.main',
          }}
        >
          KASM &amp; CO.
        </KasmTypography>
        <KasmTypography
          sx={{
            mt: 0.25,
            color: 'gold.main',
            fontSize: 10,
            fontWeight: 800,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
          }}
        >
          {inverse ? 'Staff portal' : 'Chartered accountants'}
        </KasmTypography>
      </KasmBox>
    </KasmBox>
  );
}

export function PortalDrawerHeader() {
  return <PortalMark tone="inverse" compact />;
}

export function ThemeModeToggle() {
  const { mode, toggleMode } = useThemeMode();
  const isDark = mode === 'dark';

  return (
    <KasmIconButton
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      onClick={toggleMode}
      title={isDark ? 'Light mode' : 'Dark mode'}
    >
      <KasmIcon name={isDark ? 'sun' : 'moon'} size={20} />
    </KasmIconButton>
  );
}
