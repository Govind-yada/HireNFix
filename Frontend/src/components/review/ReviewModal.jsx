import React, { useState } from "react";
import {
  Alert,
  Button,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Rating,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { Close, Star } from "@mui/icons-material";
import { extractApiError, reviewApi } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";

export const ReviewModal = ({ open, onClose, booking, onSubmitted }) => {
  const { demoMode } = useAuth();
  const { showToast } = useToast();

  const [rating, setRating] = useState(5);
  const [review, setReview] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  if (!booking) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!rating || rating < 1) {
      setError("Please choose a rating between 1 and 5 stars.");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      if (!demoMode) {
        await reviewApi.submitReview(booking._id, { rating, review });
      }
      showToast("Thank you! Your review has been published.", "success");
      onSubmitted(booking._id, rating, review);
      onClose();
    } catch (err) {
      setError(extractApiError(err, "Failed to submit review"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography variant="h6" fontWeight={800}>
            Rate Your Experience
          </Typography>
          <IconButton onClick={onClose} size="small">
            <Close />
          </IconButton>
        </Stack>
      </DialogTitle>
      <Divider />
      <DialogContent sx={{ py: 3 }}>
        <form onSubmit={handleSubmit}>
          <Stack spacing={2.5} alignItems="center">
            {error && (
              <Alert severity="error" sx={{ width: "100%" }}>
                {error}
              </Alert>
            )}
            <Typography variant="body2" color="text.secondary" textAlign="center">
              How was the <strong>{booking.workDetails}</strong> work?
            </Typography>
            <Rating
              size="large"
              value={rating}
              onChange={(_, val) => setRating(val)}
              icon={<Star fontSize="inherit" sx={{ fontSize: 40 }} />}
              emptyIcon={<Star fontSize="inherit" sx={{ fontSize: 40, opacity: 0.25 }} />}
            />
            <TextField
              fullWidth
              multiline
              rows={3}
              label="Share details (optional)"
              placeholder="Punctuality, quality of craftsmanship, communication..."
              value={review}
              onChange={(e) => setReview(e.target.value)}
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={submitting}
              startIcon={submitting ? <CircularProgress size={18} color="inherit" /> : undefined}
            >
              {submitting ? "Submitting..." : "Submit Review"}
            </Button>
          </Stack>
        </form>
      </DialogContent>
    </Dialog>
  );
};
