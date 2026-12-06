import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  Container,
  FormControl,
  FormControlLabel,
  Grid2 as Grid,
  InputAdornment,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Skeleton,
  Slider,
  Stack,
  Switch,
  TextField,
  Typography,
  alpha,
  useTheme,
} from "@mui/material";
import {
  CalendarMonth,
  LocationOn,
  MyLocation,
  Search,
  Sort,
  Star,
  Verified,
  Visibility,
} from "@mui/icons-material";
import { motion } from "framer-motion";
import { useNavigate, useSearchParams } from "react-router-dom";
import { extractApiError, reviewApi, searchApi } from "../services/api";
import { DEMO_REVIEWS, DEMO_WORKERS } from "../services/mockDemoData";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import {
  AnimatedCard,
  PageTransition,
  PulseDot,
  StaggerContainer,
  StaggerItem,
} from "../components/common/MotionPrimitives";
import { BookingModal } from "../components/booking/BookingModal";

const QUICK_SKILLS = [
  "Plumbing",
  "Electrical",
  "Carpentry",
  "Painting",
  "Smart Home",
  "Pipe Fitting",
  "Solar Wiring",
];

export const ExploreWorkersPage = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { demoMode, user } = useAuth();
  const { showToast } = useToast();

  const [skillsInput, setSkillsInput] = useState(searchParams.get("skill") || "");
  const [debouncedSkills, setDebouncedSkills] = useState(searchParams.get("skill") || "");
  const [useGeo, setUseGeo] = useState(false);
  const [lat, setLat] = useState("37.7749");
  const [lng, setLng] = useState("-122.4194");
  const [radiusKm, setRadiusKm] = useState(15);
  const [sortBy, setSortBy] = useState("recommended");
  const [maxRate, setMaxRate] = useState(500);

  const [workers, setWorkers] = useState([]);
  const [ratingsMap, setRatingsMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [bookingWorker, setBookingWorker] = useState(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSkills(skillsInput);
    }, 320);
    return () => window.clearTimeout(timer);
  }, [skillsInput]);

  const fetchWorkers = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      if (demoMode) {
        const filterSkills = debouncedSkills
          .split(",")
          .map((s) => s.trim().toLowerCase())
          .filter(Boolean);

        const filtered = DEMO_WORKERS.filter((w) => {
          if (filterSkills.length === 0) return true;
          return w.skills.some((sk) =>
            filterSkills.some((f) => sk.toLowerCase().includes(f))
          );
        });
        setWorkers(filtered);
        const rMap = {};
        filtered.forEach((w) => {
          const rev = DEMO_REVIEWS[w._id];
          if (rev) rMap[w._id] = { avg: rev.averageRating, total: rev.totalReviews };
        });
        setRatingsMap(rMap);
        setLoading(false);
        return;
      }

      const params = {};
      if (debouncedSkills.trim()) params.skills = debouncedSkills.trim();
      const parsedLat = parseFloat(lat);
      const parsedLng = parseFloat(lng);
      if (useGeo && !Number.isNaN(parsedLat) && !Number.isNaN(parsedLng)) {
        params.lat = parsedLat;
        params.lng = parsedLng;
        params.maxDistance = radiusKm * 1000;
      }

      const res = await searchApi.searchWorkers(params);
      setWorkers(res.workers);

      try {
        const cache = JSON.parse(sessionStorage.getItem("hirenfix_worker_cache") || "{}");
        res.workers.forEach((w) => {
          cache[w._id] = w;
        });
        sessionStorage.setItem("hirenfix_worker_cache", JSON.stringify(cache));
      } catch {
        // Ignore storage errors
      }

      const entries = await Promise.all(
        res.workers.map(async (w) => {
          try {
            const rev = await reviewApi.getWorkerReviews(w._id);
            return [w._id, { avg: rev.averageRating, total: rev.totalReviews }];
          } catch {
            return [w._id, { avg: "0.0", total: 0 }];
          }
        })
      );
      setRatingsMap(Object.fromEntries(entries));
    } catch (err) {
      setError(extractApiError(err, "Failed to search workers"));
    } finally {
      setLoading(false);
    }
  }, [demoMode, debouncedSkills, useGeo, lat, lng, radiusKm]);

  useEffect(() => {
    fetchWorkers();
  }, [fetchWorkers]);

  const displayedWorkers = useMemo(() => {
    const withinRate = workers.filter((w) => (w.dailyRate || 0) <= maxRate);
    return [...withinRate].sort((a, b) => {
      if (sortBy === "rate_asc") return (a.dailyRate || 0) - (b.dailyRate || 0);
      if (sortBy === "rate_desc") return (b.dailyRate || 0) - (a.dailyRate || 0);
      if (sortBy === "rating_desc") {
        const rA = parseFloat(ratingsMap[a._id]?.avg || "0");
        const rB = parseFloat(ratingsMap[b._id]?.avg || "0");
        return rB - rA;
      }
      return 0;
    });
  }, [workers, maxRate, sortBy, ratingsMap]);

  const handleUseMyGps = () => {
    if (!navigator.geolocation) {
      showToast("Geolocation is unavailable in this browser", "warning");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(pos.coords.latitude.toFixed(6));
        setLng(pos.coords.longitude.toFixed(6));
        setUseGeo(true);
        showToast("Centered search on your GPS location", "success");
      },
      () => {
        setUseGeo(true);
        showToast("GPS permission denied; using preset coordinates", "info");
      }
    );
  };

  const toggleQuickSkill = (skill) => {
    const current = skillsInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const exists = current.some((s) => s.toLowerCase() === skill.toLowerCase());
    const next = exists
      ? current.filter((s) => s.toLowerCase() !== skill.toLowerCase())
      : [...current, skill];
    setSkillsInput(next.join(", "));
  };

  if (user && user.role !== "user") {
    return (
      <Container maxWidth="md" sx={{ py: 8 }}>
        <Alert severity="info">
          Worker search is for Customer accounts (`role: &quot;user&quot;`). You are signed in as
          a Worker — visit your Worker Hub instead!
        </Alert>
      </Container>
    );
  }

  return (
    <PageTransition>
      <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
        <Stack
          direction={{ xs: "column", md: "row" }}
          justifyContent="space-between"
          alignItems={{ md: "flex-end" }}
          spacing={2}
          mb={4}
        >
          <Box>
            <Typography variant="overline" color="primary.main" fontWeight={800}>
              DISCOVER LOCAL PROS
            </Typography>
            <Typography variant="h3" fontWeight={800}>
              Find Verified Skilled Workers
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Search by trade skills and geo-proximity, inspect portfolios, and book instantly.
            </Typography>
          </Box>
          <Chip
            icon={<PulseDot size={8} />}
            label={`${displayedWorkers.length} Available Pros`}
            color="success"
            variant="outlined"
          />
        </Stack>

        <Paper
          elevation={0}
          sx={{
            p: { xs: 2.5, md: 3.5 },
            borderRadius: 4,
            mb: 4,
            bgcolor: alpha(theme.palette.background.paper, 0.92),
          }}
        >
          <Grid container spacing={2.5} alignItems="center">
            <Grid size={{ xs: 12, md: 5 }}>
              <TextField
                fullWidth
                label="Filter by Skills (comma-separated)"
                placeholder="e.g. Plumbing, Electrical"
                value={skillsInput}
                onChange={(e) => setSkillsInput(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search color="primary" />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <FormControl fullWidth size="medium">
                <InputLabel>Sort By</InputLabel>
                <Select
                  value={sortBy}
                  label="Sort By"
                  onChange={(e) => setSortBy(e.target.value)}
                  startAdornment={
                    <InputAdornment position="start">
                      <Sort fontSize="small" color="action" />
                    </InputAdornment>
                  }
                >
                  <MenuItem value="recommended">Recommended</MenuItem>
                  <MenuItem value="rate_asc">Daily Rate: Low to High</MenuItem>
                  <MenuItem value="rate_desc">Daily Rate: High to Low</MenuItem>
                  <MenuItem value="rating_desc">Highest Rated</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Stack direction="row" spacing={1} justifyContent={{ md: "flex-end" }}>
                <Button
                  variant="outlined"
                  startIcon={<MyLocation />}
                  onClick={handleUseMyGps}
                >
                  Near Me
                </Button>
                <Button variant="contained" onClick={fetchWorkers}>
                  Search
                </Button>
              </Stack>
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <Stack direction="row" alignItems="center" spacing={2}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={useGeo}
                      onChange={(e) => setUseGeo(e.target.checked)}
                      color="primary"
                    />
                  }
                  label={
                    <Typography variant="body2" fontWeight={700}>
                      Geo Radius ({radiusKm} km)
                    </Typography>
                  }
                />
                {useGeo && (
                  <Slider
                    size="small"
                    min={1}
                    max={50}
                    value={radiusKm}
                    onChange={(_, val) => setRadiusKm(val)}
                    valueLabelDisplay="auto"
                    valueLabelFormat={(v) => `${v} km`}
                    sx={{ flex: 1 }}
                  />
                )}
              </Stack>
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <Stack direction="row" alignItems="center" spacing={2}>
                <Typography variant="body2" fontWeight={700} sx={{ whiteSpace: "nowrap" }}>
                  Max Daily Rate: ${maxRate}
                </Typography>
                <Slider
                  size="small"
                  min={50}
                  max={500}
                  step={10}
                  value={maxRate}
                  onChange={(_, val) => setMaxRate(val)}
                  valueLabelDisplay="auto"
                  valueLabelFormat={(v) => `$${v}`}
                />
              </Stack>
            </Grid>

            {useGeo && (
              <Grid size={12}>
                <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                  <TextField
                    size="small"
                    label="Latitude"
                    value={lat}
                    onChange={(e) => setLat(e.target.value)}
                  />
                  <TextField
                    size="small"
                    label="Longitude"
                    value={lng}
                    onChange={(e) => setLng(e.target.value)}
                  />
                </Stack>
              </Grid>
            )}
          </Grid>

          <Stack direction="row" flexWrap="wrap" gap={1} mt={2}>
            {QUICK_SKILLS.map((skill) => {
              const active = skillsInput
                .toLowerCase()
                .split(",")
                .map((s) => s.trim())
                .includes(skill.toLowerCase());
              return (
                <motion.div key={skill} whileTap={{ scale: 0.94 }}>
                  <Chip
                    label={skill}
                    onClick={() => toggleQuickSkill(skill)}
                    color={active ? "primary" : "default"}
                    variant={active ? "filled" : "outlined"}
                  />
                </motion.div>
              );
            })}
            {(skillsInput || maxRate < 500 || useGeo) && (
              <Chip
                label="Reset all"
                onDelete={() => {
                  setSkillsInput("");
                  setMaxRate(500);
                  setUseGeo(false);
                }}
                onClick={() => {
                  setSkillsInput("");
                  setMaxRate(500);
                  setUseGeo(false);
                }}
                variant="outlined"
              />
            )}
          </Stack>
        </Paper>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {loading ? (
          <Grid container spacing={3}>
            {[1, 2, 3, 4].map((i) => (
              <Grid key={i} size={{ xs: 12, sm: 6, lg: 4 }}>
                <Skeleton variant="rounded" height={340} sx={{ borderRadius: 4 }} />
              </Grid>
            ))}
          </Grid>
        ) : displayedWorkers.length === 0 ? (
          <Paper elevation={0} sx={{ p: 6, textAlign: "center", borderRadius: 4 }}>
            <Typography variant="h6" fontWeight={800} gutterBottom>
              No matching workers found
            </Typography>
            <Typography variant="body2" color="text.secondary" mb={2.5}>
              Try widening your daily rate cap, search radius, or clearing skill filters.
            </Typography>
            <Button
              variant="outlined"
              onClick={() => {
                setSkillsInput("");
                setMaxRate(500);
                setUseGeo(false);
              }}
            >
              Reset All Filters
            </Button>
          </Paper>
        ) : (
          <StaggerContainer>
            <Grid container spacing={3}>
              {displayedWorkers.map((worker) => {
                const rev = ratingsMap[worker._id];
                const profileReady = worker.dailyRate > 0 && worker.skills?.length > 0;
                return (
                  <Grid key={worker._id} size={{ xs: 12, sm: 6, lg: 4 }}>
                    <StaggerItem>
                      <AnimatedCard sx={{ p: 3, display: "flex", flexDirection: "column" }}>
                        <Box
                          sx={{
                            height: 136,
                            borderRadius: 3,
                            mb: 2.2,
                            overflow: "hidden",
                            position: "relative",
                            bgcolor: alpha(theme.palette.primary.main, 0.08),
                            cursor: "pointer",
                          }}
                          onClick={() =>
                            navigate(`/workers/${worker._id}`, { state: { worker } })
                          }
                        >
                          {worker.portfolio?.[0] ? (
                            <motion.img
                              whileHover={{ scale: 1.06 }}
                              transition={{ duration: 0.4 }}
                              src={worker.portfolio[0]}
                              alt={worker.username}
                              style={{
                                width: "100%",
                                height: "100%",
                                objectFit: "cover",
                              }}
                            />
                          ) : (
                            <Box
                              sx={{
                                height: "100%",
                                display: "grid",
                                placeItems: "center",
                                background:
                                  "linear-gradient(135deg, rgba(79,70,229,0.16), rgba(245,158,11,0.14))",
                              }}
                            >
                              <Typography variant="caption" fontWeight={700} color="text.secondary">
                                Verified Service Pro
                              </Typography>
                            </Box>
                          )}
                          <Chip
                            size="small"
                            label={`$${worker.dailyRate || 0}/day`}
                            sx={{
                              position: "absolute",
                              top: 10,
                              right: 10,
                              fontWeight: 800,
                              bgcolor: alpha(theme.palette.background.paper, 0.92),
                              backdropFilter: "blur(8px)",
                            }}
                          />
                          {worker.portfolio?.length > 1 && (
                            <Chip
                              size="small"
                              label={`${worker.portfolio.length} photos`}
                              sx={{
                                position: "absolute",
                                bottom: 10,
                                left: 10,
                                fontSize: 11,
                                bgcolor: "rgba(15,23,42,0.7)",
                                color: "#fff",
                              }}
                            />
                          )}
                        </Box>

                        <Stack direction="row" spacing={1.6} alignItems="center" mb={1.8}>
                          <Avatar
                            src={worker.avatarUrl}
                            sx={{ width: 52, height: 52, bgcolor: "primary.main" }}
                          >
                            {worker.username.charAt(0)}
                          </Avatar>
                          <Box sx={{ flex: 1, minWidth: 0 }}>
                            <Stack direction="row" alignItems="center" spacing={0.6}>
                              <Typography variant="h6" fontWeight={800} noWrap>
                                {worker.username}
                              </Typography>
                              <Verified color="primary" sx={{ fontSize: 18 }} />
                            </Stack>
                            <Stack direction="row" alignItems="center" spacing={1}>
                              <Stack direction="row" alignItems="center" spacing={0.3}>
                                <Star sx={{ fontSize: 15, color: "secondary.main" }} />
                                <Typography variant="caption" fontWeight={700}>
                                  {rev && rev.total > 0 ? `${rev.avg} (${rev.total})` : "New Pro"}
                                </Typography>
                              </Stack>
                              {worker.address && (
                                <Stack direction="row" alignItems="center" spacing={0.2} sx={{ minWidth: 0 }}>
                                  <LocationOn sx={{ fontSize: 14, color: "text.secondary" }} />
                                  <Typography variant="caption" color="text.secondary" noWrap>
                                    {worker.address}
                                  </Typography>
                                </Stack>
                              )}
                            </Stack>
                          </Box>
                        </Stack>

                        <Stack direction="row" flexWrap="wrap" gap={0.8} mb={2.5} sx={{ flex: 1 }}>
                          {(worker.skills || []).map((skill) => (
                            <Chip
                              key={skill}
                              size="small"
                              label={skill}
                              variant="outlined"
                              color="primary"
                            />
                          ))}
                        </Stack>

                        <Stack direction="row" spacing={1.2}>
                          <Button
                            fullWidth
                            variant="outlined"
                            startIcon={<Visibility />}
                            onClick={() =>
                              navigate(`/workers/${worker._id}`, { state: { worker } })
                            }
                          >
                            Details
                          </Button>
                          <Button
                            fullWidth
                            variant="contained"
                            disabled={!profileReady}
                            startIcon={<CalendarMonth />}
                            onClick={() => setBookingWorker(worker)}
                          >
                            Book Now
                          </Button>
                        </Stack>
                      </AnimatedCard>
                    </StaggerItem>
                  </Grid>
                );
              })}
            </Grid>
          </StaggerContainer>
        )}

        <BookingModal
          open={Boolean(bookingWorker)}
          onClose={() => setBookingWorker(null)}
          worker={bookingWorker}
        />
      </Container>
    </PageTransition>
  );
};
