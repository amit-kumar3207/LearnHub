const express = require("express");
const router = express.Router();

const {
    createAssignment,
    getCourseAssignments
} = require("../controllers/assignmentController");

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

// Teacher creates assignment
router.post(
    "/:courseId",
    protect,
    authorizeRoles("teacher"),
    createAssignment
);

// Student views assignments
router.get(
    "/:courseId",
    protect,
    authorizeRoles("student"),
    getCourseAssignments
);

module.exports = router;