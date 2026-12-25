
const API_URL = "https://learnhub-backend-nj4e.onrender.com/api";

// Get Login Details
const token = localStorage.getItem("learnhubToken");

let user = {};

try {
    user = JSON.parse(localStorage.getItem("learnhubUser") || "{}");
} catch (error) {
    user = {};
}

// Admin Login Check
if (!token || user.role !== "admin") {
    localStorage.removeItem("learnhubToken");
    localStorage.removeItem("learnhubUser");
    window.location.href = "login.html";
} else {
    // Show Admin Name
    const adminName = document.getElementById("adminName");

    if (adminName) {
        adminName.textContent = user.name || "Admin";
    }

    // Load Dashboard Statistics
    loadAdminStats();

    // Load All Users
    loadAllUsers();
}

// Common API Request
async function apiRequest(endpoint) {
    const response = await fetch(`${API_URL}${endpoint}`, {
        headers: {
            "Authorization": `Bearer ${token}`
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Something went wrong");
    }

    return data;
}

// Load Dashboard Statistics
async function loadAdminStats() {
    try {
        const data = await apiRequest("/admin/stats");

        if (!data.success || !data.stats) {
            throw new Error(data.message || "Unable to load statistics");
        }

        const cards = document.querySelectorAll(".stat-card h2");

        const stats = [
            data.stats.totalUsers,
            data.stats.totalCourses,
            data.stats.totalTeachers,
            data.stats.totalStudents
        ];

        stats.forEach((value, index) => {
            if (cards[index]) {
                cards[index].textContent = value ?? 0;
            }
        });

    } catch (error) {
        console.error("Admin Stats Error:", error);
    }
}

// Escape HTML
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[char];
    });
}

// Load All Users
async function loadAllUsers() {
    const usersList = document.getElementById("usersList");

    if (!usersList) return;

    try {
        const data = await apiRequest("/admin/users");

        if (!data.success || !Array.isArray(data.users)) {
            throw new Error(data.message || "Unable to load users");
        }

        usersList.innerHTML = "";

        if (data.users.length === 0) {
            usersList.innerHTML =
                "<tr><td colspan='3'>No users found</td></tr>";
            return;
        }

        data.users.forEach((item) => {
            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${escapeHTML(item.name)}</td>
                <td>${escapeHTML(item.email)}</td>
                <td>${escapeHTML(item.role)}</td>
            `;

            usersList.appendChild(row);
        });

    } catch (error) {
        console.error("Users Error:", error);

        usersList.innerHTML =
            "<tr><td colspan='3'>Unable to load users</td></tr>";
    }
}

// Logout
function logout() {
    localStorage.removeItem("learnhubToken");
    localStorage.removeItem("learnhubUser");

    window.location.href = "login.html";
}
