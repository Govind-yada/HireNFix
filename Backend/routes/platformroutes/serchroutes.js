const express = require("express");
const router = express.Router();

const authMiddleware = require("../../middlewares/authMiddleware");
const { searchWorkers, getWorkerById } = require("../../controllers/platform/searchWorker");
const authorizeRoles=require("../../middlewares/rolemiddleware");

router.get("/search", authMiddleware,authorizeRoles("user"), searchWorkers);
router.get("/workers/:workerId", authMiddleware, getWorkerById);

module.exports = router;
