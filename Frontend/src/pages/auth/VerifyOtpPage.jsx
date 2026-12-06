import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Stack,
  TextField,
  Typography,
  alpha,
  useTheme,
} from "@mui/material";
import { MarkEmailRead, Refresh } from "@mui/icons-material";
import { motion } from "framer-motion";
import { useNavigate, useSearchParams } from "react-router-dom";
import { authApi, extractApiError } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { AuthLayout } from "./AuthLayout";

export const VerifyOtpPage = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { refreshProfile } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState(searchParams.get("email") || "");
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const [cooldown, setCooldown] = useState(30);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState(null);
  const inputsRef = useRef([]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = window.setInterval(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => window.clearInterval(t);
  }, [cooldown]);

  const handleDigitChange = (index, value) => {
    const clean = value.replace(/\D/g, "");
    if (!clean) {
      const next = [...digits];
      next[index] = "";
      setDigits(next);
      return;
    }

    if (clean.length > 1) {
      const pasted = clean.slice(0, 6).split("");
      const next = [...digits];
      pasted.forEach((char, i) => {
        if (index + i < 6) next[index + i] = char;
      });
      setDigits(next);
      const focusIdx = Math.min(index + pasted.length, 5);
      inputsRef.current[focusIdx]?.focus();
      return;
    }

    const next = [...digits];
    next[index] = clean;
    setDigits(next);
    if (index < 5) inputsRef.current[index + 1]?.focus();
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    const otp = digits.join("");
    if (!email.trim() || otp.length < 4) {
      setError("Enter your email and complete verification OTP.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await authApi.verifyOtp({ email: email.trim(), otp });
      await refreshProfile();
      showToast("Email verified & QR identity generated!", "success");
      if (res.role === "worker") {
        navigate("/profile");
      } else {
        navigate("/explore");
      }
    } catch (err) {
      setError(extractApiError(err, "OTP verification failed"));
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email.trim() || cooldown > 0) return;
    setResending(true);
    setError(null);
    try {
      await authApi.resendOtp({ email: email.trim() });
      setCooldown(30);
      showToast("New OTP sent to your email", "info");
    } catch (err) {
      setError(extractApiError(err, "Failed to resend OTP"));
    } finally {
      setResending(false);
    }
  };

  return (
    <AuthLayout
      title="Verify your email"
      subtitle="Enter the verification code sent to your inbox to activate your QR identity."
    >
      <form onSubmit={handleVerify}>
        <Stack spacing={3}>
          {error && <Alert severity="error">{error}</Alert>}

          <Box
            sx={{
              p: 2,
              borderRadius: 3,
              bgcolor: alpha(theme.palette.primary.main, 0.06),
              display: "flex",
              alignItems: "center",
              gap: 1.5,
            }}
          >
            <MarkEmailRead color="primary" />
            <Typography variant="body2" color="text.secondary">
              Verification codes expire in 15 minutes. Check spam if not found.
            </Typography>
          </Box>

          <TextField
            fullWidth
            type="email"
            label="Registered Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <Box>
            <Typography variant="caption" color="text.secondary" fontWeight={700} display="block" mb={1}>
              VERIFICATION CODE
            </Typography>
            <Stack direction="row" spacing={1.2} justifyContent="space-between">
              {digits.map((digit, idx) => (
                <motion.div
                  key={idx}
                  whileFocus={{ scale: 1.06 }}
                  animate={{ y: digit ? -2 : 0 }}
                  style={{ flex: 1 }}
                >
                  <TextField
                    inputRef={(el) => {
                      inputsRef.current[idx] = el;
                    }}
                    value={digit}
                    onChange={(e) => handleDigitChange(idx, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(idx, e)}
                    inputProps={{
                      maxLength: 6,
                      style: {
                        textAlign: "center",
                        fontSize: "1.4rem",
                        fontWeight: 800,
                        fontFamily: "JetBrains Mono, monospace",
                        padding: "12px 4px",
                      },
                    }}
                  />
                </motion.div>
              ))}
            </Stack>
          </Box>

          <Button
            type="submit"
            fullWidth
            variant="contained"
            size="large"
            disabled={loading}
            startIcon={loading ? <CircularProgress size={18} color="inherit" /> : undefined}
          >
            {loading ? "Verifying & Creating QR..." : "Verify & Activate Account"}
          </Button>

          <Button
            variant="text"
            disabled={cooldown > 0 || resending}
            onClick={handleResend}
            startIcon={<Refresh />}
          >
            {cooldown > 0 ? `Resend OTP in ${cooldown}s` : "Resend OTP Code"}
          </Button>
        </Stack>
      </form>
    </AuthLayout>
  );
};
