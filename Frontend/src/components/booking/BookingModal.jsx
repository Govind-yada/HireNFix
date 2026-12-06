import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  Grid2 as Grid,
  IconButton,
  Stack,
  TextField,
  Typography,
  alpha,
  useTheme,
} from "@mui/material";
import {
  CalendarMonth,
  CheckCircle,
  Close,
  MyLocation,
  Payments,
} from "@mui/icons-material";
import { AnimatePresence, motion } from "framer-motion";
import { bookingApi, extractApiError } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";

export const BookingModal = ({ open, onClose, worker, onBooked }) => {
  const theme = useTheme();
  const { demoMode, user } = useAuth();
  const { showToast } = useToast();

  const today = new Date().toISOString().split("T")[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];

  const [selectedSkill, setSelectedSkill] = useState("");
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(tomorrow);
  const [workAddress, setWorkAddress] = useState(user?.address || "");
  const [lat, setLat] = useState("37.7749");
  const [lng, setLng] = useState("-122.4194");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [createdBooking, setCreatedBooking] = useState(null);

  useEffect(() => {
    if (open && worker) {
      setSelectedSkill(worker.skills?.[0] || "");
      setCreatedBooking(null);
      setError(null);
      setWorkAddress((prev) => prev || user?.address || "");
    }
  }, [open, worker, user?.address]);

  const { days, totalCost, dateError } = useMemo(() => {
    const s = new Date(startDate);
    const e = new Date(endDate);
    if (!startDate || !endDate || isNaN(s.getTime()) || isNaN(e.getTime())) {
      return { days: 0, totalCost: 0, dateError: "Select valid dates" };
    }
    if (s >= e) {
      return {
        days: 0,
        totalCost: 0,
        dateError: "End date must be after start date",
      };
    }
    const d = Math.ceil((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    return {
      days: d,
      totalCost: d * (worker?.dailyRate || 0),
      dateError: null,
    };
  }, [startDate, endDate, worker?.dailyRate]);

  const detectLocation = () => {
    if (!navigator.geolocation) {
      showToast("Geolocation is not supported by your browser", "warning");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude.toFixed(6));
        setLng(pos.coords.longitude.toFixed(6));
        showToast("GPS coordinates updated", "success");
      },
      () => {
        showToast("Could not access GPS; using preset coordinates", "info");
      }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!worker) return;
    if (dateError) {
      setError(dateError);
      return;
    }
    if (!selectedSkill) {
      setError("Please select one of the worker's offered skills.");
      return;
    }
    if (!workAddress.trim()) {
      setError("Work address is required.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      let booking;
      if (demoMode) {
        booking = {
          _id: `demo-booking-${Date.now()}`,
          user: user?._id || "demo-user",
          worker: worker._id,
          workerName: worker.username,
          workerAvatar: worker.avatarUrl,
          workerDailyRate: worker.dailyRate,
          status: "accepted",
          startDate: new Date(startDate).toISOString(),
          endDate: new Date(endDate).toISOString(),
          totalCost,
          workAddress: workAddress.trim(),
          location: { lat: parseFloat(lat) || 0, lng: parseFloat(lng) || 0 },
          workDetails: selectedSkill,
          paymentStatus: "pending",
          createdAt: new Date().toISOString(),
        };
      } else {
        const res = await bookingApi.requestBooking({
          workerId: worker._id,
          startDate,
          endDate,
          workAddress: workAddress.trim(),
          location: { lat: parseFloat(lat) || 0, lng: parseFloat(lng) || 0 },
          workDetails: selectedSkill,
        });
        booking = {
          ...res.booking,
          workerName: worker.username,
          workerAvatar: worker.avatarUrl,
          workerDailyRate: worker.dailyRate,
        };
      }

      const existing = JSON.parse(
        localStorage.getItem("hirenfix_user_bookings") || "[]"
      );
      localStorage.setItem(
        "hirenfix_user_bookings",
        JSON.stringify([booking, ...existing])
      );

      setCreatedBooking(booking);
      showToast("Booking request sent!", "success");
      onBooked?.(booking);
    } catch (err) {
      setError(extractApiError(err, "Failed to submit booking request"));
    } finally {
      setSubmitting(false);
    }
  };

  if (!worker) return null;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{ sx: { borderRadius: 4, overflow: "hidden" } }}
    >
      <DialogTitle sx={{ pb: 1.5 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Avatar src={worker.avatarUrl} sx={{ width: 46, height: 46 }}>
              {worker.username.charAt(0)}
            </Avatar>
            <Box>
              <Typography variant="h6" fontWeight={800}>
                Book {worker.username}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                ${worker.dailyRate}/day • Select service & schedule
              </Typography>
            </Box>
          </Stack>
          <IconButton onClick={onClose} size="small">
            <Close />
          </IconButton>
        </Stack>
      </DialogTitle>

      <Divider />

      <DialogContent sx={{ pt: 2.5 }}>
        <AnimatePresence mode="wait">
          {createdBooking ? (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", stiffness: 280, damping: 22 }}
            >
              <Stack alignItems="center" textAlign="center" spacing={2} py={3}>
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 360, damping: 18, delay: 0.1 }}
                >
                  <CheckCircle sx={{ fontSize: 68, color: "success.main" }} />
                </motion.div>
                <Typography variant="h5" fontWeight={800}>
                  Booking Request Sent!
                </Typography>
                <Typography variant="body2" color="text.secondary" maxWidth={380}>
                  Your request for <strong>{createdBooking.workDetails}</strong> ({days} days, $
                  {createdBooking.totalCost}) has been dispatched to {worker.username}.
                </Typography>
                <Chip
                  label={`Booking ID: ${createdBooking._id}`}
                  sx={{ fontFamily: "JetBrains Mono, monospace" }}
                />
                <Stack direction="row" spacing={1.5} pt={1}>
                  <Button variant="outlined" onClick={onClose}>
                    Close
                  </Button>
                </Stack>
              </Stack>
            </motion.div>
          ) : (
            <motion.form key="form" onSubmit={handleSubmit}>
              <Stack spacing={2.5}>
                {error && <Alert severity="error">{error}</Alert>}

                <Box>
                  <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                    1. Select Service (Required Skill)
                  </Typography>
                  <Stack direction="row" flexWrap="wrap" gap={1}>
                    {worker.skills.map((skill) => {
                      const active = selectedSkill === skill;
                      return (
                        <Chip
                          key={skill}
                          label={skill}
                          onClick={() => setSelectedSkill(skill)}
                          color={active ? "primary" : "default"}
                          variant={active ? "filled" : "outlined"}
                          sx={{
                            transition: "all 0.2s ease",
                            transform: active ? "scale(1.04)" : "scale(1)",
                          }}
                        />
                      );
                    })}
                  </Stack>
                </Box>

                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      type="date"
                      label="Start Date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      InputLabelProps={{ shrink: true }}
                      required
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      type="date"
                      label="End Date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      InputLabelProps={{ shrink: true }}
                      required
                    />
                  </Grid>
                </Grid>

                <TextField
                  fullWidth
                  label="Work Address"
                  placeholder="123 Main St, Apt 4, San Francisco"
                  value={workAddress}
                  onChange={(e) => setWorkAddress(e.target.value)}
                  required
                />

                <Box>
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                    mb={1}
                  >
                    <Typography variant="caption" color="text.secondary" fontWeight={600}>
                      Job Site Coordinates
                    </Typography>
                    <Button
                      size="small"
                      startIcon={<MyLocation fontSize="small" />}
                      onClick={detectLocation}
                    >
                      Use My GPS
                    </Button>
                  </Stack>
                  <Grid container spacing={1.5}>
                    <Grid size={6}>
                      <TextField
                        fullWidth
                        size="small"
                        label="Latitude"
                        value={lat}
                        onChange={(e) => setLat(e.target.value)}
                      />
                    </Grid>
                    <Grid size={6}>
                      <TextField
                        fullWidth
                        size="small"
                        label="Longitude"
                        value={lng}
                        onChange={(e) => setLng(e.target.value)}
                      />
                    </Grid>
                  </Grid>
                </Box>

                <Box
                  sx={{
                    p: 2,
                    borderRadius: 3,
                    bgcolor: alpha(theme.palette.primary.main, 0.06),
                    border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
                  }}
                >
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Stack direction="row" spacing={1} alignItems="center">
                      <CalendarMonth color="primary" fontSize="small" />
                      <Typography variant="body2" fontWeight={600}>
                        {days > 0 ? `${days} days × $${worker.dailyRate}/day` : dateError}
                      </Typography>
                    </Stack>
                    <Stack direction="row" spacing={0.8} alignItems="center">
                      <Payments color="primary" fontSize="small" />
                      <Typography variant="h6" fontWeight={800} color="primary.main">
                        ${totalCost}
                      </Typography>
                    </Stack>
                  </Stack>
                </Box>

                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  disabled={submitting || Boolean(dateError)}
                  startIcon={submitting ? <CircularProgress size={18} color="inherit" /> : undefined}
                >
                  {submitting ? "Sending Request..." : `Confirm & Request Booking ($${totalCost})`}
                </Button>
              </Stack>
            </motion.form>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
};
