import React, { useState } from "react";
import {
  Avatar,
  Box,
  Button,
  Chip,
  Container,
  Divider,
  Grid2 as Grid,
  InputAdornment,
  Paper,
  Stack,
  TextField,
  Typography,
  alpha,
  useTheme,
} from "@mui/material";
import {
  AcUnit,
  ArrowForward,
  AutoAwesome,
  Build,
  CalendarMonth,
  Carpenter,
  ElectricalServices,
  FormatPaint,
  LocationOn,
  Payments,
  Plumbing,
  QrCode2,
  Search,
  Security,
  Star,
  Verified,
} from "@mui/icons-material";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  AnimatedCard,
  AnimatedCounter,
  PageTransition,
  PulseDot,
  StaggerContainer,
  StaggerItem,
} from "../components/common/MotionPrimitives";
import { DEMO_WORKERS } from "../services/mockDemoData";

const CATEGORIES = [
  { name: "Plumbing", icon: <Plumbing />, color: "#3B82F6", pros: 140 },
  { name: "Electrical", icon: <ElectricalServices />, color: "#F59E0B", pros: 112 },
  { name: "Carpentry", icon: <Carpenter />, color: "#10B981", pros: 89 },
  { name: "Painting", icon: <FormatPaint />, color: "#EC4899", pros: 96 },
  { name: "AC Repair", icon: <AcUnit />, color: "#06B6D4", pros: 64 },
  { name: "General Fix", icon: <Build />, color: "#6366F1", pros: 210 },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Geo-Match Local Pros",
    desc: "Filter verified workers by skill, daily rate, and live GPS proximity using 2dsphere geo-search.",
    icon: <LocationOn color="primary" />,
  },
  {
    step: "02",
    title: "Book & Track Live",
    desc: "Send date-range requests with conflict protection and receive instant Socket.IO status updates.",
    icon: <CalendarMonth color="secondary" />,
  },
  {
    step: "03",
    title: "PayPal & QR Verified",
    desc: "Verify technician identity via unique QR codes, pay safely with PayPal, and rate craftsmanship.",
    icon: <Payments color="success" />,
  },
];

