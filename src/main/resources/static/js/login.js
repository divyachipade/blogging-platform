/**
 * login.js
 * FINAL VERSION
 */

const Blog = window.BlogUtils;

function getCsrfToken() {
    const cookies = document.cookie.split(";");

    for (let cookie of cookies) {
        const [name, value] = cookie.trim().split("=");

        if (name === "XSRF-TOKEN") {
            return decodeURIComponent(value);
        }
    }

    return null;
}

document.addEventListener("DOMContentLoaded", () => {

    const loginForm = document.getElementById("loginForm");

    if (!loginForm) return;

    loginForm.addEventListener("submit", async function (e) {

        e.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value.trim();

        Blog.clearAllErrors(loginForm);

        let valid = true;

        if (email === "") {
            Blog.setFieldError("email", "emailError", "Email is required");
            valid = false;
        }

        if (password === "") {
            Blog.setFieldError("password", "passwordError", "Password is required");
            valid = false;
        }

        if (!valid) return;

        Blog.setButtonLoading("submitBtn", true);

        try {

            // Get CSRF token before login
await fetch(`${Blog.API_BASE}/api/v1/auth/csrf`, {
    method: "GET",
    credentials: "include"
});

            const response = await fetch(`${Blog.API_BASE}/api/v1/auth/login`, {
    method: "POST",
    credentials: "include",
   headers: {
    "Content-Type": "application/json",
    "X-XSRF-TOKEN": getCsrfToken()
},
    body: JSON.stringify({
        email: email,
        password: password
    })
});

            if (!response.ok) {
                throw new Error("Invalid email or password");
            }

            const data = await response.json();

            // Save login data
            // Save login data
localStorage.removeItem("token");

localStorage.setItem("userId", data.userId);
localStorage.setItem("email", data.email);
localStorage.setItem("name", data.name);

            // Decode JWT
            const payload = JSON.parse(atob(data.token.split(".")[1]));

            localStorage.setItem(
                "role",
                payload.roles ? payload.roles[0] : "ROLE_NORMAL"
            );

            console.log("Login Successful");
            

            Blog.showSuccess("Login Successful");

            setTimeout(() => {
                window.location.href = "index.html";
            }, 1000);

        } catch (error) {

            console.error(error);

            Blog.showError(error.message);

            Blog.setButtonLoading("submitBtn", false, "Sign In");
        }

    });

});

    
// Google Login button
const googleLoginBtn = document.getElementById("googleLoginBtn");

if (googleLoginBtn) {
    googleLoginBtn.addEventListener("click", function () {
        window.location.href = `${Blog.API_BASE}/oauth2/authorization/google`;
    });
}
