
const express = require("express");

const router = express.Router();

const {
    enrollCourse,
    getMyEnrollments,
    markLessonComplete
} = require("../controllers/enrollmentController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

// Student: Enroll in Course
router.post(
    "/",
    protect,
    authorizeRoles("student"),
    enrollCourse
);

// Student: Get My Enrolled Courses
router.get(
    "/my-enrollments",
    protect,
    authorizeRoles("student"),
    getMyEnrollments
);

// Student: Mark Lesson Complete
router.post(
    "/complete-lesson",
    protect,
    authorizeRoles("student"),
    markLessonComplete
);

module.exports = router;
