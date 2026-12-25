const Assignment = require("../models/Assignment");
const AssignmentSubmission = require("../models/AssignmentSubmission");
const Enrollment = require("../models/Enrollment");
const Course = require("../models/Course");

// Student submits assignment
const submitAssignment = async (req, res) => {
    try {
        const { answer } = req.body;
        const { assignmentId } = req.params;

        if (typeof answer !== "string" || !answer.trim()) {
            return res.status(400).json({
                success: false,
                message: "Answer is required"
            });
        }

        const assignment = await Assignment.findById(assignmentId);

        if (!assignment) {
            return res.status(404).json({
                success: false,
                message: "Assignment not found"
            });
        }

        const enrollment = await Enrollment.findOne({
            student: req.user.id,
            course: assignment.course
        });

        if (!enrollment) {
            return res.status(403).json({
                success: false,
                message: "Please enroll in this course first"
            });
        }

        const existingSubmission = await AssignmentSubmission.findOne({
            assignment: assignmentId,
            student: req.user.id
        });

        if (existingSubmission) {
            return res.status(400).json({
                success: false,
                message: "Assignment already submitted"
            });
        }

        const submission = await AssignmentSubmission.create({
            assignment: assignmentId,
            student: req.user.id,
            answer: answer.trim()
        });

        res.status(201).json({
            success: true,
            message: "Assignment submitted successfully",
            submission
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: "Assignment already submitted"
            });
        }

        console.error("Submit Assignment Error:", error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Teacher views student submissions
const getTeacherSubmissions = async (req, res) => {
    try {
        const { courseId } = req.params;

        const course = await Course.findOne({
            _id: courseId,
            teacher: req.user.id
        });

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found"
            });
        }

        const assignments = await Assignment.find({
            course: courseId
        });

        const assignmentIds = assignments.map(item => item._id);

        const submissions = await AssignmentSubmission.find({
            assignment: { $in: assignmentIds }
        })
        .populate("student", "name email")
        .populate("assignment", "title");

        res.status(200).json({
            success: true,
            submissions
        });

    } catch (error) {
        console.error("Get Teacher Submissions Error:", error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Teacher reviews and grades submission
const reviewSubmission = async (req, res) => {
    try {
        const { grade, feedback } = req.body;

        if (!Number.isInteger(grade) || grade < 0 || grade > 100) {
            return res.status(400).json({
                success: false,
                message: "Grade must be between 0 and 100"
            });
        }

        const submission = await AssignmentSubmission.findById(
            req.params.submissionId
        );

        if (!submission) {
            return res.status(404).json({
                success: false,
                message: "Submission not found"
            });
        }

        const assignment = await Assignment.findById(
            submission.assignment
        );

        if (!assignment) {
            return res.status(404).json({
                success: false,
                message: "Assignment not found"
            });
        }

        const course = await Course.findOne({
            _id: assignment.course,
            teacher: req.user.id
        });

        if (!course) {
            return res.status(403).json({
                success: false,
                message: "Not authorized"
            });
        }

        submission.grade = grade;
        submission.feedback = feedback || "";
        submission.status = "Reviewed";

        await submission.save();

        res.status(200).json({
            success: true,
            message: "Assignment reviewed successfully",
            submission
        });

    } catch (error) {
        console.error("Review Submission Error:", error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    submitAssignment,
    getTeacherSubmissions,
    reviewSubmission
};