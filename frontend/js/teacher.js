
const API_URL = "https://learnhub-backend-nj4e.onrender.com/api";
const token = localStorage.getItem("learnhubToken");
const userData = localStorage.getItem("learnhubUser");

// Safely handle user data
let user = null;

try {
    user = userData ? JSON.parse(userData) : null;
} catch (error) {
    console.error("Invalid user data:", error);
}

// Teacher Login Check
if (!token || !user || user.role !== "teacher") {
    localStorage.removeItem("learnhubToken");
    localStorage.removeItem("learnhubUser");
    window.location.href = "login.html";
} else {
    const teacherName = document.getElementById("teacherName");

    if (teacherName) {
        teacherName.textContent = user.name || "Teacher";
    }
}

// Escape dynamic HTML values
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// Remove duplicate courses by title
function getUniqueCourses(courses) {
    const courseMap = new Map();

    courses.forEach(course => {
        const key = String(course.title || "")
            .trim()
            .toLowerCase();

        if (!key) return;

        const existing = courseMap.get(key);

        // Prefer published course
        if (!existing || (!existing.isPublished && course.isPublished)) {
            courseMap.set(key, course);
        }
    });

    return Array.from(courseMap.values());
}

// Common API Request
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

// Create Course
const courseForm = document.getElementById("courseForm");

if (courseForm) {
    courseForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const courseData = {
            title: document.getElementById("courseTitle").value.trim(),
            description: document.getElementById("courseDescription").value.trim(),
            category: document.getElementById("courseCategory").value.trim(),
            price: Number(document.getElementById("coursePrice").value),
            thumbnail: document.getElementById("courseThumbnail").value.trim()
        };

        const message = document.getElementById("courseMessage");

        try {
            const data = await apiRequest("/courses", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(courseData)
            });

            if (message) {
                message.textContent = data.message || "Course created successfully!";
            }

            courseForm.reset();

            await loadTeacherStats();
            await loadCoursesForForms();

        } catch (error) {
            if (message) message.textContent = error.message;
            console.error("Create Course Error:", error);
        }
    });
}

// Load Teacher Dashboard Statistics
async function loadTeacherStats() {
    try {
        const [courseData, statsData] = await Promise.all([
            apiRequest("/courses/my-courses"),
            apiRequest("/teacher/stats")
        ]);

        if (courseData.success) {
            const uniqueCourses = getUniqueCourses(courseData.courses || []);

            displayTeacherCourses(uniqueCourses);
            await loadCoursesForForms();
        }

        if (statsData.success) {
            const students = document.getElementById("totalStudents");
            const assignments = document.getElementById("totalAssignments");

            if (students) {
                students.textContent = statsData.totalStudents ?? 0;
            }

            if (assignments) {
                assignments.textContent = statsData.totalAssignments ?? 0;
            }
        }

    } catch (error) {
        console.error("Dashboard Error:", error);
    }
}

// Load Quiz Results
async function loadQuizResults() {
    const container = document.getElementById("quizResults");

    if (!container) return;

    try {
        const data = await apiRequest("/courses/my-courses");
        let html = "";

        const courses = getUniqueCourses(data.courses || []);

        const results = await Promise.all(
            courses.map(course =>
                apiRequest(`/quizzes/teacher/results/${course._id}`)
            )
        );

        results.forEach(resultData => {
            if (resultData.results) {
                html += resultData.results.map(result => `
                    <div class="stat-card">
                        <h3>${escapeHTML(result.quiz?.title || "Quiz")}</h3>
                        <p>
                            Student:
                            ${escapeHTML(result.student?.name || "Unknown")}
                        </p>
                        <p>
                            Score:
                            ${Number(result.score) || 0}/${Number(result.totalQuestions) || 0}
                        </p>
                        <p>
                            Percentage:
                            ${Number(result.percentage) || 0}%
                        </p>
                    </div>
                `).join("");
            }
        });

        container.innerHTML = html || "<p>No quiz submissions yet.</p>";

    } catch (error) {
        console.error("Quiz Results Error:", error);
        container.textContent = "Unable to load quiz results.";
    }
}

