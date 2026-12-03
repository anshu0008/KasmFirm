import { createTheme } from '@mui/material/styles';
import { darkPalette, lightPalette } from './palette';
import { controlHeightSx } from '../components/common/package/const/controlHeights';

const typography = {
  fontFamily: '"Plus Jakarta Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  fontSize: 14,
  h1: { fontSize: '24px', fontWeight: 700, lineHeight: '32px', letterSpacing: '-0.02em' },
  h2: { fontSize: '22px', fontWeight: 700, lineHeight: '32px', letterSpacing: '-0.02em' },
  h3: { fontSize: '20px', fontWeight: 600, lineHeight: '32px', letterSpacing: '-0.01em' },
  h4: { fontSize: '16px', fontWeight: 600, lineHeight: '24px' },
  h5: { fontSize: '16px', fontWeight: 400, lineHeight: '24px' },
  h6: { fontSize: '14px', fontWeight: 600, lineHeight: '20px' },
  subtitle1: { fontSize: '14px', fontWeight: 500, lineHeight: '20px' },
  subtitle2: { fontSize: '14px', fontWeight: 600, lineHeight: '20px' },
  body1: { fontSize: '14px', fontWeight: 400, lineHeight: '20px' },
  body2: { fontSize: '14px', fontWeight: 400, lineHeight: '16px' },
  button: { fontSize: '14px', fontWeight: 600, lineHeight: '20px', textTransform: 'none' },
  caption: { fontSize: '12px', fontWeight: 400, lineHeight: '16px' },
};

const components = {
  MuiButton: {
    styleOverrides: {
      root: {
        borderRadius: 8,
        padding: '0 16px',
        boxShadow: 'none',
        textTransform: 'none',
        ...controlHeightSx('medium'),
      },
      sizeSmall: controlHeightSx('small'),
      sizeLarge: controlHeightSx('large'),
    },
  },
  MuiDialogActions: {
    styleOverrides: {
      root: {
        gap: '8px',
        padding: '8px 24px 16px',
      },
    },
  },
  MuiCard: {
    styleOverrides: {
      root: {
        borderRadius: 16,
        boxShadow: '0px 4px 20px rgba(15, 23, 42, 0.05)',
        backgroundImage: 'none',
      },
    },
  },
  MuiPaper: {
    styleOverrides: {
      root: { backgroundImage: 'none' },
    },
  },
  MuiCssBaseline: {
    styleOverrides: {
      body: {
        scrollbarWidth: 'thin',
      },
    },
  },
  MuiIconButton: {
    styleOverrides: {
      root: ({ theme }) => ({
        color: theme.palette.mode === 'dark' ? theme.palette.text.secondary : undefined,
      }),
    },
  },
};

export function createAppTheme(mode = 'light') {
  return createTheme({
    palette: mode === 'dark' ? darkPalette : lightPalette,
    typography,
    shape: { borderRadius: 8 },
    spacing: 8,
    components,
  });
}

export const theme = createAppTheme('light');
export const customTheme = theme;
