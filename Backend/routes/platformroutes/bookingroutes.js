const express = require("express");
const router = express.Router();

const {
  requestBooking,
  acceptBooking,
  completeBooking
} = require("../../controllers/platform/bookingRequest");
const getWorkerBookings = require("../../controllers/platform/getWorkerBookings");
const getUserBookings = require("../../controllers/platform/getUserBookings");
const authMiddleware = require("../../middlewares/authMiddleware");
const authorizeRoles=require("../../middlewares/rolemiddleware");
const { requireWorkerProfileComplete } = require("../../middlewares/profileComplete");

router.post("/",authMiddleware, authorizeRoles("user"),requireWorkerProfileComplete, requestBooking);
router.get("/my", authMiddleware, authorizeRoles("user"), getUserBookings);
router.put("/respond",authMiddleware, authorizeRoles("worker"), requireWorkerProfileComplete, acceptBooking);
router.put("/complete",authMiddleware, authorizeRoles("worker"), completeBooking);
router.get("/worker", authMiddleware,authorizeRoles("worker"), getWorkerBookings);
module.exports = router;
