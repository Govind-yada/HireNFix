import React, { useState } from "react";
import {
  AppBar,
  Avatar,
  Badge,
  Box,
  Button,
  Chip,
  Container,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Stack,
  Toolbar,
  Tooltip,
  Typography,
  alpha,
  useTheme,
} from "@mui/material";
import {
  AutoAwesome,
  BuildCircle,
  CalendarMonth,
  DarkMode,
  Dashboard,
  Explore,
  LightMode,
  Logout,
  Menu as MenuIcon,
  Notifications,
  Person,
  SwapHoriz,
} from "@mui/icons-material";
import { motion } from "framer-motion";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useAppTheme } from "../../context/ThemeContext";
import { PulseDot } from "../common/MotionPrimitives";

export const Navbar = () => {
  const theme = useTheme();
  const { mode, toggleTheme } = useAppTheme();
  const {
    user,
    isAuthenticated,
    demoMode,
    notifications,
    unreadCount,
    logout,
    enableDemoMode,
    disableDemoMode,
    markNotificationRead,
    clearNotifications,
  } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [anchorEl, setAnchorEl] = useState(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { label: "Home", path: "/", icon: <BuildCircle fontSize="small" /> },
    ...(isAuthenticated && user?.role === "user"
      ? [
          { label: "Explore Pros", path: "/explore", icon: <Explore fontSize="small" /> },
          { label: "My Bookings", path: "/my-bookings", icon: <CalendarMonth fontSize="small" /> },
        ]
      : []),
    ...(isAuthenticated && user?.role === "worker"
      ? [{ label: "Worker Hub", path: "/worker/dashboard", icon: <Dashboard fontSize="small" /> }]
      : []),
    ...(isAuthenticated
      ? [{ label: "Profile & QR", path: "/profile", icon: <Person fontSize="small" /> }]
      : []),
  ];

  return (
    <>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          backdropFilter: "blur(18px)",
          backgroundColor: alpha(theme.palette.background.paper, 0.78),
          borderBottom: `1px solid ${theme.palette.divider}`,
          borderTop: "none",
          borderLeft: "none",
          borderRight: "none",
          color: theme.palette.text.primary,
        }}
      >
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ minHeight: 72, justifyContent: "space-between" }}>
            <Stack
              direction="row"
              alignItems="center"
              spacing={1.25}
              component={Link}
              to="/"
              sx={{ textDecoration: "none", color: "inherit" }}
            >
              <motion.div whileHover={{ rotate: 12, scale: 1.06 }} whileTap={{ scale: 0.95 }}>
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: 2.5,
                    background: "linear-gradient(135deg, #4F46E5 0%, #F59E0B 100%)",
                    display: "grid",
                    placeItems: "center",
                    color: "#fff",
                    boxShadow: "0 8px 20px rgba(79, 70, 229, 0.28)",
                  }}
                >
                  <BuildCircle />
                </Box>
              </motion.div>
              <Box>
                <Typography
                  variant="h6"
                  sx={{ fontWeight: 800, lineHeight: 1.1, letterSpacing: "-0.02em" }}
                >
                  Hire<Box component="span" sx={{ color: "primary.main" }}>N</Box>Fix
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                  Skilled Pros On-Demand
                </Typography>
              </Box>
            </Stack>

            <Stack
              direction="row"
              spacing={0.5}
              sx={{
                display: { xs: "none", md: "flex" },
                p: 0.6,
                borderRadius: 99,
                bgcolor: alpha(theme.palette.text.primary, 0.04),
                border: `1px solid ${theme.palette.divider}`,
              }}
            >
              {navLinks.map((item) => {
                const active = location.pathname === item.path;
                return (
                  <Box
                    key={item.path}
                    component={Link}
                    to={item.path}
                    sx={{
                      position: "relative",
                      px: 2,
                      py: 0.9,
                      borderRadius: 99,
                      textDecoration: "none",
                      color: active ? "#fff" : theme.palette.text.secondary,
                      fontWeight: 600,
                      fontSize: "0.875rem",
                      display: "flex",
                      alignItems: "center",
                      gap: 0.8,
                      zIndex: 1,
                      transition: "color 0.2s ease",
                      "&:hover": {
                        color: active ? "#fff" : theme.palette.text.primary,
                      },
                    }}
                  >
                    {active && (
                      <motion.div
                        layoutId="navbar-active-pill"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                        style={{
                          position: "absolute",
                          inset: 0,
                          borderRadius: 999,
                          background: "linear-gradient(135deg, #4F46E5 0%, #6366F1 100%)",
                          zIndex: -1,
                          boxShadow: "0 6px 16px rgba(79,70,229,0.28)",
                        }}
                      />
                    )}
                    {item.icon}
                    {item.label}
                  </Box>
                );
              })}
            </Stack>

            <Stack direction="row" alignItems="center" spacing={1}>
              {demoMode && (
                <Tooltip title="Click to switch Demo Role or exit Demo Mode">
                  <Chip
                    size="small"
                    icon={<AutoAwesome sx={{ fontSize: 16 }} />}
                    label={`Demo: ${user?.role === "worker" ? "Worker" : "Customer"}`}
                    color="secondary"
                    onClick={() =>
                      enableDemoMode(user?.role === "worker" ? "user" : "worker")
                    }
                    onDelete={disableDemoMode}
                    sx={{ display: { xs: "none", sm: "flex" }, fontWeight: 700 }}
                  />
                </Tooltip>
              )}

              <Tooltip title={mode === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}>
                <IconButton onClick={toggleTheme} color="inherit" size="small">
                  {mode === "dark" ? <LightMode fontSize="small" /> : <DarkMode fontSize="small" />}
                </IconButton>
              </Tooltip>

              {isAuthenticated ? (
                <>
                  <Tooltip title="Live Notifications">
                    <IconButton onClick={() => setNotifOpen(true)} color="inherit">
                      <Badge badgeContent={unreadCount} color="error">
                        <Notifications fontSize="small" />
                      </Badge>
                    </IconButton>
                  </Tooltip>

                  <Button
                    onClick={(e) => setAnchorEl(e.currentTarget)}
                    sx={{
                      p: 0.5,
                      pr: 1.5,
                      borderRadius: 99,
                      border: `1px solid ${theme.palette.divider}`,
                      color: "inherit",
                      gap: 1,
                    }}
                  >
                    <Avatar
                      src={user?.avatarUrl}
                      alt={user?.username}
                      sx={{ width: 32, height: 32, bgcolor: "primary.main", fontSize: 14 }}
                    >
                      {user?.username?.charAt(0).toUpperCase()}
                    </Avatar>
                    <Box sx={{ display: { xs: "none", sm: "block" }, textAlign: "left" }}>
                      <Typography variant="body2" sx={{ fontWeight: 700, lineHeight: 1.1 }}>
                        {user?.username}
                      </Typography>
                      <Stack direction="row" alignItems="center" spacing={0.5}>
                        <PulseDot size={6} />
                        <Typography variant="caption" color="text.secondary" sx={{ fontSize: 10 }}>
                          {user?.role?.toUpperCase()}
                        </Typography>
                      </Stack>
                    </Box>
                  </Button>

                  <Menu
                    anchorEl={anchorEl}
                    open={Boolean(anchorEl)}
                    onClose={() => setAnchorEl(null)}
                    anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                    transformOrigin={{ vertical: "top", horizontal: "right" }}
                    slotProps={{
                      paper: {
                        elevation: 8,
                        sx: { mt: 1.2, minWidth: 235, borderRadius: 3, p: 0.5 },
                      },
                    }}
                  >
                    <Box sx={{ px: 2, py: 1.2 }}>
                      <Typography variant="subtitle2" fontWeight={700}>
                        {user?.username}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {user?.email}
                      </Typography>
                    </Box>
                    <Divider sx={{ my: 0.5 }} />
                    {user?.role === "user" && (
                      <MenuItem
                        onClick={() => {
                          setAnchorEl(null);
                          navigate("/explore");
                        }}
                      >
                        <ListItemIcon>
                          <Explore fontSize="small" />
                        </ListItemIcon>
                        Explore Skilled Pros
                      </MenuItem>
                    )}
                    {user?.role === "user" && (
                      <MenuItem
                        onClick={() => {
                          setAnchorEl(null);
                          navigate("/my-bookings");
                        }}
                      >
                        <ListItemIcon>
                          <CalendarMonth fontSize="small" />
                        </ListItemIcon>
                        My Bookings
                      </MenuItem>
                    )}
                    {user?.role === "worker" && (
                      <MenuItem
                        onClick={() => {
                          setAnchorEl(null);
                          navigate("/worker/dashboard");
                        }}
                      >
                        <ListItemIcon>
                          <Dashboard fontSize="small" />
                        </ListItemIcon>
                        Worker Hub
                      </MenuItem>
                    )}
                    <MenuItem
                      onClick={() => {
                        setAnchorEl(null);
                        navigate("/profile");
                      }}
                    >
                      <ListItemIcon>
                        <Person fontSize="small" />
                      </ListItemIcon>
                      Profile, Media & QR
                    </MenuItem>
                    {demoMode && (
                      <MenuItem
                        onClick={() => {
                          setAnchorEl(null);
                          enableDemoMode(user?.role === "worker" ? "user" : "worker");
                        }}
                      >
                        <ListItemIcon>
                          <SwapHoriz fontSize="small" />
                        </ListItemIcon>
                        Switch to {user?.role === "worker" ? "Customer" : "Worker"} Demo
                      </MenuItem>
                    )}
                    <MenuItem
                      onClick={() => {
                        setAnchorEl(null);
                        logout();
                        navigate("/");
                      }}
                      sx={{ color: "error.main" }}
                    >
                      <ListItemIcon sx={{ color: "error.main" }}>
                        <Logout fontSize="small" />
                      </ListItemIcon>
                      {demoMode ? "Exit Demo Mode" : "Sign Out"}
                    </MenuItem>
                  </Menu>
                </>
              ) : (
                <Stack direction="row" spacing={1} sx={{ display: { xs: "none", sm: "flex" } }}>
                  <Button component={Link} to="/login" variant="text" color="inherit">
                    Log In
                  </Button>
                  <Button component={Link} to="/signup" variant="contained">
                    Get Started
                  </Button>
                </Stack>
              )}

              <IconButton
                sx={{ display: { xs: "inline-flex", md: "none" } }}
                onClick={() => setMobileOpen(true)}
              >
                <MenuIcon />
              </IconButton>
            </Stack>
          </Toolbar>
        </Container>
      </AppBar>

      <Drawer anchor="left" open={mobileOpen} onClose={() => setMobileOpen(false)}>
        <Box sx={{ width: 270, p: 2.5 }}>
          <Typography variant="h6" fontWeight={800} sx={{ mb: 2 }}>
            HireNFix
          </Typography>
          <List>
            {navLinks.map((item) => (
              <ListItemButton
                key={item.path}
                selected={location.pathname === item.path}
                onClick={() => {
                  navigate(item.path);
                  setMobileOpen(false);
                }}
                sx={{ borderRadius: 2.5, mb: 0.5 }}
              >
                <ListItemIcon>{item.icon}</ListItemIcon>
                <ListItemText primary={item.label} />
              </ListItemButton>
            ))}
          </List>
          {!isAuthenticated && (
            <Stack spacing={1.2} sx={{ mt: 3 }}>
              <Button
                fullWidth
                variant="outlined"
                onClick={() => {
                  navigate("/login");
                  setMobileOpen(false);
                }}
              >
                Log In
              </Button>
              <Button
                fullWidth
                variant="contained"
                onClick={() => {
                  navigate("/signup");
                  setMobileOpen(false);
                }}
              >
                Sign Up
              </Button>
            </Stack>
          )}
        </Box>
      </Drawer>

      <Drawer anchor="right" open={notifOpen} onClose={() => setNotifOpen(false)}>
        <Box sx={{ width: { xs: 320, sm: 380 }, p: 3 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
            <Stack direction="row" alignItems="center" spacing={1}>
              <Typography variant="h6" fontWeight={800}>
                Notifications
              </Typography>
              <Chip size="small" label={unreadCount} color="primary" />
            </Stack>
            {notifications.length > 0 && (
              <Button size="small" onClick={clearNotifications}>
                Clear all
              </Button>
            )}
          </Stack>
          <Divider sx={{ mb: 2 }} />
          {notifications.length === 0 ? (
            <Box sx={{ textAlign: "center", py: 6 }}>
              <Notifications sx={{ fontSize: 44, color: "text.disabled", mb: 1 }} />
              <Typography variant="body2" color="text.secondary">
                No live notifications yet. Booking requests and status updates appear here in real time.
              </Typography>
            </Box>
          ) : (
            <Stack spacing={1.5}>
              {notifications.map((n) => (
                <Box
                  key={n.id}
                  onClick={() => markNotificationRead(n.id)}
                  sx={{
                    p: 2,
                    borderRadius: 3,
                    cursor: "pointer",
                    border: `1px solid ${theme.palette.divider}`,
                    bgcolor: n.read
                      ? "transparent"
                      : alpha(theme.palette.primary.main, 0.08),
                    transition: "all 0.2s ease",
                  }}
                >
                  <Stack direction="row" justifyContent="space-between" alignItems="center" mb={0.5}>
                    <Chip size="small" label={n.type.replace("_", " ")} color="primary" variant="outlined" />
                    {!n.read && <PulseDot size={8} />}
                  </Stack>
                  <Typography variant="body2" fontWeight={600}>
                    {n.message}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {new Date(n.createdAt).toLocaleString()}
                  </Typography>
                </Box>
              ))}
            </Stack>
          )}
        </Box>
      </Drawer>
    </>
  );
};
