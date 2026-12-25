
const express = require("express");
const router = express.Router();

const {
    submitAssignment,
    getTeacherSubmissions,
    reviewSubmission
} = require("../controllers/assignmentSubmissionController");

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

// Student submits assignment
router.post(
    "/:assignmentId/submit",
    protect,
    authorizeRoles("student"),
    submitAssignment
);

// Teacher views submissions
router.get(
    "/teacher/:courseId",
    protect,
    authorizeRoles("teacher"),
    getTeacherSubmissions
);

// Teacher reviews submission
router.patch(
    "/review/:submissionId",
    protect,
    authorizeRoles("teacher"),
    reviewSubmission
);

module.exports = router;
