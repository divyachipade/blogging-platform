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

document.getElementById("togglePassword")?.addEventListener("click", () => {
    const password = document.getElementById("password");
    const button = document.getElementById("togglePassword");

    if (password.type === "password") {
        password.type = "text";
        button.textContent = "🙈";
    } else {
        password.type = "password";
        button.textContent = "👁";
    }
});

document.getElementById("registerForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();

  const form = e.target;

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();
  const about = document.getElementById("about").value.trim();

  Blog.clearAllErrors(form);

  let valid = true;

  if (name.length < 4) {
    Blog.setFieldError("name","nameError","Name must be at least 4 characters");
    valid = false;
  }

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    Blog.setFieldError("email","emailError","Enter a valid email");
    valid = false;
  }

  
if (
  password.length < 8 ||
  !/[A-Z]/.test(password) ||
  !/[a-z]/.test(password) ||
  !/[0-9]/.test(password) ||
  !/[^A-Za-z0-9\s]/.test(password)
) {
  Blog.setFieldError(
    "password",
    "passwordError",
    "Password must contain 8 characters, uppercase, lowercase, number and special symbol."
  );
  valid = false;
}


  if (!valid) return;

  Blog.setButtonLoading("submitBtn", true);

try {
    // First get CSRF token
const csrfRes = await fetch(`${Blog.API_BASE}/api/v1/auth/csrf`, {
    method: "GET",
    credentials: "include"
});

if (!csrfRes.ok) {
    throw new Error("Unable to fetch CSRF token");
}

// Read raw CSRF token from XSRF-TOKEN cookie
const csrfData = await csrfRes.json();
const csrfToken = csrfData.token;

if (!csrfToken) {
    throw new Error("CSRF token not received");
}
    // Then register user
    const res = await fetch(`${Blog.API_BASE}/api/v1/auth/register`, {
        method: "POST",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
            "X-XSRF-TOKEN": csrfToken
        },
        body: JSON.stringify({ name, email, password, about: about || "" })
    });

    // बाकीचा तुझा existing code इथेच ठेव.

    const responseText = await res.text();

let data = null;

if (responseText.trim() !== "") {
    try {
        data = JSON.parse(responseText);
    } catch (error) {
        throw new Error(
            `Server returned non-JSON response (HTTP ${res.status}): ${responseText.slice(0, 200)}`
        );
    }
}

if (!res.ok) {
    throw new Error(data?.message || `Registration failed (HTTP ${res.status})`);
}

if (!data) {
    throw new Error(
        `Registration API returned an empty response (HTTP ${res.status})`
    );
}
    // Save token & userId
    localStorage.setItem("token", data.token);
    localStorage.setItem("userId", data.userId);
    localStorage.setItem("email", data.email);
    localStorage.setItem("name", data.name);

    Blog.showSuccess("Account created 🎉");

    setTimeout(() => {
      window.location.href = "index.html";
    }, 1000);

  } catch (err) {
    Blog.showError(err.message);
    Blog.setButtonLoading("submitBtn", false, "Create Account");
  }
});