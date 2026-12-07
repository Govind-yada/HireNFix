const User = require("../../models/userModel");
const ExpressError = require("../../utils/error/expresserror");

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const searchWorkers = async (req, res) => {
  try {
    if (req.user.role !== "user") {
      throw new ExpressError(403, "Only users can search for workers");
    }

    const { skills, lat, lng, maxDistance = 5000 } = req.query;

    const query = { role: "worker", isAvailable: true };

    if (skills) {
      const skillArray = skills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      if (skillArray.length > 0) {
        query.skills = {
          $in: skillArray.map((s) => new RegExp(escapeRegex(s), "i")),
        };
      }
    }

    if (lat && lng) {
      query.location = {
        $near: {
          $geometry: { type: "Point", coordinates: [parseFloat(lng), parseFloat(lat)] },
          $maxDistance: parseInt(maxDistance),
        },
      };
    }

    const workers = await User.find(query).select(
      "-password -resetPasswordToken -resetPasswordExpires"
    );

    res.status(200).json({
      success: true,
      count: workers.length,
      workers,
    });
  } catch (err) {
    res.status(err.statusCode || 500).json({
      success: false,
      error: err.message || "Failed to search workers",
    });
  }
};

const getWorkerById = async (req, res) => {
  try {
    const { workerId } = req.params;
    const worker = await User.findOne({ _id: workerId, role: "worker" }).select(
      "-password -resetPasswordToken -resetPasswordExpires -notifications"
    );
    if (!worker) {
      throw new ExpressError(404, "Worker not found");
    }
    res.status(200).json({ success: true, worker });
  } catch (err) {
    res.status(err.statusCode || 500).json({
      success: false,
      error: err.message || "Failed to fetch worker",
    });
  }
};

module.exports = { searchWorkers, getWorkerById };
