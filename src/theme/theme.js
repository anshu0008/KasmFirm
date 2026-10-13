import { createTheme } from "@mui/material/styles";

export const theme = createTheme({
  palette: {
    primary: {
      main: "#00288e",
      light: "#3755c3",
      dark: "#001453",
      contrastText: "#ffffff",
    },
    secondary: {
      main: "#1e40af",
      light: "#dae2fd",
      dark: "#131b2e",
      contrastText: "#ffffff",
    },
    background: {
      default: "#fbf8ff",
      paper: "#ffffff",
    },
    text: {
      primary: "#1a1b22",
      secondary: "#444653",
    },
    divider: "#e3e1eb",
    error: {
      main: "#ba1a1a",
    },
    success: {
      main: "#16a34a",
    },
    warning: {
      main: "#d97706",
    },
    info: {
      main: "#0284c7",
    },
  },
  typography: {
    fontFamily:
      '"Plus Jakarta Sans", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    h1: {
      fontWeight: 700,
      letterSpacing: "-0.02em",
      color: "#1a1b22",
    },
    h2: {
      fontWeight: 700,
      letterSpacing: "-0.02em",
      color: "#1a1b22",
    },
    h3: {
      fontWeight: 600,
      letterSpacing: "-0.01em",
      color: "#1a1b22",
    },
    h4: {
      fontWeight: 600,
      color: "#1a1b22",
    },
    h5: {
      fontWeight: 600,
      color: "#1a1b22",
    },
    h6: {
      fontWeight: 600,
      color: "#1a1b22",
    },
    subtitle1: {
      lineHeight: 1.6,
      color: "#444653",
    },
    subtitle2: {
      fontWeight: 600,
      color: "#565e74",
    },
    body1: {
      fontSize: "1rem",
      lineHeight: 1.7,
      color: "#444653",
    },
    body2: {
      fontSize: "0.875rem",
      lineHeight: 1.6,
      color: "#565e74",
    },
    button: {
      fontWeight: 600,
      textTransform: "none",
      letterSpacing: "0.01em",
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          padding: "10px 24px",
          boxShadow: "none",
          "&:hover": {
            boxShadow: "0 4px 12px rgba(0, 40, 142, 0.15)",
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          boxShadow: "0px 4px 20px rgba(15, 23, 42, 0.05)",
          border: "1px solid #e3e1eb",
          backgroundImage: "none",
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 600,
          borderRadius: 6,
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        variant: "outlined",
        autoComplete: "off",
        InputLabelProps: {
          shrink: true,
        },
      },
      styleOverrides: {
        root: {
          marginTop: "22px",
          "&.solytics-input-field": {
            marginTop: 0,
          },
          borderRadius: "4px",
          "&.no-label": {
            marginTop: "0px",
          },
          "& input.MuiInputBase-input": {
            padding: "8px 12px",
          },
          "& .MuiOutlinedInput-root.MuiInputBase-multiline": {
            height: "auto !important",
            padding: "8px 12px",
          },
          "& .MuiInputLabel-root": {
            transform: "none",
            top: "-18px",
            fontWeight: "500",
            lineHeight: "125%",
          },
          "& .MuiOutlinedInput-notchedOutline": {
            top: "-1px",
            legend: {
              display: "none",
            },
          },

          "& .MuiOutlinedInput-root": {
            borderRadius: "4px",
            height: "36px !important",
            fontWeight: 400,
            fontSize: 14,
            lineHeight: "125%",
          },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderColor: "#eeedf7",
          padding: "16px",
        },
        head: {
          fontWeight: 700,
          backgroundColor: "#f4f2fc",
          color: "#131b2e",
        },
      },
    },
  },
});

export const customTheme = theme;
