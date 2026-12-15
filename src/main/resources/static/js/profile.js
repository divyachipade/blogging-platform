var PROFILE_API_BASE = window.BlogUtils.API_BASE;

// ---------------- AUTH ----------------

function getCurrentUserId() {
    return window.BlogUtils.getUserId();
}
function getAuthHeaders() {
    return {
        "Content-Type": "application/json"
    };
}

function handleUnauthorized() {
    // Remove only authentication-related entries.
    // Do not clear unrelated localStorage data.
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    localStorage.removeItem("name");
    localStorage.removeItem("email");

    window.location.href = "login.html";
}

// ---------------- INITIALIZE ----------------

document.addEventListener("DOMContentLoaded", async () => {
    if (
        !window.BlogUtils ||
        !window.BlogUtils.isLoggedIn() ||
        !getCurrentUserId()
    ) {
        window.location.href = "login.html";
        return;
    }

    initPhotoUpload();
    initModalCloseOutside();

    await Promise.all([
        loadProfile(),
        loadMyBlogs()
    ]);
});

// ---------------- LOAD PROFILE ----------------

async function loadProfile() {
    const userId = getCurrentUserId();

    const nameEl = document.getElementById("userName");
    const emailEl = document.getElementById("userEmail");
    const aboutEl = document.getElementById("userAbout");
    const avatar = document.getElementById("profileImage");

    try {
        const response = await fetch(
            `${API_BASE}/api/users/${userId}`,
           {
    method: "GET",
    credentials: "include",
    headers: getAuthHeaders()
}
        );

        if (response.status === 401) {
            handleUnauthorized();
            return;
        }

        if (!response.ok) {
            throw new Error(
                `Profile API failed with status ${response.status}`
            );
        }

        const user = await response.json();

        // User.java contains name, email and about.
        if (nameEl) {
            nameEl.textContent = user.name || "User";
        }

        if (emailEl) {
            emailEl.textContent = user.email || "";
        }

        if (aboutEl) {
            aboutEl.textContent = user.about || "";
        }

        localStorage.setItem("name", user.name || "User");
        localStorage.setItem("email", user.email || "");

        // Use a locally selected preview if one exists.
        const savedPhoto = localStorage.getItem("profilePhoto");

        if (avatar) {
            avatar.src = savedPhoto ||
                `https://ui-avatars.com/api/?name=${
                    encodeURIComponent(user.name || "User")
                }&background=6366f1&color=fff&size=110`;
        }

        // Display member date only if the API actually provides it.
        const memberSinceEl = document.getElementById("memberSince");
        const joinedDate =
            user.createdDate || user.createdAt || user.joinDate;

        if (memberSinceEl && joinedDate) {
            const date = new Date(joinedDate);

            if (!Number.isNaN(date.getTime())) {
                memberSinceEl.textContent =
                    date.toLocaleDateString("en-IN", {
                        month: "short",
                        year: "numeric"
                    });
            }
        }

    } catch (error) {
        console.error("Load profile error:", error);

        if (nameEl) {
            nameEl.textContent = "Unable to load profile";
        }

        if (emailEl) {
            emailEl.textContent = "Please refresh and try again.";
        }

        if (aboutEl) {
            aboutEl.textContent = "";
        }

        window.BlogUtils.showError(
            "Could not load your profile. Check the browser Console and Network tabs."
        );
    }
}

// ---------------- LOAD MY ARTICLES ----------------