export const LandingPage = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { isAuthenticated, user, enableDemoMode } = useAuth();
  const [heroQuery, setHeroQuery] = useState("");

  const handleHeroSearch = (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      enableDemoMode("user");
    }
    const q = heroQuery.trim();
    navigate(q ? `/explore?skill=${encodeURIComponent(q)}` : "/explore");
  };

  const handlePrimaryCta = () => {
    if (!isAuthenticated) {
      navigate("/signup");
    } else if (user?.role === "worker") {
      navigate("/worker/dashboard");
    } else {
      navigate("/explore");
    }
  };

  return (
    <PageTransition>
      <Container maxWidth="lg" sx={{ pt: { xs: 6, md: 10 }, pb: { xs: 6, md: 10 } }}>
        <Grid container spacing={6} alignItems="center">
          <Grid size={{ xs: 12, md: 6 }}>
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            >
              <Chip
                icon={<PulseDot size={8} />}
                label="Real-Time Local Skilled Worker Network"
                sx={{
                  mb: 2.5,
                  px: 1,
                  bgcolor: alpha(theme.palette.primary.main, 0.1),
                  color: "primary.main",
                  border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
                }}
              />

              <Typography
                variant="h1"
                sx={{
                  fontSize: { xs: "2.45rem", sm: "3.25rem", md: "3.75rem" },
                  lineHeight: 1.08,
                  mb: 2.5,
                }}
              >
                Hire Trusted Pros.{" "}
                <Box
                  component="span"
                  sx={{
                    background: "linear-gradient(135deg, #4F46E5 0%, #F59E0B 100%)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                  }}
                >
                  Fix Anything Fast.
                </Box>
              </Typography>

              <Typography
                variant="h6"
                color="text.secondary"
                sx={{ fontWeight: 400, lineHeight: 1.65, mb: 3, maxWidth: 520 }}
              >
                Discover nearby electricians, plumbers, carpenters, and technicians with verified
                QR identity badges, transparent daily rates, live booking alerts, and PayPal
                checkout.
              </Typography>

              {/* Interactive Hero Quick-Search */}
              <Paper
                component="form"
                onSubmit={handleHeroSearch}
                elevation={0}
                sx={{
                  p: 1,
                  pl: 2,
                  mb: 3,
                  borderRadius: 3.5,
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  maxWidth: 520,
                  bgcolor: alpha(theme.palette.background.paper, 0.92),
                  boxShadow:
                    theme.palette.mode === "dark"
                      ? "0 16px 36px rgba(0,0,0,0.4)"
                      : "0 16px 36px rgba(79,70,229,0.1)",
                }}
              >
                <TextField
                  fullWidth
                  variant="standard"
                  placeholder="Try Plumbing, Electrical, Smart Home..."
                  value={heroQuery}
                  onChange={(e) => setHeroQuery(e.target.value)}
                  InputProps={{
                    disableUnderline: true,
                    startAdornment: (
                      <InputAdornment position="start">
                        <Search color="primary" />
                      </InputAdornment>
                    ),
                  }}
                />
                <Button type="submit" variant="contained" sx={{ flexShrink: 0, px: 2.5 }}>
                  Find Pros
                </Button>
              </Paper>

              <Stack direction={{ xs: "column", sm: "row" }} spacing={1.8} mb={4}>
                <Button
                  size="large"
                  variant="contained"
                  endIcon={<ArrowForward />}
                  onClick={handlePrimaryCta}
                  sx={{ py: 1.5, px: 3.2, fontSize: "1rem" }}
                >
                  {isAuthenticated
                    ? user?.role === "worker"
                      ? "Open Worker Hub"
                      : "Explore Nearby Pros"
                    : "Start Hiring or Working"}
                </Button>

                {!isAuthenticated && (
                  <Button
                    size="large"
                    variant="outlined"
                    startIcon={<AutoAwesome />}
                    onClick={() => {
                      enableDemoMode("user");
                      navigate("/explore");
                    }}
                    sx={{ py: 1.5, px: 2.8 }}
                  >
                    Interactive Demo
                  </Button>
                )}
              </Stack>

              <Stack
                direction="row"
                spacing={4}
                divider={<Divider orientation="vertical" flexItem />}
              >
                <Box>
                  <Typography variant="h4" fontWeight={800} color="primary.main">
                    <AnimatedCounter value={650} suffix="+" />
                  </Typography>
                  <Typography variant="caption" color="text.secondary" fontWeight={600}>
                    Verified Tradespeople
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="h4" fontWeight={800}>
                    <AnimatedCounter value={48} suffix="h" />
                  </Typography>
                  <Typography variant="caption" color="text.secondary" fontWeight={600}>
                    Avg. Job Completion
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="h4" fontWeight={800} color="secondary.main">
                    4.9 ★
                  </Typography>
                  <Typography variant="caption" color="text.secondary" fontWeight={600}>
                    Customer Rating
                  </Typography>
                </Box>
              </Stack>
            </motion.div>
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <Box sx={{ position: "relative", minHeight: { xs: 360, md: 440 } }}>
              {DEMO_WORKERS.slice(0, 3).map((w, idx) => (
                <motion.div
                  key={w._id}
                  initial={{ opacity: 0, x: 40, y: 20 }}
                  animate={{
                    opacity: 1,
                    x: 0,
                    y: [0, idx % 2 === 0 ? -8 : 8, 0],
                  }}
                  transition={{
                    opacity: { duration: 0.5, delay: idx * 0.14 },
                    x: { duration: 0.5, delay: idx * 0.14 },
                    y: {
                      duration: 4.5 + idx,
                      repeat: Infinity,
                      ease: "easeInOut",
                      delay: idx * 0.4,
                    },
                  }}
                  style={{
                    position: idx === 0 ? "relative" : "absolute",
                    top: idx === 1 ? "34%" : idx === 2 ? "66%" : 0,
                    left: idx === 1 ? "12%" : idx === 2 ? "4%" : 0,
                    right: idx === 0 ? "8%" : 0,
                    zIndex: 3 - idx,
                  }}
                >
                  <Paper
                    elevation={0}
                    sx={{
                      p: 2.2,
                      borderRadius: 4,
                      backdropFilter: "blur(16px)",
                      bgcolor: alpha(theme.palette.background.paper, 0.88),
                      boxShadow:
                        theme.palette.mode === "dark"
                          ? "0 20px 44px rgba(0,0,0,0.45)"
                          : "0 20px 44px rgba(15,23,42,0.09)",
                      mb: idx === 0 ? 2 : 0,
                    }}
                  >
                    <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={2}>
                      <Stack direction="row" alignItems="center" spacing={1.8}>
                        <Avatar src={w.avatarUrl} sx={{ width: 52, height: 52 }} />
                        <Box>
                          <Stack direction="row" alignItems="center" spacing={0.6}>
                            <Typography variant="subtitle1" fontWeight={800}>
                              {w.username}
                            </Typography>
                            <Verified color="primary" sx={{ fontSize: 18 }} />
                          </Stack>
                          <Stack direction="row" spacing={0.8} mt={0.4} flexWrap="wrap">
                            {w.skills.slice(0, 2).map((s) => (
                              <Chip key={s} size="small" label={s} variant="outlined" />
                            ))}
                          </Stack>
                        </Box>
                      </Stack>
                      <Box textAlign="right">
                        <Typography variant="h6" fontWeight={800} color="primary.main">
                          ${w.dailyRate}
                          <Typography component="span" variant="caption" color="text.secondary">
                            /day
                          </Typography>
                        </Typography>
                        <Stack direction="row" alignItems="center" justifyContent="flex-end" spacing={0.4}>
                          <Star sx={{ fontSize: 15, color: "secondary.main" }} />
                          <Typography variant="caption" fontWeight={700}>
                            4.{9 - idx}
                          </Typography>
                        </Stack>
                      </Box>
                    </Stack>
                  </Paper>
                </motion.div>
              ))}
            </Box>
          </Grid>
        </Grid>
      </Container>

      <Box sx={{ py: 7, bgcolor: alpha(theme.palette.primary.main, 0.03) }}>
        <Container maxWidth="lg">
          <Stack
            direction={{ xs: "column", sm: "row" }}
            justifyContent="space-between"
            alignItems={{ sm: "flex-end" }}
            mb={4}
          >
            <Box>
              <Typography variant="overline" color="primary.main" fontWeight={800}>
                SPECIALTIES
              </Typography>
              <Typography variant="h3" fontWeight={800}>
                Every Trade Under One Roof
              </Typography>
            </Box>
            <Button
              endIcon={<ArrowForward />}
              onClick={() => {
                if (!isAuthenticated) enableDemoMode("user");
                navigate("/explore");
              }}
            >
              Browse All Skills
            </Button>
          </Stack>

          <StaggerContainer>
            <Grid container spacing={2.5}>
              {CATEGORIES.map((cat) => (
                <Grid key={cat.name} size={{ xs: 6, sm: 4, md: 2 }}>
                  <StaggerItem>
                    <AnimatedCard
                      sx={{ p: 2.5, cursor: "pointer", textAlign: "center" }}
                      onClick={() => {
                        if (!isAuthenticated) enableDemoMode("user");
                        navigate(`/explore?skill=${encodeURIComponent(cat.name)}`);
                      }}
                    >
                      <Box
                        sx={{
                          width: 52,
                          height: 52,
                          mx: "auto",
                          mb: 1.5,
                          borderRadius: 3,
                          display: "grid",
                          placeItems: "center",
                          bgcolor: alpha(cat.color, 0.14),
                          color: cat.color,
                        }}
                      >
                        {cat.icon}
                      </Box>
                      <Typography variant="subtitle1" fontWeight={700}>
                        {cat.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {cat.pros} pros nearby
                      </Typography>
                    </AnimatedCard>
                  </StaggerItem>
                </Grid>
              ))}
            </Grid>
          </StaggerContainer>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: 9 }}>
        <Box textAlign="center" maxWidth={620} mx="auto" mb={6}>
          <Typography variant="overline" color="primary.main" fontWeight={800}>
            WORKFLOW
          </Typography>
          <Typography variant="h3" fontWeight={800} gutterBottom>
            From Search to Fix in 3 Steps
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Built directly on HireNFix&apos;s geo-spatial search, real-time notifications, QR
            identity verification, and PayPal checkout pipeline.
          </Typography>
        </Box>

        <Grid container spacing={3} mb={7}>
          {HOW_IT_WORKS.map((item, idx) => (
            <Grid key={item.step} size={{ xs: 12, md: 4 }}>
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: idx * 0.12 }}
                style={{ height: "100%" }}
              >
                <AnimatedCard sx={{ p: 3.5 }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2.5}>
                    <Box
                      sx={{
                        width: 48,
                        height: 48,
                        borderRadius: 3,
                        display: "grid",
                        placeItems: "center",
                        bgcolor: alpha(theme.palette.primary.main, 0.1),
                      }}
                    >
                      {item.icon}
                    </Box>
                    <Typography
                      variant="h4"
                      sx={{
                        fontFamily: "JetBrains Mono, monospace",
                        color: alpha(theme.palette.text.primary, 0.14),
                        fontWeight: 800,
                      }}
                    >
                      {item.step}
                    </Typography>
                  </Stack>
                  <Typography variant="h5" fontWeight={700} gutterBottom>
                    {item.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" lineHeight={1.7}>
                    {item.desc}
                  </Typography>
                </AnimatedCard>
              </motion.div>
            </Grid>
          ))}
        </Grid>

        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
        >
          <Paper
            elevation={0}
            sx={{
              p: { xs: 3.5, md: 5 },
              borderRadius: 5,
              background: "linear-gradient(135deg, #312E81 0%, #4F46E5 55%, #7C3AED 100%)",
              color: "#fff",
            }}
          >
            <Grid container spacing={3} alignItems="center">
              <Grid size={{ xs: 12, md: 8 }}>
                <Stack direction="row" spacing={1} alignItems="center" mb={1.5}>
                  <QrCode2 />
                  <Security />
                  <Typography variant="overline" sx={{ fontWeight: 800, letterSpacing: 1.5 }}>
                    QR VERIFIED IDENTITY & PAYPAL PROTECTED
                  </Typography>
                </Stack>
                <Typography variant="h4" fontWeight={800} gutterBottom>
                  Are you a skilled technician or tradesperson?
                </Typography>
                <Typography variant="body1" sx={{ opacity: 0.88 }}>
                  Create your verified profile, upload up to 100 portfolio project photos, set your
                  daily rate, and receive instant local job requests.
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, md: 4 }} sx={{ textAlign: { md: "right" } }}>
                <Stack direction={{ xs: "column", sm: "row", md: "column" }} spacing={1.5}>
                  <Button
                    variant="contained"
                    size="large"
                    onClick={() => navigate("/signup")}
                    sx={{
                      bgcolor: "#fff",
                      color: "#312E81",
                      background: "#fff",
                      "&:hover": { bgcolor: "#F8FAFC" },
                    }}
                  >
                    Join as a Worker
                  </Button>
                  <Button
                    variant="outlined"
                    size="large"
                    onClick={() => {
                      enableDemoMode("worker");
                      navigate("/worker/dashboard");
                    }}
                    sx={{ color: "#fff", borderColor: "rgba(255,255,255,0.45)" }}
                  >
                    Preview Worker Hub
                  </Button>
                </Stack>
              </Grid>
            </Grid>
          </Paper>
        </motion.div>
      </Container>
    </PageTransition>
  );
};
