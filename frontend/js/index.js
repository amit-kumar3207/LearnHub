
const API_URL = "https://learnhub-backend-nj4e.onrender.com/api/courses";

const courseContainer = document.getElementById("courseContainer");

// Load Published Courses
async function loadCourses() {
    if (!courseContainer) return;

    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to load courses.");
        }

        const data = await response.json();
        const courses = data.courses || [];

        if (courses.length === 0) {
            courseContainer.textContent = "No courses available.";
            return;
        }

        courseContainer.innerHTML = "";

        courses.forEach(course => {
            const card = document.createElement("div");
            card.className = "course-card";

            const icon = document.createElement("div");
            icon.className = "course-icon";
            icon.textContent = "📚";

            const category = document.createElement("span");
            category.className = "category";
            category.textContent = course.category || "General";

            const title = document.createElement("h3");
            title.textContent = course.title || "Untitled Course";

            const description = document.createElement("p");
            description.textContent = course.description || "";

            const link = document.createElement("a");
            link.href = "login.html";
            link.textContent = "View Course →";

            card.append(icon, category, title, description, link);
            courseContainer.appendChild(card);
        });

    } catch (error) {
        console.error("Courses Error:", error);
        courseContainer.textContent = "Unable to load courses.";
    }
}

// Load Homepage Statistics
async function loadStats() {
    const stats = document.querySelectorAll(".stats > div");

    if (stats.length < 3) return;

    try {
        const response = await fetch(`${API_URL}/stats`);

        if (!response.ok) {
            throw new Error("Failed to load statistics.");
        }

        const data = await response.json();

        if (!data.success) return;

        const values = [
            data.totalCourses,
            data.totalTeachers,
            data.totalStudents
        ];

        stats.forEach((item, index) => {
            const heading = item.querySelector("h2");

            if (heading) {
                heading.textContent = values[index] ?? 0;
            }
        });

    } catch (error) {
        console.error("Statistics Error:", error);
    }
}

// Run Functions
loadCourses();
loadStats();
