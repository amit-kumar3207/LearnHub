
const express = require("express");
const router = express.Router();

const {
    createQuiz,
    getCourseQuizzes,
    submitQuiz,
    getTeacherQuizResults
} = require("../controllers/quizController");

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

router.post("/:courseId", protect, authorizeRoles("teacher"), createQuiz);

router.get("/:courseId", protect, authorizeRoles("student"), getCourseQuizzes);

router.post("/:quizId/submit", protect, authorizeRoles("student"), submitQuiz);

// Teacher views student quiz results
router.get(
    "/teacher/results/:courseId",
    protect,
    authorizeRoles("teacher"),
    getTeacherQuizResults
);

module.exports = router;
