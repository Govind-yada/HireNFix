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
