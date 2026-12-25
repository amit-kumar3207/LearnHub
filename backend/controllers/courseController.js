const Course = require("../models/Course");
const User = require("../models/User");

// Create Course
const createCourse = async (req, res) => {
    try {
        const { title, description, category, price, thumbnail } = req.body;

        if (!title || !description || !category) {
            return res.status(400).json({
                success: false,
                message: "Please fill all required fields"
            });
        }

        const course = await Course.create({
            title,
            description,
            category,
            price,
            thumbnail,
            teacher: req.user.id
        });

        res.status(201).json({
            success: true,
            message: "Course created successfully",
            course
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get All Published Courses
const getCourses = async (req, res) => {
    try {
        const courses = await Course.find({
            isPublished: true
        }).populate("teacher", "name email");

        res.status(200).json({
            success: true,
            courses
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get Teacher's Courses
const getMyCourses = async (req, res) => {
    try {
        const courses = await Course.find({
            teacher: req.user.id
        });

        res.status(200).json({
            success: true,
            courses
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Update Course
const updateCourse = async (req, res) => {
    try {
        const { title, description, category, price, thumbnail } = req.body;

        const course = await Course.findOneAndUpdate(
            {
                _id: req.params.id,
                teacher: req.user.id
            },
            {
                title,
                description,
                category,
                price,
                thumbnail
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Course updated successfully",
            course
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Delete Course
const deleteCourse = async (req, res) => {
    try {
        const course = await Course.findOneAndDelete({
            _id: req.params.id,
            teacher: req.user.id
        });

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Course deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Publish Course
const publishCourse = async (req, res) => {
    try {
        const course = await Course.findOneAndUpdate(
            {
                _id: req.params.id,
                teacher: req.user.id
            },
            {
                isPublished: true
            },
            {
                new: true
            }
        );

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Course published successfully",
            course
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get Public Homepage Statistics
const getPublicStats = async (req, res) => {
    try {
        const totalCourses = await Course.countDocuments({
            isPublished: true
        });

        const totalTeachers = await User.countDocuments({
            role: "teacher"
        });

        const totalStudents = await User.countDocuments({
            role: "student"
        });

        res.status(200).json({
            success: true,
            totalCourses,
            totalTeachers,
            totalStudents
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    createCourse,
    getCourses,
    getMyCourses,
    updateCourse,
    deleteCourse,
    publishCourse,
    getPublicStats
};