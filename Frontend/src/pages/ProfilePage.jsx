import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Dialog,
  Divider,
  Grid2 as Grid,
  IconButton,
  Paper,
  Stack,
  TextField,
  Typography,
  alpha,
  useTheme,
} from "@mui/material";
import {
  Add,
  CameraAlt,
  Close,
  CloudUpload,
  Download,
  MyLocation,
  QrCode2,
  Save,
  Verified,
  ZoomIn,
} from "@mui/icons-material";
import { motion } from "framer-motion";
import { extractApiError, mediaApi, profileApi } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { AnimatedCard, PageTransition } from "../components/common/MotionPrimitives";

const SUGGESTED_SKILLS = [
  "Plumbing",
  "Electrical",
  "Carpentry",
  "Painting",
  "AC Repair",
  "Smart Home",
  "Pipe Fitting",
  "Welding",
];

export const ProfilePage = () => {
  const theme = useTheme();
  const { user, setUser, refreshProfile, demoMode } = useAuth();
  const { showToast } = useToast();

  const avatarInputRef = useRef(null);
  const portfolioInputRef = useRef(null);

  const [username, setUsername] = useState(user?.username || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [address, setAddress] = useState(user?.address || "");
  const [dailyRate, setDailyRate] = useState(String(user?.dailyRate || ""));
  const [bio, setBio] = useState(user?.bio || "");
  const [experience, setExperience] = useState(user?.experience || "");
  const [skills, setSkills] = useState(user?.skills || []);
  const [newSkill, setNewSkill] = useState("");
  const [lng, setLng] = useState(
    user?.location?.coordinates?.[0] !== undefined
      ? String(user.location.coordinates[0])
      : "-122.4194"
  );
  const [lat, setLat] = useState(
    user?.location?.coordinates?.[1] !== undefined
      ? String(user.location.coordinates[1])
      : "37.7749"
  );

  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingPortfolio, setUploadingPortfolio] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [lightboxImg, setLightboxImg] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user) return;
    setUsername(user.username || "");
    setPhone(user.phone || "");
    setAddress(user.address || "");
    setDailyRate(user.dailyRate ? String(user.dailyRate) : "");
    setBio(user.bio || "");
    setExperience(user.experience || "");
    setSkills(user.skills || []);
    if (user.location?.coordinates) {
      setLng(String(user.location.coordinates[0]));
      setLat(String(user.location.coordinates[1]));
    }
  }, [user]);

  const handleAddSkill = (skillToAdd) => {
    const clean = skillToAdd.trim();
    if (!clean) return;
    if (skills.some((s) => s.toLowerCase() === clean.toLowerCase())) return;
    setSkills((prev) => [...prev, clean]);
    setNewSkill("");
  };

  const handleRemoveSkill = (skill) => {
    setSkills((prev) => prev.filter((s) => s !== skill));
  };

  const detectGps = () => {
    if (!navigator.geolocation) {
      showToast("Geolocation unavailable", "warning");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude.toFixed(6));
        setLng(pos.coords.longitude.toFixed(6));
        showToast("GPS coordinates detected", "success");
      },
      () => showToast("Could not read GPS position", "info")
    );
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload = {
        username: username.trim(),
        phone: phone.trim(),
        address: address.trim(),
      };

      if (user?.role === "worker") {
        payload.skills = skills;
        payload.dailyRate = Number(dailyRate) || 0;
        if (bio.trim()) payload.bio = bio.trim();
        if (experience.trim()) payload.experience = experience.trim();
        payload.location = {
          coordinates: [parseFloat(lng) || 0, parseFloat(lat) || 0],
        };
      }

      if (demoMode && user) {
        setUser({
          ...user,
          ...payload,
          location:
            user.role === "worker"
              ? { type: "Point", coordinates: [parseFloat(lng) || 0, parseFloat(lat) || 0] }
              : user.location,
        });
        showToast("Demo profile updated!", "success");
      } else {
        await profileApi.updateProfile(payload);
        await refreshProfile();
        showToast("Profile updated successfully!", "success");
      }
    } catch (err) {
      setError(extractApiError(err, "Failed to update profile"));
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    try {
      if (demoMode && user) {
        const localUrl = URL.createObjectURL(file);
        setUser({ ...user, avatarUrl: localUrl });
        showToast("Avatar preview updated (Demo Mode)", "success");
      } else {
        const res = await mediaApi.uploadAvatar(file);
        if (user) setUser({ ...user, avatarUrl: res.avatarUrl });
        showToast("Avatar uploaded to Cloudinary!", "success");
      }
    } catch (err) {
      showToast(extractApiError(err, "Failed to upload avatar"), "error");
    } finally {
      setUploadingAvatar(false);
    }
  };

  const processPortfolioFiles = async (files) => {
    if (files.length === 0) return;
    if (files.length > 10) {
      showToast("Maximum 10 images per upload batch", "warning");
      return;
    }

    setUploadingPortfolio(true);
    try {
      if (demoMode && user) {
        const urls = files.map((f) => URL.createObjectURL(f));
        setUser({ ...user, portfolio: [...(user.portfolio || []), ...urls] });
        showToast(`Added ${files.length} portfolio photos (Demo Mode)`, "success");
      } else {
        await mediaApi.uploadPortfolio(files);
        await refreshProfile();
        showToast(`Uploaded ${files.length} portfolio photos!`, "success");
      }
    } catch (err) {
      showToast(extractApiError(err, "Portfolio upload failed"), "error");
    } finally {
      setUploadingPortfolio(false);
    }
  };

  const handlePortfolioUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    await processPortfolioFiles(files);
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    setDragOver(false);
    const files = Array.from(e.dataTransfer.files || []).filter((f) =>
      f.type.startsWith("image/")
    );
    await processPortfolioFiles(files);
  };

  if (!user) {
    return (
      <Container maxWidth="md" sx={{ py: 8 }}>
        <Alert severity="info">Please log in to view and edit your profile.</Alert>
      </Container>
    );
  }

  return (
    <PageTransition>
      <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
        <Typography variant="overline" color="primary.main" fontWeight={800}>
          ACCOUNT & MEDIA STUDIO
        </Typography>
        <Typography variant="h3" fontWeight={800} mb={4}>
          Profile, Portfolio & QR Identity
        </Typography>

        <Grid container spacing={4}>
          <Grid size={{ xs: 12, md: 4 }}>
            <Stack spacing={3}>
              <AnimatedCard sx={{ p: 3.5, textAlign: "center" }} hoverLift={-4}>
                <Box sx={{ position: "relative", display: "inline-block", mb: 2 }}>
                  <Avatar
                    src={user.avatarUrl}
                    sx={{ width: 108, height: 108, bgcolor: "primary.main", fontSize: 38 }}
                  >
                    {user.username.charAt(0).toUpperCase()}
                  </Avatar>
                  <IconButton
                    onClick={() => avatarInputRef.current?.click()}
                    disabled={uploadingAvatar}
                    sx={{
                      position: "absolute",
                      bottom: 0,
                      right: 0,
                      bgcolor: "primary.main",
                      color: "#fff",
                      "&:hover": { bgcolor: "primary.dark" },
                    }}
                    size="small"
                  >
                    {uploadingAvatar ? (
                      <CircularProgress size={16} color="inherit" />
                    ) : (
                      <CameraAlt fontSize="small" />
                    )}
                  </IconButton>
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={handleAvatarChange}
                  />
                </Box>

                <Stack direction="row" justifyContent="center" alignItems="center" spacing={0.6}>
                  <Typography variant="h5" fontWeight={800}>
                    {user.username}
                  </Typography>
                  <Verified color="primary" fontSize="small" />
                </Stack>
                <Typography variant="body2" color="text.secondary" mb={1.5}>
                  {user.email}
                </Typography>
                <Chip
                  label={user.role === "worker" ? "SKILLED WORKER" : "CUSTOMER"}
                  color={user.role === "worker" ? "secondary" : "primary"}
                />
              </AnimatedCard>

              <motion.div
                whileHover={{ rotateY: 6, rotateX: -4, scale: 1.02 }}
                transition={{ type: "spring", stiffness: 260, damping: 20 }}
              >
                <Paper
                  elevation={0}
                  sx={{
                    p: 3,
                    borderRadius: 4,
                    textAlign: "center",
                    background: "linear-gradient(145deg, #1E1B4B 0%, #4338CA 100%)",
                    color: "#fff",
                  }}
                >
                  <Stack direction="row" justifyContent="center" alignItems="center" spacing={1} mb={2}>
                    <QrCode2 />
                    <Typography variant="subtitle1" fontWeight={800}>
                      Digital QR Identity
                    </Typography>
                  </Stack>

                  {user.qrUrl ? (
                    <Box
                      sx={{
                        p: 1.5,
                        borderRadius: 3,
                        bgcolor: "#fff",
                        display: "inline-block",
                        mb: 2,
                      }}
                    >
                      <img
                        src={user.qrUrl}
                        alt="Identity QR Code"
                        style={{ width: 164, height: 164, display: "block" }}
                      />
                    </Box>
                  ) : (
                    <Typography variant="body2" sx={{ opacity: 0.8, py: 4 }}>
                      QR code generated upon OTP verification.
                    </Typography>
                  )}

                  <Typography variant="caption" display="block" sx={{ opacity: 0.85, mb: 1.5 }}>
                    Scan on-site to verify {user.username}&apos;s HireNFix identity
                  </Typography>

                  {user.qrUrl && (
                    <Button
                      size="small"
                      variant="outlined"
                      href={user.qrUrl}
                      download={`${user.username}-hirenfix-qr.png`}
                      target="_blank"
                      startIcon={<Download />}
                      sx={{ color: "#fff", borderColor: "rgba(255,255,255,0.4)" }}
                    >
                      Download QR
                    </Button>
                  )}
                </Paper>
              </motion.div>
            </Stack>
          </Grid>

          <Grid size={{ xs: 12, md: 8 }}>
            <Stack spacing={4}>
              <Paper elevation={0} sx={{ p: { xs: 3, md: 4 }, borderRadius: 4 }}>
                <Typography variant="h5" fontWeight={800} mb={2.5}>
                  Profile Details
                </Typography>

                <form onSubmit={handleSaveProfile}>
                  <Stack spacing={2.5}>
                    {error && <Alert severity="error">{error}</Alert>}

                    <Grid container spacing={2}>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField
                          fullWidth
                          label="Display Name / Username"
                          value={username}
                          onChange={(e) => setUsername(e.target.value)}
                          required
                        />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField
                          fullWidth
                          label="Phone Number"
                          placeholder="+1 (415) 555-0199"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                        />
                      </Grid>
                    </Grid>

                    <TextField
                      fullWidth
                      label="Street / Neighborhood Address"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                    />

                    {user.role === "worker" && (
                      <>
                        <Divider />
                        <Typography variant="h6" fontWeight={800}>
                          Worker Service Configuration
                        </Typography>

                        <Grid container spacing={2}>
                          <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField
                              fullWidth
                              type="number"
                              label="Daily Rate (USD / day)"
                              value={dailyRate}
                              onChange={(e) => setDailyRate(e.target.value)}
                              helperText="Must be > $0 so customers can book you."
                            />
                          </Grid>
                          <Grid size={{ xs: 12, sm: 6 }}>
                            <TextField
                              fullWidth
                              label="Experience"
                              placeholder="e.g. 6 years"
                              value={experience}
                              onChange={(e) => setExperience(e.target.value)}
                            />
                          </Grid>
                        </Grid>

                        <TextField
                          fullWidth
                          multiline
                          rows={2}
                          label="Short Bio"
                          placeholder="Describe your certifications, tools, and specialty..."
                          value={bio}
                          onChange={(e) => setBio(e.target.value)}
                        />

                        <Box>
                          <Typography variant="subtitle2" fontWeight={700} mb={1}>
                            Skills & Trades
                          </Typography>
                          <Stack direction="row" spacing={1} mb={1.5}>
                            <TextField
                              size="small"
                              fullWidth
                              label="Add a skill"
                              placeholder="e.g. Plumbing, Electrical..."
                              value={newSkill}
                              onChange={(e) => setNewSkill(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  handleAddSkill(newSkill);
                                }
                              }}
                            />
                            <Button
                              variant="outlined"
                              startIcon={<Add />}
                              onClick={() => handleAddSkill(newSkill)}
                            >
                              Add
                            </Button>
                          </Stack>

                          <Stack direction="row" flexWrap="wrap" gap={0.8} mb={1.5}>
                            {skills.map((s) => (
                              <Chip
                                key={s}
                                label={s}
                                color="primary"
                                onDelete={() => handleRemoveSkill(s)}
                              />
                            ))}
                          </Stack>

                          <Typography variant="caption" color="text.secondary" display="block" mb={0.8}>
                            Quick suggestions:
                          </Typography>
                          <Stack direction="row" flexWrap="wrap" gap={0.8}>
                            {SUGGESTED_SKILLS.filter((s) => !skills.includes(s)).map((s) => (
                              <Chip
                                key={s}
                                size="small"
                                label={`+ ${s}`}
                                variant="outlined"
                                onClick={() => handleAddSkill(s)}
                              />
                            ))}
                          </Stack>
                        </Box>

                        <Box>
                          <Stack
                            direction="row"
                            justifyContent="space-between"
                            alignItems="center"
                            mb={1}
                          >
                            <Typography variant="subtitle2" fontWeight={700}>
                              Service Base GPS Coordinates (GeoJSON)
                            </Typography>
                            <Button
                              size="small"
                              startIcon={<MyLocation />}
                              onClick={detectGps}
                            >
                              Detect My GPS
                            </Button>
                          </Stack>
                          <Grid container spacing={2}>
                            <Grid size={6}>
                              <TextField
                                fullWidth
                                size="small"
                                label="Longitude (lng)"
                                value={lng}
                                onChange={(e) => setLng(e.target.value)}
                              />
                            </Grid>
                            <Grid size={6}>
                              <TextField
                                fullWidth
                                size="small"
                                label="Latitude (lat)"
                                value={lat}
                                onChange={(e) => setLat(e.target.value)}
                              />
                            </Grid>
                          </Grid>
                        </Box>
                      </>
                    )}

                    <Button
                      type="submit"
                      variant="contained"
                      size="large"
                      disabled={saving}
                      startIcon={saving ? <CircularProgress size={18} color="inherit" /> : <Save />}
                    >
                      {saving ? "Saving Changes..." : "Save Profile Changes"}
                    </Button>
                  </Stack>
                </form>
              </Paper>

              {user.role === "worker" && (
                <Paper elevation={0} sx={{ p: { xs: 3, md: 4 }, borderRadius: 4 }}>
                  <Stack
                    direction={{ xs: "column", sm: "row" }}
                    justifyContent="space-between"
                    alignItems={{ sm: "center" }}
                    spacing={2}
                    mb={3}
                  >
                    <Box>
                      <Typography variant="h5" fontWeight={800}>
                        Work Portfolio ({user.portfolio?.length || 0}/100)
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Drag & drop or upload up to 10 photos per batch to showcase your work.
                      </Typography>
                    </Box>
                    <Button
                      variant="contained"
                      startIcon={
                        uploadingPortfolio ? (
                          <CircularProgress size={18} color="inherit" />
                        ) : (
                          <CloudUpload />
                        )
                      }
                      disabled={uploadingPortfolio}
                      onClick={() => portfolioInputRef.current?.click()}
                    >
                      {uploadingPortfolio ? "Uploading..." : "Upload Photos"}
                    </Button>
                    <input
                      ref={portfolioInputRef}
                      type="file"
                      accept="image/*"
                      multiple
                      hidden
                      onChange={handlePortfolioUpload}
                    />
                  </Stack>

                  {/* Drag-and-drop zone */}
                  <Box
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragOver(true);
                    }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={handleDrop}
                    onClick={() => portfolioInputRef.current?.click()}
                    sx={{
                      p: 3,
                      mb: 3,
                      borderRadius: 3,
                      border: `2px dashed ${
                        dragOver ? theme.palette.primary.main : theme.palette.divider
                      }`,
                      bgcolor: dragOver
                        ? alpha(theme.palette.primary.main, 0.08)
                        : alpha(theme.palette.primary.main, 0.02),
                      textAlign: "center",
                      cursor: "pointer",
                      transition: "all 0.2s ease",
                    }}
                  >
                    <CloudUpload sx={{ fontSize: 34, color: "primary.main", mb: 0.5 }} />
                    <Typography variant="body2" fontWeight={700}>
                      Drag & drop project photos here, or click to browse
                    </Typography>
                  </Box>

                  {user.portfolio && user.portfolio.length > 0 && (
                    <Grid container spacing={2}>
                      {user.portfolio.map((url, i) => (
                        <Grid key={`${url}-${i}`} size={{ xs: 6, sm: 4 }}>
                          <motion.div
                            whileHover={{ scale: 1.03 }}
                            onClick={() => setLightboxImg(url)}
                            style={{
                              position: "relative",
                              height: 150,
                              borderRadius: 14,
                              overflow: "hidden",
                              cursor: "pointer",
                              border: `1px solid ${theme.palette.divider}`,
                            }}
                          >
                            <img
                              src={url}
                              alt={`Portfolio ${i + 1}`}
                              style={{ width: "100%", height: "100%", objectFit: "cover" }}
                            />
                            <Box
                              sx={{
                                position: "absolute",
                                inset: 0,
                                bgcolor: "rgba(15,23,42,0.28)",
                                opacity: 0,
                                display: "grid",
                                placeItems: "center",
                                color: "#fff",
                                transition: "opacity 0.2s",
                                "&:hover": { opacity: 1 },
                              }}
                            >
                              <ZoomIn />
                            </Box>
                          </motion.div>
                        </Grid>
                      ))}
                    </Grid>
                  )}
                </Paper>
              )}
            </Stack>
          </Grid>
        </Grid>

        <Dialog open={Boolean(lightboxImg)} onClose={() => setLightboxImg(null)} maxWidth="md">
          <Box sx={{ position: "relative", bgcolor: "#000" }}>
            <IconButton
              onClick={() => setLightboxImg(null)}
              sx={{
                position: "absolute",
                top: 10,
                right: 10,
                color: "#fff",
                bgcolor: "rgba(0,0,0,0.5)",
              }}
            >
              <Close />
            </IconButton>
            {lightboxImg && (
              <img
                src={lightboxImg}
                alt="Portfolio preview"
                style={{ maxWidth: "100%", maxHeight: "82vh", display: "block" }}
              />
            )}
          </Box>
        </Dialog>
      </Container>
    </PageTransition>
  );
};
