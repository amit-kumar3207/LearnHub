
const Course = require("../models/Course");
const Enrollment = require("../models/Enrollment");
const Assignment = require("../models/Assignment");

// Get Teacher Dashboard Statistics
const getTeacherStats = async (req, res) => {
    try {
        const courses = await Course.find({
            teacher: req.user.id
        }).select("_id");

        const courseIds = courses.map(course => course._id);

        const [students, totalAssignments] = await Promise.all([
            Enrollment.distinct("student", {
                course: { $in: courseIds }
            }),
            Assignment.countDocuments({
                course: { $in: courseIds }
            })
        ]);

        const totalStudents = students.length;

        res.status(200).json({
            success: true,
            totalStudents,
            totalAssignments
        });

    } catch (error) {
        console.error("Get Teacher Stats Error:", error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = { getTeacherStats };
