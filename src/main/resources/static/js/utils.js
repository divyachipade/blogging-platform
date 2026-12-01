
/**
 * utils.js — Shared utilities for Blog.io
 */

// ========================
// GLOBAL CONFIG
const API_BASE =
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1"
        ? "https://blogging-platform-production-11fe7488.up.railway.app"
        : window.location.origin;

// ========================
// TOAST NOTIFICATIONS
// ========================
function showToast(message, type = "info", duration = 3500) {
    let container = document.getElementById("toastContainer");

    if (!container) {
        container = document.createElement("div");
        container.id = "toastContainer";
        document.body.appendChild(container);
    }

    const icons = {
        success: "✅",
        error: "❌",
        warning: "⚠️",
        info: "ℹ️"
    };

    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;

    const icon = document.createElement("span");
    icon.className = "toast-icon";
    icon.textContent = icons[type] || "ℹ️";

    const body = document.createElement("span");
    body.className = "toast-body";
    body.textContent = message;

    const close = document.createElement("button");
    close.className = "toast-close";
    close.type = "button";
    close.textContent = "✕";
    close.onclick = () => toast.remove();

    toast.append(icon, body, close);
    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add("hiding");
        setTimeout(() => toast.remove(), 300);
    }, duration);
}

function showSuccess(msg) {
    showToast(msg, "success");
}

function showError(msg) {
    showToast(msg, "error");
}

function showWarning(msg) {
    showToast(msg, "warning");
}

// ========================
// FORM ERRORS
// ========================
function setFieldError(inputId, errorId, message) {
    const input = document.getElementById(inputId);
    const err = document.getElementById(errorId);

    if (input) input.classList.add("error");

    if (err) {
        err.textContent = message || err.textContent;
        err.classList.add("visible");
    }
}

function clearAllErrors(form) {
    if (!form) return;

    form.querySelectorAll(
        ".form-input, .form-textarea, .form-select"
    ).forEach(el => el.classList.remove("error"));

    form.querySelectorAll(".form-error")
        .forEach(el => el.classList.remove("visible"));
}

// ========================
// AUTH HELPERS
// ========================
function isLoggedIn() {
    return !!localStorage.getItem("userId");
}

function getToken() {
    return null;
}

function getUserId() {
    return localStorage.getItem("userId");
}

function getUserRole() {
    return localStorage.getItem("role") || "";
}

function isAdmin() {
    const role = getUserRole();
    return role === "ROLE_ADMIN" || role === "ADMIN";
}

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

// ========================
// BUTTON LOADING
// ========================
function setButtonLoading(btnId, loading, originalText) {
    const btn = document.getElementById(btnId);
    if (!btn) return;

    if (loading) {
        btn.disabled = true;
        btn.dataset.originalText = btn.innerHTML;
        btn.innerHTML = '<span class="spinner"></span>';
    } else {
        btn.disabled = false;
        btn.innerHTML =
            originalText || btn.dataset.originalText || "Submit";
    }
}

// ========================
// NAVBAR
// ========================
function setupNavbar() {
    const loggedIn = isLoggedIn();
    const admin = isAdmin();

    const loginLink = document.getElementById("loginLink");
    const registerLink = document.getElementById("registerLink");
    const logoutBtn = document.getElementById("logoutBtn");
    const adminLink = document.getElementById("adminLink");

    if (loginLink) {
        loginLink.classList.toggle("hidden", loggedIn);
    }

    if (registerLink) {
        registerLink.classList.toggle("hidden", loggedIn);
    }

    if (logoutBtn) {
        logoutBtn.classList.toggle("hidden", !loggedIn);
    }

    if (adminLink) {
        adminLink.classList.toggle("hidden", !admin);
    }

    if (logoutBtn) {
        logoutBtn.onclick = () => {
            localStorage.clear();
            showSuccess("Logged out successfully.");

            setTimeout(() => {
                window.location.href = "login.html";
            }, 900);
        };
    }
}

// ========================
// THEME
// ========================
function initTheme() {
    const toggle = document.getElementById("themeToggle");
    const html = document.documentElement;
    const saved = localStorage.getItem("theme") || "light";

    html.setAttribute("data-theme", saved);

    if (toggle) {
        toggle.textContent = saved === "dark" ? "🌙" : "☀️";

        toggle.onclick = () => {
            const next =
                html.getAttribute("data-theme") === "dark"
                    ? "light"
                    : "dark";

            html.setAttribute("data-theme", next);
            localStorage.setItem("theme", next);
            toggle.textContent = next === "dark" ? "🌙" : "☀️";
        };
    }
}

