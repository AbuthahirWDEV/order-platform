import { createTheme } from '@mui/material/styles';

// Warm palette: saturated orange for brand and actions, warm off-white for the
// page background, and a dark brown-charcoal for text to keep contrast high.
export const palette = {
  orange: '#E8590C',
  orangeLight: '#FF922B',
  orangeDark: '#BF4A0A',
  cream: '#FFF9F3',
  sand: '#F1E3D3',
  headerTint: '#FFF4E8',
  ink: '#2A1E14',
  muted: '#7A6A5C',
} as const;

export const theme = createTheme({
  palette: {
    primary: {
      main: palette.orange,
      light: palette.orangeLight,
      dark: palette.orangeDark,
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#2B2D42',
      contrastText: '#FFFFFF',
    },
    success: { main: '#2B8A3E' },
    warning: { main: '#F59F00' },
    info: { main: '#1C7ED6' },
    error: { main: '#C92A2A' },
    background: {
      default: palette.cream,
      paper: '#FFFFFF',
    },
    text: {
      primary: palette.ink,
      secondary: palette.muted,
    },
    divider: palette.sand,
  },
  shape: {
    borderRadius: 14,
  },
  typography: {
    fontFamily: '"Inter", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    h4: { fontWeight: 700, letterSpacing: '-0.02em' },
    h6: { fontWeight: 650 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: 'none' },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 10 },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: {
          fontWeight: 650,
          color: palette.muted,
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          fontSize: '0.72rem',
          backgroundColor: palette.headerTint,
        },
        root: { borderBottomColor: palette.sand },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: { minHeight: 56, fontWeight: 600 },
      },
    },
  },
});