async function loadMyBlogs() {
    const userId = getCurrentUserId();

    const container = document.getElementById("myBlogsList");
    const totalBlogsEl = document.getElementById("totalBlogs");

    if (!container) return;

    container.innerHTML = "<p>Loading your articles...</p>";

    try {
        const response = await fetch(
            `${API_BASE}/api/users/${userId}/posts`,
            {
    method: "GET",
    credentials: "include",
    headers: getAuthHeaders()
}
        );

        if (response.status === 401) {
            handleUnauthorized();
            return;
        }

        if (!response.ok) {
            throw new Error(
                `Posts API failed with status ${response.status}`
            );
        }

        const posts = await response.json();

        if (!Array.isArray(posts)) {
            throw new Error("Unexpected response from posts API.");
        }

        if (totalBlogsEl) {
            totalBlogsEl.textContent = posts.length;
        }

        container.innerHTML = "";

        if (posts.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">✍️</div>
                    <h3>No posts yet</h3>
                    <p>You haven't written anything yet.</p>
                    <a href="create.html" class="btn btn-primary">
                        Write a Post
                    </a>
                </div>
            `;
            return;
        }

        posts.forEach(post => {
            const card = document.createElement("article");
            card.className = "card";

            const title = document.createElement("h3");
            title.textContent = post.title || "Untitled";

            const content = document.createElement("p");
            const excerpt = post.content || "";
            content.textContent =
                excerpt.substring(0, 100) +
                (excerpt.length > 100 ? "…" : "");

            const categoryName =
                post.category?.categoryTitle || "";

            if (categoryName) {
                const badge = document.createElement("span");
                badge.className = "badge";
                badge.textContent = categoryName;
                card.appendChild(badge);
            }

            card.appendChild(title);
            card.appendChild(content);

            if (post.addedDate) {
                const date = new Date(post.addedDate);
                const dateEl = document.createElement("p");
                dateEl.className = "text-muted";

                dateEl.textContent = Number.isNaN(date.getTime())
                    ? ""
                    : date.toLocaleDateString("en-IN");

                card.appendChild(dateEl);
            }

            const actions = document.createElement("div");
            actions.style.display = "flex";
            actions.style.gap = "0.5rem";

            const readLink = document.createElement("a");
            readLink.href =
                `view.html?id=${encodeURIComponent(post.postId)}`;
            readLink.className = "btn btn-outline btn-sm";
            readLink.textContent = "Read";

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.className = "btn btn-danger btn-sm";
            deleteButton.textContent = "Delete";

            deleteButton.addEventListener("click", () => {
                deletePost(post.postId);
            });
			
			const editLink = document.createElement("a");
			editLink.href = `create.html?edit=${encodeURIComponent(post.postId)}`;
			editLink.className = "btn btn-primary btn-sm";
			editLink.textContent = "Edit";

            actions.append(readLink, editLink, deleteButton);
            card.appendChild(actions);
            container.appendChild(card);
        });

    } catch (error) {
        console.error("Load articles error:", error);

        container.innerHTML = `
            <div class="empty-state">
                <h3>Unable to load articles</h3>
                <p>${escapeText(error.message)}</p>
            </div>
        `;

        window.BlogUtils.showError("Failed to load your articles.");
    }
}

// Escape text before inserting an error message into HTML.
function escapeText(value) {
    const element = document.createElement("span");
    element.textContent = String(value || "");
    return element.innerHTML;
}

// ---------------- DELETE POST ----------------

async function deletePost(postId) {
    if (!postId) {
        window.BlogUtils.showError("Invalid post ID.");
        return;
    }

    if (!confirm("Are you sure you want to delete this post?")) {
        return;
    }

    try {
        const response = await fetch(
            `${API_BASE}/api/posts/${postId}`,
           {
    method: "DELETE",
    credentials: "include",
    headers: {
        ...getAuthHeaders(),
        "X-XSRF-TOKEN": window.BlogUtils.getCsrfToken()
    }
}
        );

        if (response.status === 401) {
            handleUnauthorized();
            return;
        }

        if (!response.ok) {
            throw new Error(
                `Delete failed with status ${response.status}`
            );
        }

        window.BlogUtils.showSuccess("Post deleted successfully.");
        await loadMyBlogs();

    } catch (error) {
        console.error("Delete post error:", error);
        window.BlogUtils.showError(error.message);
    }
}

// ---------------- OPEN EDIT MODAL ----------------

function openEditModal() {
    document.getElementById("editName").value =
        document.getElementById("userName")?.textContent || "";

    document.getElementById("editEmail").value =
        document.getElementById("userEmail")?.textContent || "";

    document.getElementById("editAbout").value =
        document.getElementById("userAbout")?.textContent || "";

    document.getElementById("editPassword").value = "";

    const photoInput = document.getElementById("editPhoto");

    if (photoInput) {
        photoInput.value = "";
    }

    const modal = document.getElementById("editModal");

    if (modal) {
        modal.style.display = "flex";
    }
}

function closeEditModal() {
    const modal = document.getElementById("editModal");

    if (modal) {
        modal.style.display = "none";
    }
}

// ---------------- SAVE PROFILE ----------------

async function saveProfile() {
    const userId = getCurrentUserId();

    const name = document.getElementById("editName").value.trim();
    const email = document.getElementById("editEmail").value.trim();
    const about = document.getElementById("editAbout").value.trim();
    const password = document.getElementById("editPassword").value;

    if (name.length < 4) {
        window.BlogUtils.showError(
            "Name must be at least 4 characters."
        );
        return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        window.BlogUtils.showError("Enter a valid email address.");
        return;
    }

    const body = { name, email, about };

    if (password.trim()) {
        body.password = password;
    }

    const saveButton = document.getElementById("saveProfileBtn");

    try {
        if (saveButton) {
            saveButton.disabled = true;
            saveButton.textContent = "Saving...";
        }

        const response = await fetch(
            `${API_BASE}/api/users/${userId}`,
           {
    method: "PUT",
    credentials: "include",
    headers: {
        ...getAuthHeaders(),
        "X-XSRF-TOKEN": window.BlogUtils.getCsrfToken()
    },
    body: JSON.stringify(body)
}
        );

        if (response.status === 401) {
            handleUnauthorized();
            return;
        }

        if (!response.ok) {
            const message = await response.text();

            throw new Error(
                message || `Profile update failed (${response.status})`
            );
        }

        const updated = await response.json();

        localStorage.setItem("name", updated.name || name);
        localStorage.setItem("email", updated.email || email);

        window.BlogUtils.showSuccess("Profile updated successfully.");

        closeEditModal();
        await loadProfile();

    } catch (error) {
        console.error("Save profile error:", error);
        window.BlogUtils.showError(error.message);

    } finally {
        if (saveButton) {
            saveButton.disabled = false;
            saveButton.textContent = "Save Changes";
        }
    }
}

// ---------------- PHOTO PREVIEW ----------------

function initPhotoUpload() {
    const photoInput = document.getElementById("editPhoto");

    if (!photoInput) return;

    photoInput.addEventListener("change", function () {
        const file = this.files?.[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            window.BlogUtils.showError("Please select an image file.");
            this.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            window.BlogUtils.showError(
                "Profile photo must be smaller than 5 MB."
            );
            this.value = "";
            return;
        }

        const reader = new FileReader();

        reader.onload = event => {
            const avatar = document.getElementById("profileImage");

            if (avatar && typeof event.target.result === "string") {
                avatar.src = event.target.result;
                localStorage.setItem(
                    "profilePhoto",
                    event.target.result
                );
            }
        };

        reader.onerror = () => {
            window.BlogUtils.showError("Unable to read the selected photo.");
        };

        reader.readAsDataURL(file);
    });
}

// ---------------- CLOSE MODAL OUTSIDE ----------------

function initModalCloseOutside() {
    const modal = document.getElementById("editModal");

    if (!modal) return;

    window.addEventListener("click", event => {
        if (event.target === modal) {
            closeEditModal();
        }
    });
}

// ---------------- GLOBAL FUNCTIONS ----------------

window.deletePost = deletePost;
window.saveProfile = saveProfile;
window.openEditModal = openEditModal;
window.closeEditModal = closeEditModal;

