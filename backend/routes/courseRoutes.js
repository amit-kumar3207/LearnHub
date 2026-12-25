const express = require("express");

const router = express.Router();

const {
    createCourse,
    getCourses,
    getMyCourses,
    updateCourse,
    deleteCourse,
    publishCourse,
    getPublicStats
} = require("../controllers/courseController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

// Get all published courses
router.get("/", getCourses);

// Get homepage statistics (Public)
router.get("/stats", getPublicStats);

// Teacher: Create course
router.post(
    "/",
    protect,
    authorizeRoles("teacher"),
    createCourse
);

// Teacher: Get own courses
router.get(
    "/my-courses",
    protect,
    authorizeRoles("teacher"),
    getMyCourses
);

// Teacher: Update course
router.put(
    "/:id",
    protect,
    authorizeRoles("teacher"),
    updateCourse
);

// Teacher: Publish Course
router.patch(
    "/:id/publish",
    protect,
    authorizeRoles("teacher"),
    publishCourse
);

// Teacher: Delete course
router.delete(
    "/:id",
    protect,
    authorizeRoles("teacher"),
    deleteCourse
);

module.exports = router;