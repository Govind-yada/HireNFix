import React, { useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Grid2 as Grid,
  IconButton,
  InputAdornment,
  LinearProgress,
  Link as MuiLink,
  Paper,
  Stack,
  TextField,
  Typography,
  alpha,
  useTheme,
} from "@mui/material";
import {
  CheckCircle,
  Engineering,
  PersonSearch,
  RadioButtonUnchecked,
  Visibility,
  VisibilityOff,
} from "@mui/icons-material";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import { authApi, extractApiError } from "../../services/api";
import { useToast } from "../../context/ToastContext";
import { AuthLayout } from "./AuthLayout";

export const SignupPage = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("user");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const passwordChecks = useMemo(() => {
    const len = password.length >= 8;
    const upper = /[A-Z]/.test(password);
    const num = /\d/.test(password);
    const special = /[\W_]/.test(password);
    const score = [len, upper, num, special].filter(Boolean).length;
    return { len, upper, num, special, score, valid: score === 4 };
  }, [password]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!passwordChecks.valid) {
      setError("Please satisfy all password security rules below.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      await authApi.signup({
        username: username.trim(),
        email: email.trim(),
        password: password.trim(),
        role,
      });
      showToast("OTP sent to your email!", "success");
      navigate(`/verify-otp?email=${encodeURIComponent(email.trim())}`);
    } catch (err) {
      setError(extractApiError(err, "Signup failed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Choose whether you want to hire skilled pros or offer your trade services."
    >
      <form onSubmit={handleSubmit}>
        <Stack spacing={2.5}>
          {error && <Alert severity="error">{error}</Alert>}

          <Grid container spacing={2}>
            {[
              {
                id: "user",
                title: "Hire a Worker",
                desc: "Find & book local pros",
                icon: <PersonSearch color={role === "user" ? "primary" : "action"} />,
              },
              {
                id: "worker",
                title: "Offer My Skills",
                desc: "Get hired & paid daily",
                icon: <Engineering color={role === "worker" ? "primary" : "action"} />,
              },
            ].map((item) => {
              const selected = role === item.id;
              return (
                <Grid key={item.id} size={6}>
                  <motion.div whileTap={{ scale: 0.98 }}>
                    <Paper
                      elevation={0}
                      onClick={() => setRole(item.id)}
                      sx={{
                        p: 2,
                        cursor: "pointer",
                        position: "relative",
                        borderRadius: 3.5,
                        borderColor: selected ? "primary.main" : "divider",
                        borderWidth: selected ? 2 : 1,
                        bgcolor: selected
                          ? alpha(theme.palette.primary.main, 0.08)
                          : "transparent",
                        transition: "all 0.2s ease",
                      }}
                    >
                      <Stack spacing={0.8}>
                        {item.icon}
                        <Typography variant="subtitle2" fontWeight={800}>
                          {item.title}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {item.desc}
                        </Typography>
                      </Stack>
                    </Paper>
                  </motion.div>
                </Grid>
              );
            })}
          </Grid>

          <TextField
            fullWidth
            label="Full Name / Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />

          <TextField
            fullWidth
            type="email"
            label="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <TextField
            fullWidth
            type={showPass ? "text" : "password"}
            label="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton onClick={() => setShowPass((p) => !p)} edge="end">
                    {showPass ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          <Box>
            <LinearProgress
              variant="determinate"
              value={(passwordChecks.score / 4) * 100}
              color={
                passwordChecks.score <= 1
                  ? "error"
                  : passwordChecks.score < 4
                  ? "warning"
                  : "success"
              }
              sx={{ height: 6, borderRadius: 99, mb: 1.2 }}
            />
            <Grid container spacing={1}>
              {[
                { ok: passwordChecks.len, label: "8+ characters" },
                { ok: passwordChecks.upper, label: "1 uppercase letter" },
                { ok: passwordChecks.num, label: "1 number" },
                { ok: passwordChecks.special, label: "1 special character" },
              ].map((rule) => (
                <Grid key={rule.label} size={6}>
                  <Stack direction="row" spacing={0.7} alignItems="center">
                    {rule.ok ? (
                      <CheckCircle color="success" sx={{ fontSize: 15 }} />
                    ) : (
                      <RadioButtonUnchecked color="disabled" sx={{ fontSize: 15 }} />
                    )}
                    <Typography
                      variant="caption"
                      color={rule.ok ? "success.main" : "text.secondary"}
                      fontWeight={rule.ok ? 700 : 500}
                    >
                      {rule.label}
                    </Typography>
                  </Stack>
                </Grid>
              ))}
            </Grid>
          </Box>

          <Button
            type="submit"
            fullWidth
            variant="contained"
            size="large"
            disabled={loading}
            startIcon={loading ? <CircularProgress size={18} color="inherit" /> : undefined}
          >
            {loading ? "Sending Verification OTP..." : "Create Account & Verify Email"}
          </Button>

          <Typography variant="body2" textAlign="center" color="text.secondary">
            Already have an account?{" "}
            <MuiLink component={Link} to="/login" fontWeight={700}>
              Sign in
            </MuiLink>
          </Typography>
        </Stack>
      </form>
    </AuthLayout>
  );
};
