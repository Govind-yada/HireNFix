import React from "react";
import { Box, Container, Grid2 as Grid, Paper, Stack, Typography, alpha, useTheme } from "@mui/material";
import { BuildCircle, CheckCircle, QrCode2, Speed } from "@mui/icons-material";
import { motion } from "framer-motion";
import { PageTransition } from "../../components/common/MotionPrimitives";

export const AuthLayout = ({ title, subtitle, children }) => {
  const theme = useTheme();

  return (
    <PageTransition>
      <Container maxWidth="lg" sx={{ py: { xs: 4, md: 7 } }}>
        <Grid container spacing={4} alignItems="stretch">
          <Grid size={{ xs: 12, md: 5 }} sx={{ display: { xs: "none", md: "flex" } }}>
            <Paper
              elevation={0}
              sx={{
                width: "100%",
                p: 4.5,
                borderRadius: 5,
                background: "linear-gradient(155deg, #1E1B4B 0%, #4338CA 60%, #4F46E5 100%)",
                color: "#fff",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                position: "relative",
                overflow: "hidden",
              }}
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
                style={{
                  position: "absolute",
                  width: 280,
                  height: 280,
                  borderRadius: "50%",
                  border: "1px dashed rgba(255,255,255,0.2)",
                  top: -70,
                  right: -70,
                }}
              />
              <Box>
                <Stack direction="row" spacing={1.2} alignItems="center" mb={4}>
                  <BuildCircle sx={{ fontSize: 32 }} />
                  <Typography variant="h5" fontWeight={800}>
                    HireNFix
                  </Typography>
                </Stack>
                <Typography variant="h3" fontWeight={800} gutterBottom sx={{ lineHeight: 1.15 }}>
                  Craftsmanship meets instant booking.
                </Typography>
                <Typography variant="body1" sx={{ opacity: 0.85, mt: 2, lineHeight: 1.7 }}>
                  Every account receives an encrypted QR identity badge, OTP email verification,
                  and real-time booking notifications.
                </Typography>
              </Box>

              <Stack spacing={2} mt={5}>
                {[
                  { icon: <CheckCircle fontSize="small" />, text: "OTP Email Security & JWT Cookie Sessions" },
                  { icon: <QrCode2 fontSize="small" />, text: "Auto-Generated Cloudinary QR Identity" },
                  { icon: <Speed fontSize="small" />, text: "Live Socket.IO Alerts & PayPal Escrow" },
                ].map((f, i) => (
                  <motion.div
                    key={f.text}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.15 * (i + 1) }}
                  >
                    <Stack direction="row" spacing={1.5} alignItems="center">
                      <Box
                        sx={{
                          p: 0.8,
                          borderRadius: 2,
                          bgcolor: "rgba(255,255,255,0.14)",
                          display: "grid",
                          placeItems: "center",
                        }}
                      >
                        {f.icon}
                      </Box>
                      <Typography variant="body2" fontWeight={600}>
                        {f.text}
                      </Typography>
                    </Stack>
                  </motion.div>
                ))}
              </Stack>
            </Paper>
          </Grid>

          <Grid size={{ xs: 12, md: 7 }}>
            <Paper
              elevation={0}
              sx={{
                p: { xs: 3, sm: 5 },
                borderRadius: 5,
                bgcolor: alpha(theme.palette.background.paper, 0.9),
                backdropFilter: "blur(16px)",
              }}
            >
              <Typography variant="h4" fontWeight={800} gutterBottom>
                {title}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3.5 }}>
                {subtitle}
              </Typography>
              {children}
            </Paper>
          </Grid>
        </Grid>
      </Container>
    </PageTransition>
  );
};
