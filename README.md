# HireNFix

Hyperlocal skilled-worker marketplace with GeoSearch, OTP verification, QR identity badges, real-time Socket.IO notifications, and PayPal checkout.

## Project Structure

```text
HireNFix/
├── Backend/    # Express 5 + MongoDB + Socket.IO + PayPal + Cloudinary API
└── Frontend/   # React 18 + Material UI v6 + Framer Motion + Vite (JavaScript)
```

## Quick Start

### 1. Start Backend
```bash
cd Backend
npm install
# Configure .env (PORT=8080, ATLAS_DBURL, JWT_SECRET, FRONT_END_URL=http://localhost:5173, Cloudinary, PayPal, Email)
npm run dev
```

### 2. Start Frontend
```bash
cd Frontend
npm install
npm run dev
```
Open `http://localhost:5173/`.

## Deploy on Render

This repository includes a `render.yaml` Blueprint that builds `Frontend` (`dist/`) and serves both the React SPA and the Express + Socket.IO API from a single Render Web Service (`/health` health check included).

1. Push the repository to GitHub.
2. In Render Dashboard, choose **New + -> Blueprint** (or **New Web Service**) and connect `Govind-yada/HireNFix`.
3. Set the required environment variables (`ATLAS_DBURL`, `EMAIL_USER`, `EMAIL_PASS`, `CLOUD_NAME`, `API_KEY`, `API_SECRET`, `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`, and `FRONT_END_URL` to your Render service URL).
