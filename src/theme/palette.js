const brand = {
  navy: '#131b2e',
  primary: '#00288e',
  primaryLight: '#3755c3',
  primaryDark: '#001453',
  gold: '#D4AF37',
  paper: '#ffffff',
  canvas: '#f4f6fb',
  ink: '#1a1b22',
  muted: '#444653',
  subtle: '#565e74',
  line: '#d8dee8',
};

const grey = {
  5: '#eef2f7',
  10: '#f9f9f9',
  20: '#f8f8f8',
  30: '#f4f4f5',
  40: '#eef2f7',
  50: '#e9e9e9',
  60: '#d8dee8',
  70: '#d2d2d2',
  80: '#bcbcbc',
  T10: '#8f8f8f',
  T20: '#71717a',
  T30: '#565e74',
  T40: '#535353',
  T50: '#393939',
  T60: '#282828',
  T70: '#1d1d1d',
  T80: '#09090b',
};

const lavenderBlue = {
  10: '#eef2f7',
  20: '#dae2fd',
  30: '#c5cdf5',
  50: '#8ea2e8',
  80: brand.primary,
};

const skyBlue = {
  25: '#e0f2fe',
  30: '#7cd4fd',
  50: '#0284c7',
};

const blue = {
  10: '#dae2fd',
};

const lightChip = {
  error: { backgroundColor: '#ffdad6', color: '#690005', borderColor: '#ba1a1a' },
  info: { backgroundColor: '#dae2fd', color: '#00288e', borderColor: '#8ea2e8' },
  success: { backgroundColor: '#dcfce7', color: '#14532d', borderColor: '#16a34a' },
  warning: { backgroundColor: '#ffedd5', color: '#7c2d12', borderColor: '#d97706' },
  secondary: { backgroundColor: '#eef2f7', color: '#444653', borderColor: '#d8dee8' },
};

const darkChip = {
  error: { backgroundColor: '#7a271a', color: '#fda29b', borderColor: '#f97066' },
  info: { backgroundColor: '#1e2a4a', color: '#dde1ff', borderColor: '#8ea2e8' },
  success: { backgroundColor: '#054f31', color: '#6ce9a6', borderColor: '#32d583' },
  warning: { backgroundColor: '#7a4f01', color: '#f6e3a1', borderColor: '#D4AF37' },
  secondary: { backgroundColor: '#2a3650', color: '#c5c8d4', borderColor: 'rgba(255,255,255,0.16)' },
};

export const lightPalette = {
  mode: 'light',
  gold: { main: brand.gold, contrastText: brand.navy },
  primary: {
    main: brand.primary,
    light: brand.primaryLight,
    dark: brand.primaryDark,
    contrastText: '#ffffff',
  },
  secondary: {
    main: brand.navy,
    light: '#dae2fd',
    dark: '#0d1424',
    contrastText: '#ffffff',
  },
  background: {
    default: brand.canvas,
    paper: brand.paper,
    tableHeader: grey[40],
  },
  selection: {
    main: 'rgba(0, 40, 142, 0.08)',
  },
  text: {
    primary: brand.ink,
    secondary: brand.muted,
    disabled: brand.subtle,
  },
  divider: brand.line,
  error: { main: '#ba1a1a', light: '#ffdad6', dark: '#690005', contrastText: '#ffffff', 20: '#ffdad6', 70: '#690005' },
  success: { main: '#16a34a', light: '#dcfce7', dark: '#14532d', contrastText: '#ffffff' },
  warning: { main: '#d97706', light: '#ffedd5', dark: '#7c2d12', contrastText: '#ffffff', 20: '#ffedd5', 80: '#7c2d12' },
  info: { main: '#0284c7', light: '#e0f2fe', dark: '#0c4a6e', contrastText: '#ffffff' },
  grey,
  blue,
  lavenderBlue,
  skyBlue,
  chip: lightChip,
  other: { cell: brand.paper, inputBackground: brand.paper },
  action: { hover: 'rgba(0, 40, 142, 0.06)' },
};

export const darkPalette = {
  mode: 'dark',
  gold: { main: brand.gold, contrastText: brand.navy },
  primary: {
    main: '#8ea2e8',
    light: '#dde1ff',
    dark: '#a8b9f0',
    contrastText: brand.navy,
  },
  secondary: {
    main: '#c5c8d4',
    light: '#2a3650',
    dark: '#8b8798',
    contrastText: '#eef2f7',
  },
  background: {
    default: '#0e1424',
    paper: '#1a2336',
    tableHeader: '#1e2940',
  },
  selection: {
    main: 'rgba(142, 162, 232, 0.16)',
  },
  text: {
    primary: '#eef2f7',
    secondary: '#c5c8d4',
    disabled: '#8b8798',
  },
  divider: 'rgba(255, 255, 255, 0.12)',
  error: { main: '#f97066', light: '#7a271a', dark: '#fda29b', contrastText: brand.navy, 20: '#7a271a', 70: '#fda29b' },
  success: { main: '#32d583', light: '#054f31', dark: '#6ce9a6', contrastText: brand.navy },
  warning: { main: brand.gold, light: '#7a4f01', dark: '#f6e3a1', contrastText: brand.navy, 20: '#7a4f01', 80: '#f6e3a1' },
  info: { main: '#7cd4fd', light: '#0c4a6e', dark: '#e0f2fe', contrastText: brand.navy },
  grey: {
    5: '#161e30',
    10: '#1a2336',
    20: '#1e2940',
    30: '#243049',
    40: '#2a3650',
    50: '#323e5a',
    60: '#3a4560',
    70: '#4a5568',
    80: '#5c677a',
    T10: '#8e98ad',
    T20: '#a8b0c2',
    T30: '#c5c8d4',
    T40: '#d5d8e2',
    T50: '#e4e6ee',
    T60: '#eef0f6',
    T70: '#eef2f7',
    T80: '#f5f7fb',
  },
  lavenderBlue: {
    10: '#1a2744',
    20: '#2c3f86',
    30: '#3a4f9a',
    50: '#8ea2e8',
    80: '#dae2fd',
  },
  skyBlue: { 25: '#0c4a6e', 30: '#38a8d8', 50: '#7cd4fd' },
  blue: { 10: '#1e2a4a' },
  chip: darkChip,
  other: { cell: '#1c2438', inputBackground: '#243049' },
  action: {
    active: '#9aa3b8',
    hover: 'rgba(142, 162, 232, 0.12)',
    disabled: 'rgba(154, 163, 184, 0.45)',
    disabledBackground: 'rgba(154, 163, 184, 0.12)',
  },
};
