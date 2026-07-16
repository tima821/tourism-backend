import { alpha, createTheme } from "@mui/material/styles";

const getTheme = (mode = "light") =>
  createTheme({
    direction: "rtl",
    palette: {
      mode,
      primary: { main: "#0f766e", dark: "#115e59", light: "#5eead4" },
      secondary: { main: "#ea580c" },
      success: { main: "#15803d" },
      warning: { main: "#d97706" },
      background:
        mode === "dark"
          ? { default: "#07111f", paper: "#0f1d2f" }
          : { default: "#f4f7f6", paper: "#ffffff" },
    },
    shape: { borderRadius: 14 },
    typography: {
      fontFamily: '"Cairo", "Segoe UI", sans-serif',
      h1: { fontWeight: 800 },
      h2: { fontWeight: 800 },
      h3: { fontWeight: 800 },
      h4: { fontWeight: 800 },
      h5: { fontWeight: 750 },
      h6: { fontWeight: 750 },
      button: { fontWeight: 700 },
    },
    components: {
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: { root: { borderRadius: 10, textTransform: "none" } },
      },
      MuiCard: {
        styleOverrides: {
          root: ({ theme }) => ({
            border: `1px solid ${alpha(theme.palette.divider, 0.7)}`,
            boxShadow: "0 14px 40px rgba(15, 23, 42, 0.06)",
          }),
        },
      },
      MuiTextField: { defaultProps: { size: "small", fullWidth: true } },
      MuiDialog: { defaultProps: { fullWidth: true } },
      MuiTableCell: { styleOverrides: { head: { fontWeight: 800 } } },
    },
  });

export default getTheme;
