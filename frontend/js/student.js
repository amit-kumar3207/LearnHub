
const API_URL = "https://learnhub-backend-nj4e.onrender.com/api";
const token = localStorage.getItem("learnhubToken");
const userData = localStorage.getItem("learnhubUser");

// Safely display dynamic text inside HTML
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// Check login and student role
let user = null;

try {
    user = userData ? JSON.parse(userData) : null;
} catch (error) {
    console.error("Invalid user data:", error);
}

if (!token || !user || user.role !== "student") {
    localStorage.removeItem("learnhubToken");
    localStorage.removeItem("learnhubUser");
    window.location.href = "login.html";
} else {
    const studentName = document.getElementById("studentName");

    if (studentName) {
        studentName.textContent = user.name || "Student";
    }
}

// Common API request function
async function apiRequest(url, options = {}) {
    const response = await fetch(`${API_URL}${url}`, {
        ...options,
        headers: {
            ...(options.headers || {}),
            Authorization: "Bearer " + token
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Request failed.");
    }

    return data;
}

// Logout
function logout() {
    localStorage.removeItem("learnhubToken");
    localStorage.removeItem("learnhubUser");
    window.location.href = "login.html";
}

// Load Published Courses
async function loadCourses() {
    const courseList = document.getElementById("courseList");

    if (!courseList) return;

    try {
        const response = await fetch(`${API_URL}/courses`);

        if (!response.ok) {
            throw new Error("Unable to load courses.");
        }

        const data = await response.json();
        const courses = data.courses || [];

        if (!courses.length) {
            courseList.textContent = "No courses available.";
            return;
        }

        courseList.innerHTML = courses.map(course => `
            <div class="stat-card">
                <h3>${escapeHTML(course.title)}</h3>
                <p>${escapeHTML(course.description)}</p>
                <p>Category: ${escapeHTML(course.category || "General")}</p>
                <p>Price: ₹${escapeHTML(course.price ?? 0)}</p>

                <button
                    class="auth-button"
                    onclick="enrollCourse('${escapeHTML(course._id)}')">
                    Enroll Now
                </button>
            </div>
        `).join("");

    } catch (error) {
        courseList.textContent = "Unable to load courses.";
        console.error("Courses Error:", error);
    }
}

// Enroll in Course
async function enrollCourse(courseId) {
    try {
        const data = await apiRequest("/enrollments", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ courseId })
        });

        alert(data.message || "Enrollment successful!");

        await Promise.all([
            loadMyEnrollments(),
            loadDashboardStats(),
            loadCourseActivities()
        ]);

    } catch (error) {
        alert(error.message);
        console.error("Enrollment Error:", error);
    }
}

// Load My Enrolled Courses and Lessons
async function loadMyEnrollments() {
    const enrollmentList = document.getElementById("myEnrollments");

    if (!enrollmentList) return;

    try {
        const data = await apiRequest("/enrollments/my-enrollments");
        const enrollments = data.enrollments || [];

        if (!enrollments.length) {
            enrollmentList.textContent =
                "You have not enrolled in any course yet.";
            return;
        }

        let html = "";

        for (const item of enrollments) {
            const course = item.course;

            if (!course) continue;

            const lessonData = await apiRequest(
                `/lessons/${course._id}`
            );

            const lessons = Array.isArray(lessonData.lessons)
                ? lessonData.lessons
                : [];

            const completedIds = Array.isArray(item.completedLessons)
                ? item.completedLessons.map(id => String(id))
                : [];

            html += `
                <div class="stat-card">
                    <h3>${escapeHTML(course.title)}</h3>
                    <p>${escapeHTML(course.description)}</p>

                    <p>Progress: ${Number(item.progress) || 0}%</p>

                    <h4>Course Lessons</h4>

                    ${lessons.length ? lessons.map(lesson => {
                        const isCompleted = completedIds.includes(
                            String(lesson._id)
                        );

                        const videoUrl = lesson.videoUrl || "";
                        const safeVideoUrl = /^https?:\/\//i.test(videoUrl)
                            ? escapeHTML(videoUrl)
                            : "";

                        return `
                            <div>
                                <p>${escapeHTML(lesson.title)}</p>

                                ${lesson.content ? `
                                    <p>${escapeHTML(lesson.content)}</p>
                                ` : ""}

                                ${safeVideoUrl ? `
                                    <a href="${safeVideoUrl}"
                                       target="_blank"
                                       rel="noopener noreferrer">
                                        Watch Lesson Video
                                    </a>
                                ` : ""}

                                <button
                                    class="auth-button"
                                    ${isCompleted ? "disabled" : ""}
                                    onclick="markLessonComplete('${escapeHTML(lesson._id)}')">
                                    ${isCompleted ? "Completed" : "Complete Lesson"}
                                </button>
                            </div>
                        `;
                    }).join("") : "<p>No lessons added yet.</p>"}

                    ${item.completed ? `
                        <p class="completed-message">
                            Course Completed Successfully!
                        </p>
                    ` : ""}
                </div>
            `;
        }

        enrollmentList.innerHTML =
            html || "<p>No enrolled courses found.</p>";

    } catch (error) {
        enrollmentList.textContent = error.message ||
            "Unable to load enrolled courses.";

        console.error("Enrollment Error:", error);
    }
}

// Mark Lesson Complete
async function markLessonComplete(lessonId) {
    try {
        const data = await apiRequest(
            "/enrollments/complete-lesson",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ lessonId })
            }
        );

        alert(data.message || "Lesson completed successfully!");

        await Promise.all([
            loadMyEnrollments(),
            loadDashboardStats()
        ]);

    } catch (error) {
        alert(error.message);
        console.error("Lesson Completion Error:", error);
    }
}

