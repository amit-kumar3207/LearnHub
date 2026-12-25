const Assignment = require("../models/Assignment");
const Course = require("../models/Course");

// Create Assignment
const createAssignment = async (req, res) => {
    try {
        const { title, description, dueDate } = req.body;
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

        if (!title || !description) {
            return res.status(400).json({
                success: false,
                message: "Title and description are required"
            });
        }

        const assignment = await Assignment.create({
            course: courseId,
            title,
            description,
            dueDate
        });

        res.status(201).json({
            success: true,
            message: "Assignment created successfully",
            assignment
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get Course Assignments
const getCourseAssignments = async (req, res) => {
    try {
        const course = await Course.findOne({
            _id: req.params.courseId,
            isPublished: true
        });

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found"
            });
        }

        const assignments = await Assignment.find({
            course: req.params.courseId
        }).sort({ createdAt: -1 });

        res.json({
            success: true,
            assignments
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    createAssignment,
    getCourseAssignments
};