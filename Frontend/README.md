# HireNFix Frontend

Animated React + Material UI + Framer Motion frontend tailored for [`hire-and-fix-backend`](https://github.com/Govind-yada/hire-and-fix-backend).

## Features Mapped to Backend Endpoints
- **Auth & OTP Verification**: `/signup`, `/verify-otp`, `/resend-otp` (with 30s rate-limit countdown), `/login`, `/forget-password`, `/reset-password/:token`
- **Profile, Media & Digital QR Identity**: `GET/PUT /api/profile`, `PUT /api/userMedia/avatar`, `PUT /api/userMedia/portfolio`, `GET /api/userMedia/:userId`
- **Geo-Search Workers**: `GET /api/search` (skills filter, GPS coordinates, distance radius)
- **Bookings & Worker Dashboard**: `POST /api/bookings`, `GET /api/bookings/worker`, `PUT /api/bookings/respond`
- **PayPal Checkout & Reviews**: `POST /api/payment/create`, `POST /api/payment/capture`, `POST /api/booking/:bookingId/review`, `GET /api/worker/:workerId/reviews`
- **Real-Time Socket.IO Notifications**: `register` & `notification` listener

## Running Locally
1. Start the backend (`hire-and-fix-backend`) on port `8080`.
2. In this folder:
   ```bash
   npm install
   npm run dev
   ```
3. Open `http://localhost:5173`. Vite proxies all auth, `/api`, and `/socket.io` routes to `http://localhost:8080` so `SameSite=Strict` cookies work seamlessly.
4. Or click **Interactive Demo** / **Demo Customer** / **Demo Worker** to preview every UI flow without a database!