// Load Dashboard Statistics
async function loadDashboardStats() {
    try {
        const data = await apiRequest("/enrollments/my-enrollments");

        const enrollments = Array.isArray(data.enrollments)
            ? data.enrollments
            : [];

        const enrolledCount = document.getElementById("enrolledCount");
        const completedCount = document.getElementById("completedCount");
        const learningProgress = document.getElementById("learningProgress");

        if (enrolledCount) {
            enrolledCount.textContent = enrollments.length;
        }

        const completed = enrollments.filter(
            item => item.completed === true
        ).length;

        if (completedCount) {
            completedCount.textContent = completed;
        }

        const totalProgress = enrollments.reduce(
            (sum, item) => sum + (Number(item.progress) || 0),
            0
        );

        const averageProgress = enrollments.length
            ? Math.round(totalProgress / enrollments.length)
            : 0;

        if (learningProgress) {
            learningProgress.textContent = averageProgress + "%";
        }

    } catch (error) {
        console.error("Dashboard Stats Error:", error);
    }
}

// Load Quizzes and Assignments
async function loadCourseActivities() {
    const quizList = document.getElementById("quizList");
    const assignmentList = document.getElementById("assignmentList");

    if (!quizList || !assignmentList) return;

    try {
        const data = await apiRequest("/enrollments/my-enrollments");
        const enrollments = data.enrollments || [];

        if (!enrollments.length) {
            quizList.textContent = "Enroll in a course to see quizzes.";
            assignmentList.textContent =
                "Enroll in a course to see assignments.";
            return;
        }

        let quizzesHTML = "";
        let assignmentsHTML = "";

        for (const item of enrollments) {
            const course = item.course;

            if (!course) continue;

            const [quizData, assignmentData] = await Promise.all([
                apiRequest(`/quizzes/${course._id}`),
                apiRequest(`/assignments/${course._id}`)
            ]);

            if (quizData.quizzes && quizData.quizzes.length) {
                quizzesHTML += quizData.quizzes.map(quiz => `
                    <div class="stat-card">
                        <h3>${escapeHTML(quiz.title)}</h3>
                        <p>${escapeHTML(quiz.description || "")}</p>

                        <button
                            onclick="startQuiz('${escapeHTML(quiz._id)}', '${escapeHTML(course._id)}')">
                            Start Quiz
                        </button>
                    </div>
                `).join("");
            }

            if (assignmentData.assignments &&
                assignmentData.assignments.length) {

                assignmentsHTML += assignmentData.assignments.map(assignment => `
                    <div class="stat-card">
                        <h3>${escapeHTML(assignment.title)}</h3>
                        <p>${escapeHTML(assignment.description)}</p>

                        <button
                            onclick="submitAssignment('${escapeHTML(assignment._id)}')">
                            Submit Assignment
                        </button>
                    </div>
                `).join("");
            }
        }

        quizList.innerHTML =
            quizzesHTML || "<p>No quizzes available yet.</p>";

        assignmentList.innerHTML =
            assignmentsHTML || "<p>No assignments available yet.</p>";

    } catch (error) {
        console.error("Activities Error:", error);
        quizList.textContent = "Unable to load quizzes.";
        assignmentList.textContent = "Unable to load assignments.";
    }
}

// Start and Submit Quiz
async function startQuiz(quizId, courseId) {
    try {
        const data = await apiRequest(`/quizzes/${courseId}`);

        const quizzes = data.quizzes || [];
        const quiz = quizzes.find(q => q._id === quizId);

        if (!quiz) {
            alert("Quiz not found.");
            return;
        }

        if (!quiz.questions || !quiz.questions.length) {
            alert("This quiz has no questions.");
            return;
        }

        const answers = [];

        for (let i = 0; i < quiz.questions.length; i++) {
            const question = quiz.questions[i];

            const options = question.options
                .map((option, index) => `${index + 1}. ${option}`)
                .join("\n");

            const answer = prompt(
                question.question + "\n\n" + options +
                "\n\nEnter option number:"
            );

            if (answer === null) return;

            const selected = Number(answer) - 1;

            if (
                !Number.isInteger(selected) ||
                selected < 0 ||
                selected >= question.options.length
            ) {
                alert("Invalid option. Please start the quiz again.");
                return;
            }

            answers.push(selected);
        }

        const result = await apiRequest(
            `/quizzes/${quizId}/submit`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ answers })
            }
        );

        if (!result.result) {
            alert(result.message || "Quiz submitted, but result is unavailable.");
            return;
        }

        alert(
            `${result.message || "Quiz submitted successfully!"}\n\n` +
            `Your Score: ${result.result.score}/${result.result.totalQuestions}\n` +
            `Percentage: ${result.result.percentage}%`
        );

    } catch (error) {
        console.error("Quiz Error:", error);
        alert(error.message || "Unable to submit quiz.");
    }
}

// Submit Assignment
async function submitAssignment(assignmentId) {
    const answer = prompt("Write your assignment answer:");

    if (answer === null || !answer.trim()) {
        alert("Please enter your answer.");
        return;
    }

    try {
        const data = await apiRequest(
            `/assignment-submissions/${assignmentId}/submit`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ answer: answer.trim() })
            }
        );

        alert(data.message || "Assignment submitted successfully!");

    } catch (error) {
        console.error("Assignment Error:", error);
        alert(error.message || "Unable to submit assignment.");
    }
}

// Run dashboard functions only for authenticated student
if (token && user && user.role === "student") {
    loadCourses();
    loadMyEnrollments();
    loadDashboardStats();
    loadCourseActivities();
}
