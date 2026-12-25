const Enrollment = require("../models/Enrollment");
const Course = require("../models/Course");
const Lesson = require("../models/Lesson");

// Enroll Student in Course
const enrollCourse = async (req, res) => {
    try {
        const { courseId } = req.body;

        if (!courseId) {
            return res.status(400).json({
                success: false,
                message: "Course ID is required"
            });
        }

        const course = await Course.findOne({
            _id: courseId,
            isPublished: true
        });

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found"
            });
        }

        const existingEnrollment = await Enrollment.findOne({
            student: req.user.id,
            course: courseId
        });

        if (existingEnrollment) {
            return res.status(400).json({
                success: false,
                message: "Already enrolled in this course"
            });
        }

        const enrollment = await Enrollment.create({
            student: req.user.id,
            course: courseId
        });

        res.status(201).json({
            success: true,
            message: "Course enrolled successfully",
            enrollment
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: "Already enrolled in this course"
            });
        }

        console.error("Enroll Course Error:", error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get Student Enrolled Courses
const getMyEnrollments = async (req, res) => {
    try {
        const enrollments = await Enrollment.find({
            student: req.user.id
        }).populate("course");

        res.status(200).json({
            success: true,
            enrollments
        });

    } catch (error) {
        console.error("Get Enrollments Error:", error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Mark Lesson as Complete
const markLessonComplete = async (req, res) => {
    try {
        const { lessonId } = req.body;

        if (!lessonId) {
            return res.status(400).json({
                success: false,
                message: "Lesson ID is required"
            });
        }

        const lesson = await Lesson.findById(lessonId);

        if (!lesson) {
            return res.status(404).json({
                success: false,
                message: "Lesson not found"
            });
        }

        const enrollment = await Enrollment.findOne({
            student: req.user.id,
            course: lesson.course
        });

        if (!enrollment) {
            return res.status(404).json({
                success: false,
                message: "You are not enrolled in this course"
            });
        }

        // Add lesson only once
        const alreadyCompleted = enrollment.completedLessons.some(
            id => id.toString() === lesson._id.toString()
        );

        if (!alreadyCompleted) {
            enrollment.completedLessons.push(lesson._id);
        }

        // Calculate progress
        const totalLessons = await Lesson.countDocuments({
            course: lesson.course
        });

        const completedCount = enrollment.completedLessons.length;

        enrollment.progress = totalLessons > 0
            ? Math.round((completedCount / totalLessons) * 100)
            : 0;

        enrollment.completed = enrollment.progress === 100;

        await enrollment.save();

        res.status(200).json({
            success: true,
            message: "Lesson completed successfully",
            progress: enrollment.progress,
            completed: enrollment.completed
        });

    } catch (error) {
        console.error("Mark Lesson Complete Error:", error);

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    enrollCourse,
    getMyEnrollments,
    markLessonComplete
};