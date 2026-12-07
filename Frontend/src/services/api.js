import axios from "axios";

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL !== undefined
    ? import.meta.env.VITE_API_BASE_URL
    : "";

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

export function extractApiError(err, fallback = "Something went wrong") {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data;
    if (data?.error) return data.error;
    if (data?.message) return data.message;
    if (err.code === "ERR_NETWORK") {
      return "Cannot reach backend server. Start hire-and-fix-backend on port 8080 or enable Demo Preview Mode.";
    }
    return err.message || fallback;
  }
  if (err instanceof Error) return err.message;
  return fallback;
}

export const authApi = {
  signup: async (payload) => {
    const { data } = await api.post("/signup", payload);
    return data;
  },

  verifyOtp: async (payload) => {
    const { data } = await api.post("/verify-otp", payload);
    return data;
  },

  resendOtp: async (payload) => {
    const { data } = await api.post("/resend-otp", payload);
    return data;
  },

  login: async (payload) => {
    const { data } = await api.post("/login", payload);
    return data;
  },

  logout: async () => {
    const { data } = await api.post("/logout");
    return data;
  },

  forgetPassword: async (payload) => {
    const { data } = await api.post("/forget-password", payload);
    return data;
  },

  resetPassword: async (token, payload) => {
    const { data } = await api.post(
      `/reset-password/${encodeURIComponent(token)}`,
      payload
    );
    return data;
  },
};

export const profileApi = {
  getProfile: async () => {
    const { data } = await api.get("/api/profile");
    return data;
  },

  updateProfile: async (payload) => {
    const { data } = await api.put("/api/profile", payload);
    return data;
  },
};

export const mediaApi = {
  uploadAvatar: async (file) => {
    const formData = new FormData();
    formData.append("avatar", file);
    const { data } = await api.put("/api/userMedia/avatar", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data;
  },

  uploadPortfolio: async (files) => {
    const formData = new FormData();
    files.forEach((file) => formData.append("portfolio", file));
    const { data } = await api.put("/api/userMedia/portfolio", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data;
  },

  getPortfolio: async (userId, page = 1, limit = 10) => {
    const { data } = await api.get(`/api/userMedia/${userId}`, {
      params: { page, limit },
    });
    return data;
  },
};

export const searchApi = {
  searchWorkers: async (params) => {
    const { data } = await api.get("/api/search", { params });
    return data;
  },

  getWorkerById: async (workerId) => {
    const { data } = await api.get(`/api/workers/${workerId}`);
    return data;
  },
};

export const bookingApi = {
  requestBooking: async (payload) => {
    const { data } = await api.post("/api/bookings", payload);
    return data;
  },

  getUserBookings: async (status) => {
    const { data } = await api.get("/api/bookings/my", {
      params: status ? { status } : undefined,
    });
    return data;
  },

  getWorkerBookings: async (status) => {
    const { data } = await api.get("/api/bookings/worker", {
      params: status ? { status } : undefined,
    });
    return data;
  },

  respondBooking: async (payload) => {
    const { data } = await api.put("/api/bookings/respond", payload);
    return data;
  },

  completeBooking: async (bookingId) => {
    const { data } = await api.put("/api/bookings/complete", { bookingId });
    return data;
  },
};

export const paymentApi = {
  createOrder: async (bookingId) => {
    const { data } = await api.post("/api/payment/create", { bookingId });
    return data;
  },

  capturePayment: async (orderId) => {
    const { data } = await api.post("/api/payment/capture", { orderId });
    return data;
  },
};

export const reviewApi = {
  submitReview: async (bookingId, payload) => {
    const { data } = await api.post(`/api/booking/${bookingId}/review`, payload);
    return data;
  },

  getWorkerReviews: async (workerId) => {
    const { data } = await api.get(`/api/worker/${workerId}/reviews`);
    return data;
  },
};
