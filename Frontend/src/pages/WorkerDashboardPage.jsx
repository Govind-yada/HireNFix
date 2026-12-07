import React, { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Grid2 as Grid,
  Link as MuiLink,
  Paper,
  Skeleton,
  Stack,
  Tab,
  Tabs,
  Typography,
  alpha,
  useTheme,
} from "@mui/material";
import {
  AttachMoney,
  CalendarMonth,
  Cancel,
  CheckCircle,
  Email,
  HourglassTop,
  LocationOn,
  OpenInNew,
  Person,
  Phone,
  Refresh,
  WarningAmber,
} from "@mui/icons-material";
import { AnimatePresence, motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { bookingApi, extractApiError } from "../services/api";
import { DEMO_WORKER_BOOKINGS } from "../services/mockDemoData";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import {
  AnimatedCard,
  AnimatedCounter,
  PageTransition,
} from "../components/common/MotionPrimitives";

export const WorkerDashboardPage = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { user, demoMode } = useAuth();
  const { showToast } = useToast();

  const [tab, setTab] = useState("pending");
  const [grouped, setGrouped] = useState({
    pending: [],
    accepted: [],
    rejected: [],
    completed: [],
  });
  const [loading, setLoading] = useState(true);
  const [respondingId, setRespondingId] = useState(null);
  const [error, setError] = useState(null);

  const isProfileComplete =
    Boolean(user?.dailyRate && user.dailyRate > 0) &&
    Boolean(user?.skills && user.skills.length > 0);

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (demoMode) {
        setGrouped({
          ...DEMO_WORKER_BOOKINGS,
          completed: [],
        });
        setLoading(false);
        return;
      }

      const [groupedRes, completedRes] = await Promise.allSettled([
        bookingApi.getWorkerBookings(),
        bookingApi.getWorkerBookings("completed"),
      ]);

      const next = {
        pending: [],
        accepted: [],
        rejected: [],
        completed: [],
      };

      if (groupedRes.status === "fulfilled" && !Array.isArray(groupedRes.value.bookings)) {
        next.pending = groupedRes.value.bookings.pending || [];
        next.accepted = groupedRes.value.bookings.accepted || [];
        next.rejected = groupedRes.value.bookings.rejected || [];
      } else if (groupedRes.status === "rejected") {
        setError(extractApiError(groupedRes.reason, "Failed to load worker bookings"));
      }

      if (completedRes.status === "fulfilled" && Array.isArray(completedRes.value.bookings)) {
        next.completed = completedRes.value.bookings;
      }

      setGrouped(next);
    } catch (err) {
      setError(extractApiError(err, "Failed to load worker bookings"));
    } finally {
      setLoading(false);
    }
  }, [demoMode]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const handleRespond = async (bookingId, accept) => {
    setRespondingId(bookingId);
    try {
      if (!demoMode) {
        await bookingApi.respondBooking({ bookingId, accept });
      }
      setGrouped((prev) => {
        const target = prev.pending.find((b) => b._id === bookingId);
        if (!target) return prev;
        const updated = {
          ...target,
          status: accept ? "accepted" : "rejected",
          acceptedAt: accept ? new Date().toISOString() : undefined,
        };
        return {
          ...prev,
          pending: prev.pending.filter((b) => b._id !== bookingId),
          accepted: accept ? [updated, ...prev.accepted] : prev.accepted,
          rejected: !accept ? [updated, ...prev.rejected] : prev.rejected,
        };
      });
      showToast(`Booking ${accept ? "accepted" : "rejected"}!`, accept ? "success" : "info");
    } catch (err) {
      showToast(extractApiError(err, "Could not update booking"), "error");
    } finally {
      setRespondingId(null);
    }
  };

  const handleComplete = async (bookingId) => {
    setRespondingId(bookingId);
    try {
      if (!demoMode) {
        await bookingApi.completeBooking(bookingId);
      }
      setGrouped((prev) => {
        const target = prev.accepted.find((b) => b._id === bookingId);
        if (!target) return prev;
        const updated = { ...target, status: "completed" };
        return {
          ...prev,
          accepted: prev.accepted.filter((b) => b._id !== bookingId),
          completed: [updated, ...prev.completed],
        };
      });
      showToast("Job marked as completed!", "success");
    } catch (err) {
      showToast(extractApiError(err, "Could not complete booking"), "error");
    } finally {
      setRespondingId(null);
    }
  };

  const totalEarnings = [...grouped.accepted, ...grouped.completed].reduce(
    (acc, b) => acc + (b.totalCost || 0),
    0
  );
  const activeList = grouped[tab] || [];

  if (user && user.role !== "worker") {
    return (
      <Container maxWidth="md" sx={{ py: 8 }}>
        <Alert severity="info">
          This dashboard is exclusively for Worker accounts (`role: &quot;worker&quot;`).
        </Alert>
      </Container>
    );
  }

  return (
    <PageTransition>
      <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          justifyContent="space-between"
          alignItems={{ sm: "flex-end" }}
          spacing={2}
          mb={4}
        >
          <Box>
            <Typography variant="overline" color="primary.main" fontWeight={800}>
              WORKER COMMAND CENTER
            </Typography>
            <Typography variant="h3" fontWeight={800}>
              Incoming Jobs & Schedule
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Review customer requests, accept or decline bookings, and monitor earnings.
            </Typography>
          </Box>
          <Stack direction="row" spacing={1}>
            <Button variant="outlined" startIcon={<Refresh />} onClick={fetchBookings}>
              Refresh
            </Button>
            <Button variant="contained" onClick={() => navigate("/profile")}>
              Edit Skills & Rate
            </Button>
          </Stack>
        </Stack>

        {!isProfileComplete && (
          <Alert
            severity="warning"
            icon={<WarningAmber />}
            action={
              <Button color="inherit" size="small" onClick={() => navigate("/profile")}>
                Complete Now
              </Button>
            }
            sx={{ mb: 3, borderRadius: 3 }}
          >
            Your worker profile is incomplete! Set your <strong>Daily Rate (&gt; $0)</strong> and{" "}
            <strong>at least 1 Skill</strong> so customers can book you and you can respond to
            requests.
          </Alert>
        )}

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        <Grid container spacing={2.5} mb={4}>
          {[
            {
              label: "Pending Requests",
              val: grouped.pending.length,
              icon: <HourglassTop color="warning" />,
              color: theme.palette.warning.main,
            },
            {
              label: "Accepted Jobs",
              val: grouped.accepted.length,
              icon: <CheckCircle color="success" />,
              color: theme.palette.success.main,
            },
            {
              label: "Completed",
              val: grouped.completed.length,
              icon: <CheckCircle color="primary" />,
              color: theme.palette.primary.main,
            },
            {
              label: "Projected Revenue",
              val: totalEarnings,
              prefix: "$",
              icon: <AttachMoney color="primary" />,
              color: theme.palette.secondary.main,
            },
          ].map((kpi) => (
            <Grid key={kpi.label} size={{ xs: 6, md: 3 }}>
              <AnimatedCard sx={{ p: 2.5 }} hoverLift={-4}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                  <Typography variant="caption" color="text.secondary" fontWeight={700}>
                    {kpi.label}
                  </Typography>
                  <Box
                    sx={{
                      p: 0.9,
                      borderRadius: 2.5,
                      bgcolor: alpha(kpi.color, 0.12),
                      display: "grid",
                      placeItems: "center",
                    }}
                  >
                    {kpi.icon}
                  </Box>
                </Stack>
                <Typography variant="h4" fontWeight={800}>
                  <AnimatedCounter value={kpi.val} prefix={kpi.prefix || ""} />
                </Typography>
              </AnimatedCard>
            </Grid>
          ))}
        </Grid>

        <Paper elevation={0} sx={{ borderRadius: 4, overflow: "hidden" }}>
          <Tabs
            value={tab}
            onChange={(_, val) => setTab(val)}
            variant="scrollable"
            scrollButtons="auto"
            sx={{ px: 2, pt: 1, borderBottom: `1px solid ${theme.palette.divider}` }}
          >
            <Tab value="pending" label={`Pending (${grouped.pending.length})`} />
            <Tab value="accepted" label={`Accepted (${grouped.accepted.length})`} />
            <Tab value="completed" label={`Completed (${grouped.completed.length})`} />
            <Tab value="rejected" label={`Rejected (${grouped.rejected.length})`} />
          </Tabs>

          <Box sx={{ p: { xs: 2, md: 3 } }}>
            {loading ? (
              <Stack spacing={2}>
                {[1, 2].map((i) => (
                  <Skeleton key={i} variant="rounded" height={150} sx={{ borderRadius: 3 }} />
                ))}
              </Stack>
            ) : activeList.length === 0 ? (
              <Box textAlign="center" py={6}>
                <Typography variant="h6" fontWeight={700} gutterBottom>
                  No {tab} bookings
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  New requests from local customers will appear here in real time.
                </Typography>
              </Box>
            ) : (
              <AnimatePresence mode="popLayout">
                <Stack spacing={2.5}>
                  {activeList.map((b) => {
                    const client = typeof b.user === "object" ? b.user : null;
                    const hasCoords =
                      b.location?.lat !== undefined && b.location?.lng !== undefined;

                    return (
                      <motion.div
                        key={b._id}
                        layout
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: -24 }}
                        transition={{ duration: 0.25 }}
                      >
                        <Paper
                          elevation={0}
                          sx={{
                            p: 3,
                            borderRadius: 3.5,
                            border: `1px solid ${theme.palette.divider}`,
                          }}
                        >
                          <Grid container spacing={2.5} alignItems="center">
                            <Grid size={{ xs: 12, md: 7 }}>
                              <Stack direction="row" spacing={2} alignItems="center" mb={1.5}>
                                <Avatar
                                  src={client?.avatarUrl}
                                  sx={{ width: 48, height: 48, bgcolor: "primary.main" }}
                                >
                                  {client?.username?.charAt(0) || <Person />}
                                </Avatar>
                                <Box>
                                  <Stack direction="row" spacing={1} alignItems="center">
                                    <Typography variant="h6" fontWeight={800}>
                                      {b.workDetails}
                                    </Typography>
                                    <Chip
                                      size="small"
                                      label={
                                        b.paymentStatus === "paid" ? "PAID" : "PAYMENT PENDING"
                                      }
                                      color={b.paymentStatus === "paid" ? "success" : "default"}
                                      variant="outlined"
                                    />
                                  </Stack>
                                  <Typography variant="body2" fontWeight={600}>
                                    Client: {client?.username || "Customer"}
                                  </Typography>
                                </Box>
                              </Stack>

                              <Stack spacing={0.7}>
                                <Stack direction="row" spacing={1} alignItems="center">
                                  <CalendarMonth fontSize="small" color="action" />
                                  <Typography variant="body2">
                                    {new Date(b.startDate).toLocaleDateString()} →{" "}
                                    {new Date(b.endDate).toLocaleDateString()}
                                  </Typography>
                                </Stack>
                                <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                                  <LocationOn fontSize="small" color="action" />
                                  <Typography variant="body2" color="text.secondary">
                                    {b.workAddress}
                                  </Typography>
                                  {hasCoords && (
                                    <MuiLink
                                      href={`https://www.google.com/maps?q=${b.location.lat},${b.location.lng}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      variant="caption"
                                      sx={{ display: "inline-flex", alignItems: "center", gap: 0.3 }}
                                    >
                                      Map <OpenInNew sx={{ fontSize: 12 }} />
                                    </MuiLink>
                                  )}
                                </Stack>
                                {client?.email && (
                                  <Stack direction="row" spacing={2} flexWrap="wrap">
                                    <Stack direction="row" spacing={0.6} alignItems="center">
                                      <Email fontSize="small" color="action" />
                                      <Typography variant="caption" color="text.secondary">
                                        {client.email}
                                      </Typography>
                                    </Stack>
                                    {client.phone && (
                                      <Stack direction="row" spacing={0.6} alignItems="center">
                                        <Phone fontSize="small" color="action" />
                                        <Typography variant="caption" color="text.secondary">
                                          {client.phone}
                                        </Typography>
                                      </Stack>
                                    )}
                                  </Stack>
                                )}
                              </Stack>
                            </Grid>

                            <Grid
                              size={{ xs: 12, md: 5 }}
                              sx={{ textAlign: { md: "right" } }}
                            >
                              <Typography variant="h4" fontWeight={800} color="primary.main" mb={1.5}>
                                ${b.totalCost}
                              </Typography>

                              {b.status === "pending" ? (
                                <Stack
                                  direction="row"
                                  spacing={1.2}
                                  justifyContent={{ md: "flex-end" }}
                                >
                                  <Button
                                    variant="outlined"
                                    color="error"
                                    disabled={respondingId === b._id}
                                    onClick={() => handleRespond(b._id, false)}
                                    startIcon={<Cancel />}
                                  >
                                    Decline
                                  </Button>
                                  <Button
                                    variant="contained"
                                    color="success"
                                    disabled={respondingId === b._id}
                                    onClick={() => handleRespond(b._id, true)}
                                    startIcon={
                                      respondingId === b._id ? (
                                        <CircularProgress size={16} color="inherit" />
                                      ) : (
                                        <CheckCircle />
                                      )
                                    }
                                  >
                                    Accept Job
                                  </Button>
                                </Stack>
                              ) : b.status === "accepted" ? (
                                <Stack
                                  direction="row"
                                  spacing={1}
                                  alignItems="center"
                                  justifyContent={{ md: "flex-end" }}
                                >
                                  <Chip label="ACCEPTED" color="success" />
                                  <Button
                                    size="small"
                                    variant="contained"
                                    color="primary"
                                    disabled={respondingId === b._id}
                                    onClick={() => handleComplete(b._id)}
                                    startIcon={
                                      respondingId === b._id ? (
                                        <CircularProgress size={14} color="inherit" />
                                      ) : (
                                        <CheckCircle />
                                      )
                                    }
                                  >
                                    Mark Completed
                                  </Button>
                                </Stack>
                              ) : (
                                <Chip
                                  label={b.status.toUpperCase()}
                                  color={
                                    b.status === "completed"
                                      ? "success"
                                      : "error"
                                  }
                                />
                              )}
                            </Grid>
                          </Grid>
                        </Paper>
                      </motion.div>
                    );
                  })}
                </Stack>
              </AnimatePresence>
            )}
          </Box>
        </Paper>
      </Container>
    </PageTransition>
  );
};
