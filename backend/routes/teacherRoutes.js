const express = require("express");
const router = express.Router();

const { getTeacherStats } = require("../controllers/teacherController");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");

router.get("/stats", protect, authorizeRoles("teacher"), getTeacherStats);

module.exports = router;