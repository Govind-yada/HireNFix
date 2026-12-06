import React, { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Stack,
  Step,
  StepLabel,
  Stepper,
  Typography,
  alpha,
  useTheme,
} from "@mui/material";
import { CheckCircle, Close, OpenInNew, Payment } from "@mui/icons-material";
import { motion } from "framer-motion";
import { extractApiError, paymentApi } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";

export const PayPalModal = ({ open, onClose, booking, onPaid }) => {
  const theme = useTheme();
  const { demoMode } = useAuth();
  const { showToast } = useToast();

  const [step, setStep] = useState(0);
  const [orderId, setOrderId] = useState(booking?.paymentId || "");
  const [approveLink, setApproveLink] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  if (!booking) return null;

  const handleCreateOrder = async () => {
    setLoading(true);
    setError(null);
    try {
      if (demoMode) {
        const fakeOrder = `PAYPAL-ORD-${Math.floor(100000 + Math.random() * 900000)}`;
        setOrderId(fakeOrder);
        setApproveLink("https://www.sandbox.paypal.com/checkoutnow?token=" + fakeOrder);
        setStep(1);
        showToast("Demo PayPal order created", "success");
      } else {
        const res = await paymentApi.createOrder(booking._id);
        setOrderId(res.orderId);
        setApproveLink(res.approveLink);
        setStep(1);
        showToast("PayPal order created — approve in PayPal then capture!", "info");
      }
    } catch (err) {
      setError(extractApiError(err, "Failed to create PayPal order"));
    } finally {
      setLoading(false);
    }
  };

  const handleCapture = async () => {
    if (!orderId) return;
    setLoading(true);
    setError(null);
    try {
      if (!demoMode) {
        await paymentApi.capturePayment(orderId);
      }
      setStep(2);
      showToast("Payment captured successfully!", "success");
      onPaid(booking._id, orderId);
    } catch (err) {
      setError(extractApiError(err, "Payment capture failed. Ensure you approved on PayPal first."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Stack direction="row" spacing={1} alignItems="center">
            <Payment color="primary" />
            <Typography variant="h6" fontWeight={800}>
              PayPal Secure Checkout
            </Typography>
          </Stack>
          <IconButton onClick={onClose} size="small">
            <Close />
          </IconButton>
        </Stack>
      </DialogTitle>

      <Divider />

      <DialogContent sx={{ py: 3 }}>
        <Stepper activeStep={step} sx={{ mb: 3 }}>
          <Step>
            <StepLabel>Create Order</StepLabel>
          </Step>
          <Step>
            <StepLabel>Approve on PayPal</StepLabel>
          </Step>
          <Step>
            <StepLabel>Captured</StepLabel>
          </Step>
        </Stepper>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Box
          sx={{
            p: 2.5,
            borderRadius: 3,
            bgcolor: alpha(theme.palette.primary.main, 0.05),
            border: `1px solid ${theme.palette.divider}`,
            mb: 3,
          }}
        >
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Box>
              <Typography variant="body2" color="text.secondary">
                Service: <strong>{booking.workDetails}</strong>
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Booking ID: {booking._id}
              </Typography>
            </Box>
            <Typography variant="h5" fontWeight={800} color="primary.main">
              ${booking.totalCost} USD
            </Typography>
          </Stack>
        </Box>

        {step === 0 && (
          <Button
            fullWidth
            variant="contained"
            size="large"
            onClick={handleCreateOrder}
            disabled={loading}
            startIcon={loading ? <CircularProgress size={18} color="inherit" /> : <Payment />}
          >
            {loading ? "Initializing PayPal..." : `Create PayPal Order ($${booking.totalCost})`}
          </Button>
        )}

        {step === 1 && (
          <Stack spacing={2}>
            <Alert severity="info">
              Order created: <strong>{orderId}</strong>.{" "}
              {demoMode
                ? "In Demo Mode, click Capture Payment below to simulate completion."
                : "Open PayPal to approve the payment, then return here and click Capture Payment."}
            </Alert>
            {approveLink && !demoMode && (
              <Button
                fullWidth
                variant="outlined"
                size="large"
                href={approveLink}
                target="_blank"
                rel="noopener noreferrer"
                endIcon={<OpenInNew />}
              >
                Open PayPal Approval Page
              </Button>
            )}
            <Button
              fullWidth
              variant="contained"
              color="success"
              size="large"
              onClick={handleCapture}
              disabled={loading}
              startIcon={loading ? <CircularProgress size={18} color="inherit" /> : <CheckCircle />}
            >
              {loading ? "Capturing Payment..." : "Capture Payment Now"}
            </Button>
          </Stack>
        )}

        {step === 2 && (
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
          >
            <Stack alignItems="center" spacing={1.5} py={2} textAlign="center">
              <CheckCircle sx={{ fontSize: 60, color: "success.main" }} />
              <Typography variant="h6" fontWeight={800}>
                Payment Complete!
              </Typography>
              <Chip label={`Order: ${orderId}`} color="success" variant="outlined" />
              <Button variant="contained" onClick={onClose} sx={{ mt: 1 }}>
                Done
              </Button>
            </Stack>
          </motion.div>
        )}
      </DialogContent>
    </Dialog>
  );
};