// Load Assignment Submissions
async function loadAssignmentSubmissions() {
    const container = document.getElementById("assignmentSubmissions");

    if (!container) return;

    try {
        const data = await apiRequest("/courses/my-courses");
        let html = "";

        const courses = getUniqueCourses(data.courses || []);

        const submissions = await Promise.all(
            courses.map(course =>
                apiRequest(`/assignment-submissions/teacher/${course._id}`)
            )
        );

        submissions.forEach(submissionData => {
            if (submissionData.submissions) {
                html += submissionData.submissions.map(item => `
                    <div class="stat-card">
                        <h3>${escapeHTML(item.assignment?.title || "Assignment")}</h3>

                        <p>
                            Student:
                            ${escapeHTML(item.student?.name || "Unknown")}
                        </p>

                        <p>
                            Answer:
                            ${escapeHTML(item.answer)}
                        </p>

                        <p>Status: ${escapeHTML(item.status)}</p>

                        <p>
                            Grade:
                            ${item.grade ?? "Not graded"}
                        </p>

                        <button
                            onclick="reviewAssignment('${escapeHTML(item._id)}')">
                            Review Assignment
                        </button>
                    </div>
                `).join("");
            }
        });

        container.innerHTML =
            html || "<p>No assignment submissions yet.</p>";

    } catch (error) {
        console.error("Assignment Submissions Error:", error);
        container.textContent = "Unable to load submissions.";
    }
}

// Review Assignment
async function reviewAssignment(submissionId) {
    const input = prompt("Enter grade (0 to 100):");

    if (input === null || input.trim() === "") return;

    const grade = Number(input);

    if (!Number.isInteger(grade) || grade < 0 || grade > 100) {
        alert("Enter a valid grade between 0 and 100.");
        return;
    }

    const feedback = prompt("Enter feedback:") || "";

    try {
        const data = await apiRequest(
            `/assignment-submissions/review/${submissionId}`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ grade, feedback })
            }
        );

        alert(data.message || "Assignment reviewed successfully!");

        await loadAssignmentSubmissions();

    } catch (error) {
        console.error("Review Error:", error);
        alert(error.message);
    }
}

// Load Teacher Courses in Forms
async function loadCoursesForForms() {
    try {
        const data = await apiRequest("/courses/my-courses");

        if (!data.success) return;

        const quizCourse = document.getElementById("quizCourse");
        const assignmentCourse = document.getElementById("assignmentCourse");
        const lessonCourse = document.getElementById("lessonCourse");

        const selects = [
            quizCourse,
            assignmentCourse,
            lessonCourse
        ];

        selects.forEach(select => {
            if (select) {
                select.innerHTML = '<option value="">Select Course</option>';
            }
        });

        // Remove duplicate titles and show published courses
        const courses = getUniqueCourses(data.courses || [])
            .filter(course => course.isPublished);

        courses.forEach(course => {
            selects.forEach(select => {
                if (!select) return;

                const option = document.createElement("option");
                option.value = course._id;
                option.textContent = course.title;

                select.appendChild(option);
            });
        });

    } catch (error) {
        console.error("Courses Loading Error:", error);
    }
}

// Add Lesson
const lessonForm = document.getElementById("lessonForm");

