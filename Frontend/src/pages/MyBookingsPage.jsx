import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  Container,
  Grid2 as Grid,
  Paper,
  Stack,
  Step,
  StepLabel,
  Stepper,
  Tab,
  Tabs,
  TextField,
  Typography,
  alpha,
  useTheme,
} from "@mui/material";
import {
  CalendarMonth,
  CheckCircle,
  Explore,
  LocationOn,
  Payment,
  RateReview,
} from "@mui/icons-material";
import { useNavigate, useSearchParams } from "react-router-dom";
import { bookingApi, extractApiError, paymentApi } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import {
  AnimatedCard,
  PageTransition,
  StaggerContainer,
  StaggerItem,
} from "../components/common/MotionPrimitives";
import { PayPalModal } from "../components/payment/PayPalModal";
import { ReviewModal } from "../components/review/ReviewModal";

function getBookingStep(booking) {
  if (booking.status === "rejected") return 0;
  if (booking.status === "completed") return 4;
  if (booking.paymentStatus === "paid") return 3;
  if (booking.status === "accepted") return 2;
  return 1;
}

export const MyBookingsPage = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { demoMode } = useAuth();
  const { showToast } = useToast();

  const [bookings, setBookings] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("hirenfix_user_bookings") || "[]");
    } catch {
      return [];
    }
  });

  const [statusFilter, setStatusFilter] = useState("all");
  const [manualBookingId, setManualBookingId] = useState("");
  const [manualOrderId, setManualOrderId] = useState(searchParams.get("token") || "");
  const [payBooking, setPayBooking] = useState(null);
  const [reviewBooking, setReviewBooking] = useState(null);
  const [capturing, setCapturing] = useState(false);

  const persistBookings = (next) => {
    setBookings(next);
    localStorage.setItem("hirenfix_user_bookings", JSON.stringify(next));
  };

  useEffect(() => {
    if (demoMode) return;
    let active = true;
    bookingApi
      .getUserBookings()
      .then((res) => {
        if (active && Array.isArray(res?.bookings)) {
          persistBookings(res.bookings);
        }
      })
      .catch(() => {
        // Fallback to locally cached bookings if request fails
      });
    return () => {
      active = false;
    };
  }, [demoMode]);

  useEffect(() => {
    const token = searchParams.get("token");
    if (token) {
      setManualOrderId(token);
    }
  }, [searchParams]);

  const filteredBookings = useMemo(() => {
    if (statusFilter === "all") return bookings;
    return bookings.filter((b) => b.status === statusFilter);
  }, [bookings, statusFilter]);

  const handlePaySuccess = (bookingId, orderId) => {
    const next = bookings.map((b) =>
      b._id === bookingId
        ? { ...b, paymentStatus: "paid", paymentId: orderId }
        : b
    );
    persistBookings(next);
  };

  const handleReviewSuccess = (bookingId, rating, review) => {
    const next = bookings.map((b) =>
      b._id === bookingId ? { ...b, rating, review } : b
    );
    persistBookings(next);
  };

  const handleDemoSimulateStatus = (bookingId, status) => {
    const next = bookings.map((b) => (b._id === bookingId ? { ...b, status } : b));
    persistBookings(next);
    showToast(`Demo status updated to ${status}`, "info");
  };

  const handleQuickPayById = () => {
    if (!manualBookingId.trim()) return;
    setPayBooking({
      _id: manualBookingId.trim(),
      user: "",
      worker: "",
      status: "accepted",
      startDate: new Date().toISOString(),
      endDate: new Date().toISOString(),
      totalCost: 0,
      workAddress: "Booking Lookup",
      location: { lat: 0, lng: 0 },
      workDetails: "Service Booking",
      paymentStatus: "pending",
    });
  };

  const handleQuickCapture = async () => {
    if (!manualOrderId.trim()) return;
    setCapturing(true);
    try {
      if (!demoMode) {
        await paymentApi.capturePayment(manualOrderId.trim());
      }
      showToast("PayPal order captured successfully!", "success");
      setManualOrderId("");
    } catch (err) {
      showToast(extractApiError(err, "Capture failed"), "error");
    } finally {
      setCapturing(false);
    }
  };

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
              CUSTOMER TRACKER
            </Typography>
            <Typography variant="h3" fontWeight={800}>
              My Bookings & Payments
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Track requested jobs, complete PayPal checkout once accepted, and leave reviews.
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<Explore />}
            onClick={() => navigate("/explore")}
          >
            Find Another Pro
          </Button>
        </Stack>

        <Paper
          elevation={0}
          sx={{
            p: 2.5,
            borderRadius: 4,
            mb: 3,
            bgcolor: alpha(theme.palette.primary.main, 0.04),
          }}
        >
          <Grid container spacing={2} alignItems="center">
            <Grid size={{ xs: 12, md: 6 }}>
              <Stack direction="row" spacing={1}>
                <TextField
                  fullWidth
                  size="small"
                  label="Pay by Booking ID (once worker accepted)"
                  placeholder="Paste MongoDB Booking _id"
                  value={manualBookingId}
                  onChange={(e) => setManualBookingId(e.target.value)}
                />
                <Button variant="outlined" onClick={handleQuickPayById}>
                  Pay
                </Button>
              </Stack>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <Stack direction="row" spacing={1}>
                <TextField
                  fullWidth
                  size="small"
                  label="Capture PayPal Order ID"
                  placeholder="Order ID / PayPal return token"
                  value={manualOrderId}
                  onChange={(e) => setManualOrderId(e.target.value)}
                />
                <Button
                  variant="contained"
                  color="success"
                  disabled={capturing}
                  onClick={handleQuickCapture}
                >
                  Capture
                </Button>
              </Stack>
            </Grid>
          </Grid>
        </Paper>

        <Paper elevation={0} sx={{ borderRadius: 3.5, mb: 3 }}>
          <Tabs
            value={statusFilter}
            onChange={(_, v) => setStatusFilter(v)}
            variant="scrollable"
            scrollButtons="auto"
            sx={{ px: 2 }}
          >
            <Tab value="all" label={`All (${bookings.length})`} />
            <Tab
              value="pending"
              label={`Pending (${bookings.filter((b) => b.status === "pending").length})`}
            />
            <Tab
              value="accepted"
              label={`Accepted (${bookings.filter((b) => b.status === "accepted").length})`}
            />
            <Tab
              value="completed"
              label={`Completed (${bookings.filter((b) => b.status === "completed").length})`}
            />
            <Tab
              value="rejected"
              label={`Rejected (${bookings.filter((b) => b.status === "rejected").length})`}
            />
          </Tabs>
        </Paper>

        {!demoMode && (
          <Alert severity="info" sx={{ mb: 3 }}>
            Bookings you request from this browser are tracked below so you can trigger{" "}
            <strong>/api/payment/create</strong>, <strong>/api/payment/capture</strong>, and{" "}
            <strong>/api/booking/:id/review</strong>.
          </Alert>
        )}

        {filteredBookings.length === 0 ? (
          <Paper elevation={0} sx={{ p: 6, textAlign: "center", borderRadius: 4 }}>
            <CalendarMonth sx={{ fontSize: 48, color: "text.disabled", mb: 1 }} />
            <Typography variant="h6" fontWeight={800} gutterBottom>
              {bookings.length === 0 ? "No bookings requested yet" : `No ${statusFilter} bookings`}
            </Typography>
            <Typography variant="body2" color="text.secondary" mb={3}>
              Browse verified professionals nearby and send your first booking request.
            </Typography>
            <Button variant="contained" onClick={() => navigate("/explore")}>
              Explore Skilled Workers
            </Button>
          </Paper>
        ) : (
          <StaggerContainer>
            <Grid container spacing={3}>
              {filteredBookings.map((b) => (
                <Grid key={b._id} size={{ xs: 12, md: 6 }}>
                  <StaggerItem>
                    <AnimatedCard sx={{ p: 3 }}>
                      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" mb={2}>
                        <Stack direction="row" spacing={1.5} alignItems="center">
                          <Avatar
                            src={b.workerAvatar || b.worker?.avatarUrl}
                            sx={{ bgcolor: "primary.main" }}
                          >
                            {(b.workerName || b.worker?.username || "W").charAt(0)}
                          </Avatar>
                          <Box>
                            <Typography variant="h6" fontWeight={800}>
                              {b.workDetails}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              Pro: {b.workerName || b.worker?.username || String(b.worker)}
                            </Typography>
                          </Box>
                        </Stack>
                        <Stack direction="row" spacing={0.8}>
                          <Chip
                            size="small"
                            label={b.status.toUpperCase()}
                            color={
                              b.status === "accepted" || b.status === "completed"
                                ? "success"
                                : b.status === "rejected"
                                ? "error"
                                : "warning"
                            }
                          />
                          <Chip
                            size="small"
                            label={b.paymentStatus === "paid" ? "PAID" : "UNPAID"}
                            color={b.paymentStatus === "paid" ? "success" : "default"}
                            variant="outlined"
                          />
                        </Stack>
                      </Stack>

                      {b.status !== "rejected" && (
                        <Stepper
                          activeStep={getBookingStep(b)}
                          alternativeLabel
                          sx={{ mb: 2.2, "& .MuiStepLabel-label": { fontSize: 11 } }}
                        >
                          <Step>
                            <StepLabel>Requested</StepLabel>
                          </Step>
                          <Step>
                            <StepLabel>Accepted</StepLabel>
                          </Step>
                          <Step>
                            <StepLabel>Paid</StepLabel>
                          </Step>
                          <Step>
                            <StepLabel>Completed</StepLabel>
                          </Step>
                        </Stepper>
                      )}

                      <Stack spacing={0.9} mb={2.5}>
                        <Stack direction="row" spacing={1} alignItems="center">
                          <CalendarMonth fontSize="small" color="action" />
                          <Typography variant="body2">
                            {new Date(b.startDate).toLocaleDateString()} →{" "}
                            {new Date(b.endDate).toLocaleDateString()}
                          </Typography>
                        </Stack>
                        <Stack direction="row" spacing={1} alignItems="center">
                          <LocationOn fontSize="small" color="action" />
                          <Typography variant="body2" color="text.secondary">
                            {b.workAddress}
                          </Typography>
                        </Stack>
                        <Typography variant="caption" sx={{ fontFamily: "JetBrains Mono, monospace" }}>
                          ID: {b._id}
                        </Typography>
                      </Stack>

                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                        pt={2}
                        sx={{ borderTop: `1px solid ${theme.palette.divider}` }}
                      >
                        <Typography variant="h5" fontWeight={800} color="primary.main">
                          ${b.totalCost}
                        </Typography>

                        <Stack direction="row" spacing={1} flexWrap="wrap">
                          {demoMode && b.status === "pending" && (
                            <Button
                              size="small"
                              variant="outlined"
                              onClick={() => handleDemoSimulateStatus(b._id, "accepted")}
                            >
                              Simulate Accept
                            </Button>
                          )}

                          {b.paymentStatus !== "paid" && b.status === "accepted" && (
                            <Button
                              size="small"
                              variant="contained"
                              startIcon={<Payment />}
                              onClick={() => setPayBooking(b)}
                            >
                              Pay with PayPal
                            </Button>
                          )}

                          {b.paymentStatus !== "paid" && b.status === "pending" && (
                            <Button
                              size="small"
                              variant="outlined"
                              disabled
                              startIcon={<Payment />}
                            >
                              Awaiting Acceptance
                            </Button>
                          )}

                          {demoMode && b.paymentStatus === "paid" && b.status !== "completed" && (
                            <Button
                              size="small"
                              variant="outlined"
                              color="success"
                              startIcon={<CheckCircle />}
                              onClick={() => handleDemoSimulateStatus(b._id, "completed")}
                            >
                              Mark Completed
                            </Button>
                          )}

                          {b.status === "completed" && !b.rating && (
                            <Button
                              size="small"
                              variant="contained"
                              color="secondary"
                              startIcon={<RateReview />}
                              onClick={() => setReviewBooking(b)}
                            >
                              Leave Review
                            </Button>
                          )}

                          {b.rating && (
                            <Chip
                              size="small"
                              color="secondary"
                              label={`Rated ${b.rating}/5 ★`}
                            />
                          )}
                        </Stack>
                      </Stack>
                    </AnimatedCard>
                  </StaggerItem>
                </Grid>
              ))}
            </Grid>
          </StaggerContainer>
        )}

        <PayPalModal
          open={Boolean(payBooking)}
          onClose={() => setPayBooking(null)}
          booking={payBooking}
          onPaid={handlePaySuccess}
        />

        <ReviewModal
          open={Boolean(reviewBooking)}
          onClose={() => setReviewBooking(null)}
          booking={reviewBooking}
          onSubmitted={handleReviewSuccess}
        />
      </Container>
    </PageTransition>
  );
};
