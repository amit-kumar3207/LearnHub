
const API_URL = "https://learnhub-backend-nj4e.onrender.com/api/auth";

// REGISTER
const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const name = document.getElementById("registerName").value.trim();
        const email = document.getElementById("registerEmail").value.trim();
        const password = document.getElementById("registerPassword").value;
        const role = document.getElementById("registerRole").value;

        if (!name || !email || !password || !role) {
            alert("Please fill all fields.");
            return;
        }

        try {
            const response = await fetch(`${API_URL}/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ name, email, password, role })
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.message || "Registration failed.");
                return;
            }

            alert("Registration successful! Please login.");
            window.location.href = "login.html";

        } catch (error) {
            console.error("Registration error:", error);
            alert("Server connection failed. Please try again.");
        }
    });
}

// LOGIN
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const email = document.getElementById("loginEmail").value.trim();
        const password = document.getElementById("loginPassword").value;

        if (!email || !password) {
            alert("Please enter email and password.");
            return;
        }

        try {
            const response = await fetch(`${API_URL}/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.message || "Login failed.");
                return;
            }

            if (!data.token || !data.user || !data.user.role) {
                alert("Invalid server response. Please try again.");
                return;
            }

            localStorage.setItem("learnhubToken", data.token);
            localStorage.setItem("learnhubUser", JSON.stringify(data.user));

            alert("Login successful!");

            if (data.user.role === "admin") {
                window.location.href = "admin.html";
            } else if (data.user.role === "teacher") {
                window.location.href = "teacher.html";
            } else {
                window.location.href = "student.html";
            }

        } catch (error) {
            console.error("Login error:", error);
            alert("Server connection failed. Please try again.");
        }
    });
}
