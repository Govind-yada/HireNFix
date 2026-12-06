import React, { useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  IconButton,
  InputAdornment,
  Link as MuiLink,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { AutoAwesome, Visibility, VisibilityOff } from "@mui/icons-material";
import { Link, useNavigate } from "react-router-dom";
import { authApi, extractApiError } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { AuthLayout } from "./AuthLayout";

export const LoginPage = () => {
  const navigate = useNavigate();
  const { refreshProfile, enableDemoMode } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await authApi.login({ email: email.trim(), password: password.trim() });
      const profile = await refreshProfile();
      showToast("Welcome back to HireNFix!", "success");
      if (profile?.role === "worker") {
        navigate("/worker/dashboard");
      } else {
        navigate("/explore");
      }
    } catch (err) {
      setError(extractApiError(err, "Login failed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in with your verified email and password to manage bookings or hire pros."
    >
      <form onSubmit={handleSubmit}>
        <Stack spacing={2.5}>
          {error && <Alert severity="error">{error}</Alert>}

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

          <Box textAlign="right">
            <MuiLink component={Link} to="/forgot-password" variant="body2" fontWeight={600}>
              Forgot password?
            </MuiLink>
          </Box>

          <Button
            type="submit"
            fullWidth
            variant="contained"
            size="large"
            disabled={loading}
            startIcon={loading ? <CircularProgress size={18} color="inherit" /> : undefined}
          >
            {loading ? "Signing In..." : "Sign In"}
          </Button>

          <Divider>or preview UI instantly</Divider>

          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
            <Button
              fullWidth
              variant="outlined"
              startIcon={<AutoAwesome />}
              onClick={() => {
                enableDemoMode("user");
                navigate("/explore");
              }}
            >
              Demo Customer
            </Button>
            <Button
              fullWidth
              variant="outlined"
              color="secondary"
              startIcon={<AutoAwesome />}
              onClick={() => {
                enableDemoMode("worker");
                navigate("/worker/dashboard");
              }}
            >
              Demo Worker
            </Button>
          </Stack>

          <Typography variant="body2" textAlign="center" color="text.secondary">
            New to HireNFix?{" "}
            <MuiLink component={Link} to="/signup" fontWeight={700}>
              Create an account
            </MuiLink>
          </Typography>
        </Stack>
      </form>
    </AuthLayout>
  );
};
