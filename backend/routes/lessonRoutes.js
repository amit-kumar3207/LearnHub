
const express = require("express");
const router = express.Router();

const {
    addLesson,
    getCourseLessons
} = require("../controllers/lessonController");

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

// Teacher: Add lesson
router.post(
    "/:courseId",
    protect,
    authorizeRoles("teacher"),
    addLesson
);

// Student: View lessons
router.get(
    "/:courseId",
    protect,
    authorizeRoles("student"),
    getCourseLessons
);

module.exports = router;