if (lessonForm) {
    lessonForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const courseId = document.getElementById("lessonCourse").value;
        const message = document.getElementById("lessonMessage");

        if (!courseId) {
            alert("Please select a course.");
            return;
        }

        const lessonData = {
            title: document.getElementById("lessonTitle").value.trim(),
            content: document.getElementById("lessonContent").value.trim(),
            videoUrl: document.getElementById("lessonVideoUrl").value.trim(),
            order: Number(document.getElementById("lessonOrder").value)
        };

        try {
            const data = await apiRequest(`/lessons/${courseId}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(lessonData)
            });

            if (message) {
                message.textContent = data.message || "Lesson added successfully!";
            }

            lessonForm.reset();

            const orderInput = document.getElementById("lessonOrder");
            if (orderInput) orderInput.value = 1;

        } catch (error) {
            console.error("Add Lesson Error:", error);
            if (message) message.textContent = error.message;
        }
    });
}

// Create Quiz
const quizForm = document.getElementById("quizForm");

if (quizForm) {
    quizForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const courseId = document.getElementById("quizCourse").value;
        const message = document.getElementById("quizMessage");

        if (!courseId) {
            alert("Please select a course.");
            return;
        }

        const quizData = {
            title: document.getElementById("quizTitle").value.trim(),
            description: "Course practice quiz",
            questions: [
                {
                    question: document.getElementById("quizQuestion").value.trim(),
                    options: [
                        document.getElementById("quizOption1").value.trim(),
                        document.getElementById("quizOption2").value.trim(),
                        document.getElementById("quizOption3").value.trim(),
                        document.getElementById("quizOption4").value.trim()
                    ],
                    correctAnswer: Number(
                        document.getElementById("quizCorrectAnswer").value
                    )
                }
            ]
        };

        try {
            const data = await apiRequest(`/quizzes/${courseId}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(quizData)
            });

            if (message) {
                message.textContent = data.message || "Quiz created successfully!";
            }

            quizForm.reset();
            await loadQuizResults();

        } catch (error) {
            console.error("Create Quiz Error:", error);
            if (message) message.textContent = error.message;
        }
    });
}

// Create Assignment
const assignmentForm = document.getElementById("assignmentForm");

if (assignmentForm) {
    assignmentForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const courseId = document.getElementById("assignmentCourse").value;
        const message = document.getElementById("assignmentMessage");

        if (!courseId) {
            alert("Please select a course.");
            return;
        }

        const assignmentData = {
            title: document.getElementById("assignmentTitle").value.trim(),
            description: document.getElementById("assignmentDescription").value.trim(),
            dueDate: document.getElementById("assignmentDueDate").value
        };

        try {
            const data = await apiRequest(`/assignments/${courseId}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(assignmentData)
            });

            if (message) {
                message.textContent =
                    data.message || "Assignment created successfully!";
            }

            assignmentForm.reset();
            await loadAssignmentSubmissions();

        } catch (error) {
            console.error("Create Assignment Error:", error);
            if (message) message.textContent = error.message;
        }
    });
}

// Display Teacher Courses
function displayTeacherCourses(courses) {
    const container = document.getElementById("teacherCourses");
    const count = document.getElementById("myCourses");

    if (!container) return;

    if (count) {
        count.textContent = courses.length;
    }

    container.innerHTML = courses.map(course => `
        <div class="stat-card">
            <h3>${escapeHTML(course.title)}</h3>
            <p>${escapeHTML(course.description)}</p>

            <p>
                Status:
                ${course.isPublished ? "Published" : "Unpublished"}
            </p>

            <button
                class="auth-button"
                onclick="publishCourse('${escapeHTML(course._id)}')"
                ${course.isPublished ? "disabled" : ""}>
                ${course.isPublished ? "Published" : "Publish Course"}
            </button>
        </div>
    `).join("") || "<p>No courses found.</p>";
}

// Publish Course
async function publishCourse(courseId) {
    try {
        const data = await apiRequest(
            `/courses/${courseId}/publish`,
            { method: "PATCH" }
        );

        alert(data.message || "Course published successfully!");

        await loadTeacherStats();

    } catch (error) {
        console.error("Publish Course Error:", error);
        alert(error.message);
    }
}

// Initial Dashboard Loading
if (token && user && user.role === "teacher") {
    loadTeacherStats();
    loadQuizResults();
    loadAssignmentSubmissions();
}
