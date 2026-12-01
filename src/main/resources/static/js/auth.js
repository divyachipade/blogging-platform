// ===== LOGIN =====
document.getElementById("loginForm")?.addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();
  const message = document.getElementById("message");

  message.textContent = "Logging in...";

  try {

    const res = await fetch(`${API_BASE}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(text || "Login failed");
    }

    const data = await res.json();

    localStorage.setItem("token", data.token);

    // decode JWT
    const payload = JSON.parse(atob(data.token.split(".")[1]));

    console.log("JWT:", payload);

    // ⚠️ backend only gives email in sub
    localStorage.setItem("userEmail", payload.sub);
    localStorage.setItem("role", payload.roles?.[0] || "USER");

    message.textContent = "Login successful 🎉";

    setTimeout(() => window.location.href = "profile.html", 800);

  } catch (err) {
    message.textContent = err.message;
  }
});

// ===== HELPERS =====
function getToken() {
  return localStorage.getItem("token");
}

function logout() {
  localStorage.clear();
  window.location.href = "login.html";
}