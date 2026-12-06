import React from "react";
import { Box, Container, Divider, Stack, Typography, useTheme } from "@mui/material";
import { Navbar } from "./Navbar";
import { FloatingOrb } from "../common/MotionPrimitives";

export const AppShell = ({ children }) => {
  const theme = useTheme();

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <FloatingOrb
        size={420}
        color={theme.palette.mode === "dark" ? "#4F46E5" : "#C7D2FE"}
        top="-120px"
        left="-100px"
        duration={15}
      />
      <FloatingOrb
        size={360}
        color={theme.palette.mode === "dark" ? "#D97706" : "#FDE68A"}
        bottom="5%"
        right="-120px"
        duration={18}
      />

      <Navbar />

      <Box component="main" sx={{ flex: 1, position: "relative", zIndex: 1 }}>
        {children}
      </Box>

      <Box
        component="footer"
        sx={{
          position: "relative",
          zIndex: 1,
          mt: 8,
          py: 4,
          borderTop: `1px solid ${theme.palette.divider}`,
          bgcolor: theme.palette.background.paper,
        }}
      >
        <Container maxWidth="lg">
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems="center"
            spacing={2}
          >
            <Typography variant="body2" fontWeight={700}>
              HireNFix — Hyperlocal Skilled Worker Marketplace
            </Typography>
            <Divider orientation="vertical" flexItem sx={{ display: { xs: "none", sm: "block" } }} />
            <Typography variant="caption" color="text.secondary">
              Powered by GeoSearch, QR Identity Verification, Real-Time Socket.IO & PayPal Checkout
            </Typography>
          </Stack>
        </Container>
      </Box>
    </Box>
  );
};
