import { createTheme, alpha } from "@mui/material/styles";

export const buildAppTheme = (mode) => {
  const isDark = mode === "dark";

  const primaryMain = isDark ? "#818CF8" : "#4F46E5";
  const secondaryMain = isDark ? "#FBBF24" : "#F59E0B";
  const bgDefault = isDark ? "#070B14" : "#F8FAFC";
  const bgPaper = isDark ? "#0F172A" : "#FFFFFF";
  const textPrimary = isDark ? "#F8FAFC" : "#0F172A";
  const textSecondary = isDark ? "#94A3B8" : "#475569";

  return createTheme({
    palette: {
      mode,
      primary: {
        main: primaryMain,
        light: isDark ? "#A5B4FC" : "#6366F1",
        dark: isDark ? "#6366F1" : "#3730A3",
        contrastText: "#FFFFFF",
      },
      secondary: {
        main: secondaryMain,
        light: "#FCD34D",
        dark: "#D97706",
        contrastText: "#0F172A",
      },
      success: {
        main: isDark ? "#34D399" : "#10B981",
      },
      warning: {
        main: "#F59E0B",
      },
      error: {
        main: isDark ? "#FB7185" : "#EF4444",
      },
      background: {
        default: bgDefault,
        paper: bgPaper,
      },
      text: {
        primary: textPrimary,
        secondary: textSecondary,
      },
      divider: isDark ? alpha("#94A3B8", 0.14) : alpha("#0F172A", 0.08),
    },
    typography: {
      fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, sans-serif',
      h1: {
        fontFamily: '"Plus Jakarta Sans", sans-serif',
        fontWeight: 800,
        letterSpacing: "-0.03em",
      },
      h2: {
        fontFamily: '"Plus Jakarta Sans", sans-serif',
        fontWeight: 800,
        letterSpacing: "-0.025em",
      },
      h3: {
        fontFamily: '"Plus Jakarta Sans", sans-serif',
        fontWeight: 700,
        letterSpacing: "-0.02em",
      },
      h4: {
        fontFamily: '"Plus Jakarta Sans", sans-serif',
        fontWeight: 700,
        letterSpacing: "-0.015em",
      },
      h5: {
        fontFamily: '"Plus Jakarta Sans", sans-serif',
        fontWeight: 700,
      },
      h6: {
        fontFamily: '"Plus Jakarta Sans", sans-serif',
        fontWeight: 700,
      },
      button: {
        fontWeight: 600,
        textTransform: "none",
      },
    },
    shape: {
      borderRadius: 16,
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          html: {
            scrollBehavior: "smooth",
          },
          body: {
            backgroundColor: bgDefault,
            backgroundImage: isDark
              ? `radial-gradient(${alpha("#818CF8", 0.11)} 1px, transparent 1px)`
              : `radial-gradient(${alpha("#4F46E5", 0.08)} 1px, transparent 1px)`,
            backgroundSize: "24px 24px",
            color: textPrimary,
            overflowX: "hidden",
            transition: "background-color 0.25s ease, color 0.25s ease",
          },
          "::-webkit-scrollbar": {
            width: "8px",
            height: "8px",
          },
          "::-webkit-scrollbar-thumb": {
            backgroundColor: isDark
              ? alpha("#94A3B8", 0.28)
              : alpha("#64748B", 0.28),
            borderRadius: "999px",
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            paddingInline: 20,
            paddingBlock: 10,
            fontSize: "0.925rem",
            boxShadow: "none",
            transition: "all 0.22s cubic-bezier(0.22, 1, 0.36, 1)",
            "&:hover": {
              transform: "translateY(-1px)",
              boxShadow: isDark
                ? `0 8px 24px ${alpha(primaryMain, 0.28)}`
                : `0 8px 20px ${alpha(primaryMain, 0.22)}`,
            },
            "&:active": {
              transform: "translateY(0)",
            },
          },
          containedPrimary: {
            background: isDark
              ? "linear-gradient(135deg, #6366F1 0%, #818CF8 100%)"
              : "linear-gradient(135deg, #4F46E5 0%, #6366F1 100%)",
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: "none",
            border: `1px solid ${
              isDark ? alpha("#94A3B8", 0.14) : alpha("#0F172A", 0.07)
            }`,
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 20,
            boxShadow: isDark
              ? "0 10px 30px rgba(0,0,0,0.35)"
              : "0 10px 30px rgba(15,23,42,0.05)",
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: 10,
            fontWeight: 600,
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 12,
          },
        },
      },
    },
  });
};
