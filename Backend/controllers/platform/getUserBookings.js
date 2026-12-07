const Booking = require("../../models/bookingModel");

const getUserBookings = async (req, res) => {
  try {
    const userId = req.user.id;
    const { status } = req.query;

    const filter = { user: userId };
    if (status) {
      filter.status = status.toLowerCase();
    }

    const bookings = await Booking.find(filter)
      .sort({ createdAt: -1 })
      .populate("worker", "username email phone avatarUrl dailyRate skills");

    res.status(200).json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (err) {
    console.error("Error fetching user bookings:", err);
    res.status(500).json({
      success: false,
      error: "Failed to fetch user bookings",
    });
  }
};

module.exports = getUserBookings;
