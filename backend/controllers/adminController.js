
const User = require("../models/User");
const Course = require("../models/Course");

// Admin Dashboard Statistics
const getAdminStats = async (req, res) => {
    try {
        const [
            totalUsers,
            totalTeachers,
            totalStudents,
            totalCourses
        ] = await Promise.all([
            User.countDocuments(),
            User.countDocuments({ role: "teacher" }),
            User.countDocuments({ role: "student" }),
            Course.countDocuments({ isPublished: true })
        ]);

        res.status(200).json({
            success: true,
            stats: {
                totalUsers,
                totalCourses,
                totalTeachers,
                totalStudents
            }
        });

    } catch (error) {
        console.error("Get Admin Stats Error:", error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get All Users (Admin Only)
const getAllUsers = async (req, res) => {
    try {
        const users = await User.find()
            .select("-password")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            users
        });

    } catch (error) {
        console.error("Get All Users Error:", error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    getAdminStats,
    getAllUsers
};
