const QuizAttempt = require("../models/QuizAttempt");
const Enrollment = require("../models/Enrollment");
const Quiz = require("../models/Quiz");
const Course = require("../models/Course");

// Create Quiz or Add Questions
const createQuiz = async (req, res) => {
    try {
        const { title, description, questions } = req.body;
        const { courseId } = req.params;

        if (
            typeof title !== "string" ||
            !title.trim() ||
            !Array.isArray(questions) ||
            questions.length === 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Quiz title and questions are required"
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

        const validQuestions = questions.every(q =>
            q &&
            typeof q.question === "string" &&
            q.question.trim() &&
            Array.isArray(q.options) &&
            q.options.length >= 2 &&
            Number.isInteger(q.correctAnswer) &&
            q.correctAnswer >= 0 &&
            q.correctAnswer < q.options.length
        );

        if (!validQuestions) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid questions and answers"
            });
        }

        const quizTitle = title.trim();

        const existingQuiz = await Quiz.findOne({
            course: courseId,
            title: quizTitle
        }).sort({ createdAt: 1, _id: 1 });

        if (existingQuiz) {
            const updatedQuiz = await Quiz.findByIdAndUpdate(
                existingQuiz._id,
                { $push: { questions: { $each: questions } } },
                { new: true, runValidators: true }
            );

            return res.status(200).json({
                success: true,
                message: "Question added successfully",
                quiz: updatedQuiz
            });
        }

        const quiz = await Quiz.create({
            course: courseId,
            title: quizTitle,
            description,
            questions
        });

        res.status(201).json({
            success: true,
            message: "Quiz created successfully",
            quiz
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get Course Quizzes
const getCourseQuizzes = async (req, res) => {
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

        const quizzes = await Quiz.find({
            course: course._id
        })
        .select("-questions.correctAnswer")
        .sort({ createdAt: 1, _id: 1 });

        res.status(200).json({
            success: true,
            quizzes
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Submit Quiz
const submitQuiz = async (req, res) => {
    try {
        const { answers } = req.body;
        const { quizId } = req.params;

        if (!Array.isArray(answers)) {
            return res.status(400).json({
                success: false,
                message: "Answers must be an array"
            });
        }

        const quiz = await Quiz.findById(quizId);

        if (!quiz) {
            return res.status(404).json({
                success: false,
                message: "Quiz not found"
            });
        }

        const enrollment = await Enrollment.findOne({
            student: req.user.id,
            course: quiz.course
        });

        if (!enrollment) {
            return res.status(403).json({
                success: false,
                message: "Please enroll in this course first"
            });
        }

        const totalQuestions = quiz.questions.length;

        if (totalQuestions === 0) {
            return res.status(400).json({
                success: false,
                message: "This quiz has no questions"
            });
        }

        if (answers.length !== totalQuestions) {
            return res.status(400).json({
                success: false,
                message: "Please answer all questions"
            });
        }

        let score = 0;

        for (let i = 0; i < totalQuestions; i++) {
            const selected = answers[i];

            if (
                !Number.isInteger(selected) ||
                selected < 0 ||
                selected >= quiz.questions[i].options.length
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid answer selection"
                });
            }

            if (selected === quiz.questions[i].correctAnswer) {
                score++;
            }
        }

        const percentage = Math.round(
            (score / totalQuestions) * 100
        );

        await QuizAttempt.create({
            student: req.user.id,
            quiz: quizId,
            answers,
            score,
            totalQuestions,
            percentage
        });

        res.status(201).json({
            success: true,
            message: "Quiz submitted successfully",
            result: {
                score,
                totalQuestions,
                percentage
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Teacher Views Quiz Results
const getTeacherQuizResults = async (req, res) => {
    try {
        const course = await Course.findOne({
            _id: req.params.courseId,
            teacher: req.user.id
        });

        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found"
            });
        }

        const quizzes = await Quiz.find({
            course: course._id
        });

        const quizIds = quizzes.map(quiz => quiz._id);

        const results = await QuizAttempt.find({
            quiz: { $in: quizIds }
        })
        .populate("student", "name email")
        .populate("quiz", "title");

        res.status(200).json({
            success: true,
            results
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    createQuiz,
    getCourseQuizzes,
    submitQuiz,
    getTeacherQuizResults
};