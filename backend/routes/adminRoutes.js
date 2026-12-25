const express = require("express");
const router = express.Router();

const {
    getAdminStats,
    getAllUsers
} = require("../controllers/adminController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

router.get("/stats", protect, authorizeRoles("admin"), getAdminStats);

// Get All Users
router.get("/users", protect, authorizeRoles("admin"), getAllUsers);

module.exports = router;