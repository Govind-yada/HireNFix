const Booking = require("../../models/bookingModel");
const User = require("../../models/userModel");

function emitRealtimeNotification(req, targetUserId, payload) {
  try {
    const io = req.app.get("io");
    const onlineUsers = req.app.get("onlineUsers");
    if (!io || !onlineUsers || !targetUserId) return;
    const socketId = onlineUsers.get(targetUserId.toString());
    if (socketId) {
      io.to(socketId).emit("notification", payload);
    }
  } catch (e) {
    console.error("Socket notification error:", e.message);
  }
}

const requestBooking = async (req, res) => {
  try {
    const {
      workerId,
      startDate,
      endDate,
      workAddress,
      location,
      workDetails
    } = req.body;

    const userId = req.user.id;

    if (
      !workerId ||
      !startDate ||
      !endDate ||
      !workDetails ||
      !workAddress ||
      location?.lat === undefined ||
      location?.lng === undefined
    ) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const worker = await User.findById(workerId);
    if (!worker || worker.role !== "worker") {
      return res.status(404).json({ error: "Worker not found" });
    }

    const hasSkill = worker.skills
      .map(skill => skill.toLowerCase())
      .includes(workDetails.toLowerCase());

    if (!hasSkill) {
      return res.status(400).json({
        error: "Worker does not provide this service"
      });
    }

    if (!worker.dailyRate || worker.dailyRate <= 0) {
      return res.status(400).json({
        error: "Worker has not set a valid daily rate yet"
      });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return res.status(400).json({
        error: "Invalid start or end date"
      });
    }

    if (start >= end) {
      return res.status(400).json({
        error: "End date must be after start date"
      });
    }

    const conflict = await Booking.findOne({
      worker: workerId,
      status: "accepted",
      startDate: { $lte: end },
      endDate: { $gte: start }
    });

    if (conflict) {
      return res.status(409).json({
        error: "Worker not available for selected dates"
      });
    }

    const durationDays =
      Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;

    const totalCost = durationDays * worker.dailyRate;

    const booking = await Booking.create({
      user: userId,
      worker: workerId,
      workDetails,
      workAddress,
      location: {
        lat: Number(location.lat),
        lng: Number(location.lng),
      },
      startDate: start,
      endDate: end,
      totalCost,
      status: "pending"
    });

    const notificationPayload = {
      type: "booking_request",
      message: `New booking request for ${workDetails} (${durationDays} days).`,
      data: { bookingId: booking._id, userId }
    };

    worker.notifications.push(notificationPayload);
    await worker.save();
    emitRealtimeNotification(req, workerId, {
      type: notificationPayload.type,
      message: notificationPayload.message,
      meta: notificationPayload.data,
    });

    res.status(201).json({
      message: "Booking requested successfully",
      booking
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to request booking" });
  }
};


const acceptBooking = async (req, res) => {
  try {
    const workerId = req.user.id;
    const { bookingId, accept } = req.body;

    if (!bookingId || typeof accept !== "boolean") {
      return res.status(400).json({ error: "Invalid request data" });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ error: "Booking not found" });
    }

    if (booking.worker.toString() !== workerId) {
      return res.status(403).json({
        error: "You are not authorized to respond to this booking"
      });
    }

    if (booking.status !== "pending") {
      return res.status(400).json({
        error: "Booking already responded to"
      });
    }

    if (booking.totalCost <= 0) {
      return res.status(400).json({
        error: "Cannot process booking with invalid total cost"
      });
    }

    if (accept) {
      const worker = await User.findById(workerId);

      if (!worker || worker.role !== "worker") {
        return res.status(403).json({ error: "Invalid worker account" });
      }

      const hasSkill = worker.skills
        .map(skill => skill.toLowerCase())
        .includes(booking.workDetails.toLowerCase());

      if (!hasSkill) {
        return res.status(400).json({
          error: "You no longer have the required skill for this booking"
        });
      }
    }

    booking.status = accept ? "accepted" : "rejected";
    booking.respondedAt = new Date();
    if (accept) booking.acceptedAt = new Date();

    await booking.save();

    const user = await User.findById(booking.user);
    if (user) {
      const notificationPayload = {
        type: accept ? "booking_accepted" : "booking_rejected",
        message: `Your booking for ${booking.workDetails} has been ${accept ? "accepted" : "rejected"}.`,
        data: { bookingId, workerId }
      };
      user.notifications.push(notificationPayload);
      await user.save();
      emitRealtimeNotification(req, booking.user, {
        type: notificationPayload.type,
        message: notificationPayload.message,
        meta: notificationPayload.data,
      });
    }

    res.status(200).json({
      message: `Booking ${accept ? "accepted" : "rejected"} successfully`,
      booking
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update booking status" });
  }
};

const completeBooking = async (req, res) => {
  try {
    const workerId = req.user.id;
    const { bookingId } = req.body;

    if (!bookingId) {
      return res.status(400).json({ error: "Booking ID is required" });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ error: "Booking not found" });
    }

    if (booking.worker.toString() !== workerId) {
      return res.status(403).json({
        error: "You are not authorized to complete this booking"
      });
    }

    if (booking.status !== "accepted") {
      return res.status(400).json({
        error: "Only accepted bookings can be marked as completed"
      });
    }

    booking.status = "completed";
    await booking.save();

    const user = await User.findById(booking.user);
    if (user) {
      const notificationPayload = {
        type: "booking_completed",
        message: `Your ${booking.workDetails} booking has been marked completed. You can now leave a review!`,
        data: { bookingId, workerId }
      };
      user.notifications.push(notificationPayload);
      await user.save();
      emitRealtimeNotification(req, booking.user, {
        type: notificationPayload.type,
        message: notificationPayload.message,
        meta: notificationPayload.data,
      });
    }

    res.status(200).json({
      message: "Booking marked as completed",
      booking
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to complete booking" });
  }
};

module.exports = { requestBooking, acceptBooking, completeBooking };
