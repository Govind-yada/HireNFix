import React, { useState } from "react";
import {
  Alert,
  Button,
  CircularProgress,
  Link as MuiLink,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { Link } from "react-router-dom";
import { authApi, extractApiError } from "../../services/api";
import { useToast } from "../../context/ToastContext";
import { AuthLayout } from "./AuthLayout";

export const ForgotPasswordPage = () => {
  const { showToast } = useToast();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await authApi.forgetPassword({ email: email.trim() });
      setSent(true);
      showToast("Reset link dispatched to your email", "success");
    } catch (err) {
      setError(extractApiError(err, "Failed to send reset email"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter your verified email address and we'll send you a 15-minute reset link."
    >
      <form onSubmit={handleSubmit}>
        <Stack spacing={2.5}>
          {error && <Alert severity="error">{error}</Alert>}
          {sent && (
            <Alert severity="success">
              Password reset link sent! Check your inbox to complete the reset.
            </Alert>
          )}

          <TextField
            fullWidth
            type="email"
            label="Verified Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <Button
            type="submit"
            fullWidth
            variant="contained"
            size="large"
            disabled={loading}
            startIcon={loading ? <CircularProgress size={18} color="inherit" /> : undefined}
          >
            {loading ? "Sending Link..." : "Send Reset Link"}
          </Button>

          <Typography variant="body2" textAlign="center" color="text.secondary">
            Remembered your password?{" "}
            <MuiLink component={Link} to="/login" fontWeight={700}>
              Back to Login
            </MuiLink>
          </Typography>
        </Stack>
      </form>
    </AuthLayout>
  );
};
