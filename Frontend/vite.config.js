import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const backendTarget = process.env.VITE_BACKEND_URL || "http://localhost:8080";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: backendTarget,
        changeOrigin: true,
      },
      "/signup": {
        target: backendTarget,
        changeOrigin: true,
      },
      "/login": {
        target: backendTarget,
        changeOrigin: true,
      },
      "/verify-otp": {
        target: backendTarget,
        changeOrigin: true,
      },
      "/resend-otp": {
        target: backendTarget,
        changeOrigin: true,
      },
      "/forget-password": {
        target: backendTarget,
        changeOrigin: true,
      },
      "/reset-password": {
        target: backendTarget,
        changeOrigin: true,
      },
      "/socket.io": {
        target: backendTarget,
        ws: true,
        changeOrigin: true,
      },
    },
  },
});
