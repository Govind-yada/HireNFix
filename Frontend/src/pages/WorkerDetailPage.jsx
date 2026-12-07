import React, { useEffect, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  Container,
  Dialog,
  Divider,
  Grid2 as Grid,
  IconButton,
  Pagination,
  Paper,
  Rating,
  Skeleton,
  Stack,
  Typography,
  alpha,
  useTheme,
} from "@mui/material";
import {
  ArrowBack,
  CalendarMonth,
  Close,
  LocationOn,
  Phone,
  QrCode2,
  Star,
  Verified,
  ZoomIn,
} from "@mui/icons-material";
import { motion } from "framer-motion";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { extractApiError, mediaApi, reviewApi, searchApi } from "../services/api";
import { DEMO_REVIEWS, DEMO_WORKERS } from "../services/mockDemoData";
import { useAuth } from "../context/AuthContext";
import { AnimatedCard, PageTransition, PulseDot } from "../components/common/MotionPrimitives";
import { BookingModal } from "../components/booking/BookingModal";

export const WorkerDetailPage = () => {
  const { workerId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const theme = useTheme();
  const { demoMode, user } = useAuth();

  const stateWorker = location.state?.worker || null;
  let cachedWorker = null;
  try {
    const cache = JSON.parse(sessionStorage.getItem("hirenfix_worker_cache") || "{}");
    cachedWorker = workerId ? cache[workerId] || null : null;
  } catch {
    cachedWorker = null;
  }
  const fallbackDemo = DEMO_WORKERS.find((w) => w._id === workerId) || null;
  const [fetchedWorker, setFetchedWorker] = useState(null);
  const worker = stateWorker || cachedWorker || fetchedWorker || (demoMode ? fallbackDemo : null);

  const [portfolioData, setPortfolioData] = useState(null);
  const [page, setPage] = useState(1);
  const [reviewsData, setReviewsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [lightboxImg, setLightboxImg] = useState(null);
  const [bookingOpen, setBookingOpen] = useState(false);

  useEffect(() => {
    if (!workerId) return;
    let active = true;

    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        if (demoMode) {
          const dw = DEMO_WORKERS.find((w) => w._id === workerId) || DEMO_WORKERS[0];
          if (!active) return;
          setPortfolioData({
            page: 1,
            limit: 6,
            totalImages: dw.portfolio.length,
            totalPages: 1,
            portfolio: dw.portfolio,
            hasNextPage: false,
            hasPrevPage: false,
          });
          setReviewsData(
            DEMO_REVIEWS[dw._id] || { totalReviews: 0, averageRating: "0.0", reviews: [] }
          );
          setLoading(false);
          return;
        }

        const [portRes, revRes, workerRes] = await Promise.allSettled([
          mediaApi.getPortfolio(workerId, page, 6),
          reviewApi.getWorkerReviews(workerId),
          !stateWorker && !cachedWorker
            ? searchApi.getWorkerById(workerId)
            : Promise.resolve(null),
        ]);

        if (!active) return;

        if (workerRes.status === "fulfilled" && workerRes.value?.worker) {
          setFetchedWorker(workerRes.value.worker);
        }
        if (portRes.status === "fulfilled") {
          setPortfolioData(portRes.value);
        }
        if (revRes.status === "fulfilled") {
          setReviewsData(revRes.value);
        } else {
          setError(extractApiError(revRes.reason, "Could not load worker reviews"));
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [workerId, page, demoMode]);

  return (
    <PageTransition>
      <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
        <Button startIcon={<ArrowBack />} onClick={() => navigate(-1)} sx={{ mb: 3 }}>
          Back to Workers
        </Button>

        {error && (
          <Alert severity="warning" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        <Grid container spacing={4}>
          <Grid size={{ xs: 12, md: 4 }}>
            <AnimatedCard sx={{ p: 3.5 }} hoverLift={-3}>
              <Stack alignItems="center" textAlign="center" spacing={2}>
                <Avatar
                  src={worker?.avatarUrl}
                  sx={{ width: 96, height: 96, bgcolor: "primary.main", fontSize: 36 }}
                >
                  {worker?.username?.charAt(0) || "W"}
                </Avatar>

                <Box>
                  <Stack direction="row" justifyContent="center" alignItems="center" spacing={0.8}>
                    <Typography variant="h5" fontWeight={800}>
                      {worker?.username || `Worker #${workerId?.slice(-6)}`}
                    </Typography>
                    <Verified color="primary" />
                  </Stack>
                  <Stack direction="row" justifyContent="center" alignItems="center" spacing={1} mt={0.6}>
                    <PulseDot size={8} />
                    <Typography variant="caption" fontWeight={700} color="success.main">
                      Available for Booking
                    </Typography>
                  </Stack>
                </Box>

                {worker?.dailyRate !== undefined && (
                  <Box
                    sx={{
                      width: "100%",
                      p: 2,
                      borderRadius: 3,
                      bgcolor: alpha(theme.palette.primary.main, 0.08),
                    }}
                  >
                    <Typography variant="caption" color="text.secondary" fontWeight={700}>
                      DAILY RATE
                    </Typography>
                    <Typography variant="h4" fontWeight={800} color="primary.main">
                      ${worker.dailyRate}
                      <Typography component="span" variant="body2" color="text.secondary">
                        {" "}
                        / day
                      </Typography>
                    </Typography>
                  </Box>
                )}

                {worker?.skills && worker.skills.length > 0 && (
                  <Box sx={{ width: "100%", textAlign: "left" }}>
                    <Typography variant="subtitle2" fontWeight={700} mb={1}>
                      Verified Skills
                    </Typography>
                    <Stack direction="row" flexWrap="wrap" gap={0.8}>
                      {worker.skills.map((sk) => (
                        <Chip key={sk} label={sk} size="small" color="primary" variant="outlined" />
                      ))}
                    </Stack>
                  </Box>
                )}

                <Divider sx={{ width: "100%" }} />

                <Stack spacing={1} sx={{ width: "100%", textAlign: "left" }}>
                  {worker?.address && (
                    <Stack direction="row" spacing={1} alignItems="center">
                      <LocationOn fontSize="small" color="action" />
                      <Typography variant="body2" color="text.secondary">
                        {worker.address}
                      </Typography>
                    </Stack>
                  )}
                  {worker?.phone && (
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Phone fontSize="small" color="action" />
                      <Typography variant="body2" color="text.secondary">
                        {worker.phone}
                      </Typography>
                    </Stack>
                  )}
                  {worker?.qrUrl && (
                    <Box
                      sx={{
                        mt: 1,
                        p: 1.5,
                        borderRadius: 3,
                        border: `1px solid ${theme.palette.divider}`,
                        textAlign: "center",
                      }}
                    >
                      <Stack direction="row" justifyContent="center" alignItems="center" spacing={0.6} mb={1}>
                        <QrCode2 fontSize="small" color="primary" />
                        <Typography variant="caption" fontWeight={700}>
                          QR Verified Identity
                        </Typography>
                      </Stack>
                      <img
                        src={worker.qrUrl}
                        alt="Worker QR"
                        style={{ width: 112, height: 112, borderRadius: 8 }}
                      />
                    </Box>
                  )}
                </Stack>

                {worker && (!user || user.role === "user") && (
                  <Button
                    fullWidth
                    size="large"
                    variant="contained"
                    startIcon={<CalendarMonth />}
                    onClick={() => setBookingOpen(true)}
                  >
                    Book {worker.username}
                  </Button>
                )}
              </Stack>
            </AnimatedCard>
          </Grid>

          <Grid size={{ xs: 12, md: 8 }}>
            <Stack spacing={4}>
              <Paper elevation={0} sx={{ p: 3.5, borderRadius: 4 }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2.5}>
                  <Box>
                    <Typography variant="h5" fontWeight={800}>
                      Project Portfolio
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {portfolioData?.totalImages || 0} completed project photos
                    </Typography>
                  </Box>
                </Stack>

                {loading ? (
                  <Grid container spacing={2}>
                    {[1, 2, 3].map((i) => (
                      <Grid key={i} size={{ xs: 12, sm: 4 }}>
                        <Skeleton variant="rounded" height={170} sx={{ borderRadius: 3 }} />
                      </Grid>
                    ))}
                  </Grid>
                ) : portfolioData && portfolioData.portfolio.length > 0 ? (
                  <>
                    <Grid container spacing={2}>
                      {portfolioData.portfolio.map((imgUrl, idx) => (
                        <Grid key={`${imgUrl}-${idx}`} size={{ xs: 12, sm: 6, md: 4 }}>
                          <motion.div
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => setLightboxImg(imgUrl)}
                            style={{
                              position: "relative",
                              height: 170,
                              borderRadius: 16,
                              overflow: "hidden",
                              cursor: "pointer",
                            }}
                          >
                            <img
                              src={imgUrl}
                              alt={`Portfolio ${idx + 1}`}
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
                    {portfolioData.totalPages > 1 && (
                      <Stack alignItems="center" mt={3}>
                        <Pagination
                          count={portfolioData.totalPages}
                          page={page}
                          onChange={(_, p) => setPage(p)}
                          color="primary"
                        />
                      </Stack>
                    )}
                  </>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    This worker hasn&apos;t uploaded portfolio photos yet.
                  </Typography>
                )}
              </Paper>

              <Paper elevation={0} sx={{ p: 3.5, borderRadius: 4 }}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
                  <Box>
                    <Typography variant="h5" fontWeight={800}>
                      Customer Reviews
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Verified feedback from completed bookings
                    </Typography>
                  </Box>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <Star sx={{ color: "secondary.main", fontSize: 28 }} />
                    <Typography variant="h4" fontWeight={800}>
                      {reviewsData?.averageRating || "0.0"}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      ({reviewsData?.totalReviews || 0})
                    </Typography>
                  </Stack>
                </Stack>

                {reviewsData && reviewsData.reviews.length > 0 ? (
                  <Stack spacing={2}>
                    {reviewsData.reviews.map((rev) => (
                      <Box
                        key={rev._id}
                        sx={{
                          p: 2.2,
                          borderRadius: 3,
                          border: `1px solid ${theme.palette.divider}`,
                        }}
                      >
                        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={0.8}>
                          <Rating value={rev.rating} readOnly size="small" />
                          <Typography variant="caption" color="text.secondary">
                            {new Date(rev.createdAt).toLocaleDateString()}
                          </Typography>
                        </Stack>
                        <Typography variant="body2">
                          {rev.review || "Rated without written comment."}
                        </Typography>
                      </Box>
                    ))}
                  </Stack>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    No reviews yet. Be the first to hire and rate this pro!
                  </Typography>
                )}
              </Paper>
            </Stack>
          </Grid>
        </Grid>

        <Dialog open={Boolean(lightboxImg)} onClose={() => setLightboxImg(null)} maxWidth="md">
          <Box sx={{ position: "relative", bgcolor: "#000" }}>
            <IconButton
              onClick={() => setLightboxImg(null)}
              sx={{ position: "absolute", top: 10, right: 10, color: "#fff", bgcolor: "rgba(0,0,0,0.5)" }}
            >
              <Close />
            </IconButton>
            {lightboxImg && (
              <img
                src={lightboxImg}
                alt="Zoomed work"
                style={{ maxWidth: "100%", maxHeight: "82vh", display: "block" }}
              />
            )}
          </Box>
        </Dialog>

        <BookingModal
          open={bookingOpen}
          onClose={() => setBookingOpen(false)}
          worker={worker}
        />
      </Container>
    </PageTransition>
  );
};
