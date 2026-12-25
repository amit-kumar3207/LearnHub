const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const { protect } = require("./middleware/authMiddleware");

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/courses", require("./routes/courseRoutes"));
app.use("/api/enrollments", require("./routes/enrollmentRoutes"));
app.use("/api/lessons", require("./routes/lessonRoutes"));
app.use("/api/quizzes", require("./routes/quizRoutes"));
app.use("/api/assignments", require("./routes/assignmentRoutes"));
app.use(
    "/api/assignment-submissions",
    require("./routes/assignmentSubmissionRoutes")
);
app.use("/api/admin", require("./routes/adminRoutes"));
app.use("/api/teacher", require("./routes/teacherRoutes"));

app.get("/", (req, res) => {
    res.send("Welcome to LearnHub LMS API");
});

app.get("/api/test", (req, res) => {
    res.json({
        success: true,
        message: "LearnHub Backend is Working!"
    });
});

app.get("/api/protected", protect, (req, res) => {
    res.json({
        success: true,
        message: "Protected API Access Successful!",
        user: req.user
    });
});

const PORT = process.env.PORT || 5001;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
};

startServer();