// ========================
// LIKE COUNT
// ========================
async function loadLikeCount(postId) {
    try {
        const response = await fetch(
            `${API_BASE}/api/posts/${postId}/likes`
        );

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const count = await response.json();
        const countElement =
            document.getElementById(`like-count-${postId}`);

        if (countElement) {
            countElement.textContent = count;
        }
    } catch (error) {
        console.error("Failed to load like count:", error);

        const countElement =
            document.getElementById(`like-count-${postId}`);

        if (countElement) {
            countElement.textContent = "—";
        }
    }
}

// ========================
// LIKE / UNLIKE
// ========================
async function togglePostLike(postId, button) {
    if (!isLoggedIn()) {
        showWarning("Please login to like a post.");
        window.location.href = "login.html";
        return;
    }

    const userId = getUserId();

    if (!userId) {
        showError("User ID not found. Please login again.");
        return;
    }


    const csrfToken = getCsrfToken();

if (!csrfToken) {
    showError("Security token missing. Please refresh the page.");
    return;
}

    if (button.disabled) return;

    const previousText = button.textContent;
    button.disabled = true;

    try {
        const response = await fetch(
            `${API_BASE}/api/posts/${postId}/like?userId=${encodeURIComponent(userId)}`,
            {
    method: "POST",
    credentials: "include",
    headers: {
       "X-XSRF-TOKEN": csrfToken
    }
}
        );


        


        const result = await response.json().catch(() => ({}));

        if (!response.ok) {
            throw new Error(
                result.message || `Request failed: ${response.status}`
            );
        }

        const message = result.message || "Like updated successfully";

        if (message.toLowerCase().includes("unliked")) {
            button.textContent = "♡ Like";
        } else {
            button.textContent = "♥ Liked";
        }

        showSuccess(message);
        await loadLikeCount(postId);

    } catch (error) {
        console.error("Like request failed:", error);
        button.textContent = previousText;
        showError(error.message || "Failed to update like.");
    } finally {
        button.disabled = false;
    }
}

// ========================
// BLOG CARD
// ========================
function createBlogCard(post) {
    const author = post.user?.name || "Anonymous";
    const category = post.category?.categoryTitle || "";
    const excerpt = post.content
        ? post.content.substring(0, 130)
        : "";

    const postId = Number(post.postId);

    const dateStr = post.addedDate
        ? new Date(post.addedDate).toLocaleDateString("en-IN")
        : "";

    const imageUrl =
        post.imageName && post.imageName !== "default.png"
            ? `${API_BASE}/api/post/image/${encodeURIComponent(post.imageName)}`
            : "";

    // Load the count after the card has been added to the page.
    setTimeout(() => loadLikeCount(postId), 0);

    return `
        <article class="card">
            ${
                imageUrl
                    ? `<img src="${imageUrl}" class="card-image" alt="Blog image">`
                    : ""
            }

            ${
                category
                    ? `<span class="badge">${escapeHtml(category)}</span>`
                    : ""
            }

            <h3>${escapeHtml(post.title)}</h3>

            <p>
                ${escapeHtml(excerpt)}${excerpt.length >= 130 ? "…" : ""}
            </p>

            <div class="card-footer">
                <div>
                    <strong>${escapeHtml(author)}</strong>
                    ${dateStr ? `<p>${dateStr}</p>` : ""}
                </div>

                <a
                    href="view.html?id=${postId}"
                    class="btn btn-primary btn-sm">
                    Read →
                </a>
            </div>

            <div class="like-section">
                <button
                    type="button"
                    class="btn btn-sm"
                    onclick="togglePostLike(${postId}, this)">
                    ♡ Like
                </button>

                <span>
                    Likes:
                    <strong id="like-count-${postId}">…</strong>
                </span>
            </div>
        </article>
    `;
}

// ========================
// EMPTY STATE
// ========================
function renderEmptyState(
    containerId,
    icon,
    title,
    message,
    action
) {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = `
        <div class="empty-state">
            <div class="empty-icon">${icon}</div>
            <h3>${escapeHtml(title)}</h3>
            <p>${escapeHtml(message)}</p>
            ${
                action
                    ? `<a href="${escapeHtml(action.href)}" class="btn btn-primary">${escapeHtml(action.label)}</a>`
                    : ""
            }
        </div>
    `;
}

// ========================
// HTML ESCAPING
// ========================
function escapeHtml(str) {
    if (str === null || str === undefined) return "";

    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

// ========================
// AUTO INIT
// ========================
window.addEventListener("DOMContentLoaded", () => {
    initTheme();
    setupNavbar();
});

// ========================
// EXPORT
// ========================
window.BlogUtils = {
    getCsrfToken,
    API_BASE,
    createBlogCard,
    renderEmptyState,
    showToast,
    showSuccess,
    showError,
    showWarning,
    setFieldError,
    clearAllErrors,
    isLoggedIn,
    getToken,
    getUserId,
    getUserRole,
    isAdmin,
    setButtonLoading,
    setupNavbar,
    initTheme,
    escapeHtml,
    loadLikeCount,
    togglePostLike
};
