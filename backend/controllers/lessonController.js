
const Lesson = require("../models/Lesson");
const Course = require("../models/Course");

// Add Lesson
const addLesson = async (req, res) => {
    try {
        const { title, content, videoUrl, order } = req.body;
        const { courseId } = req.params;

        if (!title || !content) {
            return res.status(400).json({
                success: false,
                message: "Title and content are required"
            });
        }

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

        const lesson = await Lesson.create({
            course: courseId,
            title,
            content,
            videoUrl: videoUrl || "",
            order: order || 1
        });

        res.status(201).json({
            success: true,
            message: "Lesson added successfully",
            lesson
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get Course Lessons
const getCourseLessons = async (req, res) => {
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

        const lessons = await Lesson.find({
            course: course._id
        }).sort({ order: 1 });

        res.json({
            success: true,
            lessons
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    addLesson,
    getCourseLessons
};
