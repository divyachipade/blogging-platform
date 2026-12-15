
/**
 * view.js
 * Handles single blog post, comments, likes and character counter.
 */

const Blog = window.BlogUtils;

const params = new URLSearchParams(window.location.search);
const POST_ID = params.get("id");

// ========================
// INITIALIZE PAGE
// ========================
window.addEventListener("DOMContentLoaded", async () => {
    const skeleton = document.getElementById("skeleton");

    if (!POST_ID) {
        if (skeleton) {
            skeleton.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">😕</div>
                    <h3>Post not found</h3>
                    <p>No post ID was provided.</p>
                    <a href="allBlogs.html" class="btn btn-primary">
                        Browse all stories
                    </a>
                </div>
            `;
        }
        return;
    }

    setupCommentCounter();

    await loadPost();
    await loadComments();
});

// ========================
// COMMENT CHARACTER COUNTER
// ========================
function setupCommentCounter() {
    const input = document.getElementById("commentInput");
    const counter = document.getElementById("commentCharCount");
    const errorElement = document.getElementById("commentError");

    if (!input) return;

    const updateCount = () => {
        if (counter) {
            counter.textContent = `${input.value.length} / 2000`;
        }

        if (errorElement && input.value.trim()) {
            errorElement.style.display = "none";
        }
    };

    input.maxLength = 2000;
    input.addEventListener("input", updateCount);
    updateCount();
}

// ========================
// LOAD SINGLE BLOG POST
// ========================
async function loadPost() {
    try {
        const res = await fetch(
            `${Blog.API_BASE}/api/posts/${encodeURIComponent(POST_ID)}`
        );

        if (!res.ok) {
            if (res.status === 404) {
                throw new Error("Post not found.");
            }

            throw new Error(`Failed to load post. HTTP ${res.status}`);
        }

        const post = await res.json();

        document.title = `${post.title || "Blog"} — Blogging Platform`;

        const likeCountElement = document.getElementById("like-count");

        if (likeCountElement) {
            likeCountElement.textContent = post.likeCount ?? 0;
        }

        const author =
            post.user?.name ||
            post.user?.userName ||
            post.username ||
            "Anonymous";

        const category = post.category?.categoryTitle || "";

        const dateStr = post.addedDate
            ? new Date(post.addedDate).toLocaleDateString("en-IN", {
                year: "numeric",
                month: "long",
                day: "numeric"
            })
            : "";

        const initials = Blog.escapeHtml(
            author.charAt(0).toUpperCase()
        );

        const hasImage =
            post.imageName &&
            post.imageName !== "default.png";

        const imageUrl = hasImage
            ? `${Blog.API_BASE}/api/post/image/${encodeURIComponent(post.imageName)}`
            : "";

        const article = document.getElementById("postArticle");

        if (!article) return;

        article.innerHTML = `
            <div class="post-hero">
                ${
                    category
                        ? `<span class="badge">${Blog.escapeHtml(category)}</span>`
                        : ""
                }

                <h1>${Blog.escapeHtml(post.title || "Untitled")}</h1>

                <div class="post-meta">
                    <div class="avatar">${initials}</div>
                    <span>
                        <strong>${Blog.escapeHtml(author)}</strong>
                    </span>
                    ${dateStr ? `<span>• ${dateStr}</span>` : ""}
                </div>
            </div>

            ${
                imageUrl
                    ? `
                        <img
                            src="${imageUrl}"
                            alt="${Blog.escapeHtml(post.title || "Blog image")}"
                            class="post-cover"
                            onerror="this.style.display='none'"
                        />
                    `
                    : ""
            }


			<div class="post-body">
			    ${
			        post.content
			            ? formatPostContent(post.content)
			            : ""
			    }
			</div>


            <div style="
                margin-top:2rem;
                padding-top:1.5rem;
                border-top:1px solid var(--border);
            ">
                <a href="allBlogs.html" class="btn btn-outline btn-sm">
                    ← Back to all stories
                </a>
            </div>
        `;

        document.getElementById("skeleton")?.classList.add("hidden");
        article.classList.remove("hidden");

        document.getElementById("commentsSection")?.classList.remove("hidden");

        if (Blog.isLoggedIn()) {
            document.getElementById("commentForm")?.classList.remove("hidden");
            document.getElementById("loginPrompt")?.classList.add("hidden");
        } else {
            document.getElementById("commentForm")?.classList.add("hidden");
            document.getElementById("loginPrompt")?.classList.remove("hidden");
        }

        await refreshLikeCount();

    } catch (err) {
        console.error("Load post error:", err);

        const skeleton = document.getElementById("skeleton");

        if (skeleton) {
            skeleton.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">😕</div>
                    <h3>${Blog.escapeHtml(err.message || "Unable to load post.")}</h3>
                    <a href="allBlogs.html"
                       class="btn btn-primary"
                       style="margin-top:1rem;">
                        Browse all stories
                    </a>
                </div>
            `;
        }
    }
}


function formatPostContent(content) {

    const headings = [
        "INTRODUCTION",
        "WHAT IS VADA PAV?",
        "INGREDIENTS OF VADA PAV",
        "HOW IS VADA PAV PREPARED?",
        "WHY IS VADA PAV SO POPULAR?",
        "VADA PAV AND MUMBAI CULTURE",
        "CONCLUSION"
    ];

    const headingPattern = new RegExp(
        "(" + headings.map(h =>
            h.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
        ).join("|") + ")",
        "gi"
    );

    const parts = String(content)
        .replace(/\r\n?/g, "\n")
        .split(headingPattern);

    return parts.map(part => {

        const text = part.trim();

        if (!text) return "";

        const isHeading = headings.some(
            heading => heading.toLowerCase() === text.toLowerCase()
        );

        if (isHeading) {
            return `<h2>${Blog.escapeHtml(text)}</h2>`;
        }

        return text.split(/\n+/)
            .map(paragraph => paragraph.trim())
            .filter(Boolean)
            .map(paragraph =>
                `<p>${Blog.escapeHtml(paragraph)}</p>`
            )
            .join("");

    }).join("");
}


// ========================
// REFRESH LIKE COUNT
// ========================
async function refreshLikeCount() {
    const countElement = document.getElementById("like-count");

    if (!countElement) return;

    try {
        const res = await fetch(
            `${Blog.API_BASE}/api/posts/${encodeURIComponent(POST_ID)}/likes`
        );

        if (!res.ok) {
            console.warn("Could not refresh like count:", res.status);
            return;
        }

        const data = await res.json();

        if (typeof data === "number") {
            countElement.textContent = data;
        } else if (typeof data?.likeCount === "number") {
            countElement.textContent = data.likeCount;
        } else if (typeof data?.count === "number") {
            countElement.textContent = data.count;
        }
    } catch (err) {
        console.error("Like count error:", err);
    }
}

// ========================
// LOAD COMMENTS
// ========================
async function loadComments() {
    const list = document.getElementById("commentsList");
    const countElement = document.getElementById("commentsCount");

    if (!list) return;

    list.setAttribute("aria-live", "polite");

    try {
        const res = await fetch(
            `${Blog.API_BASE}/api/posts/${encodeURIComponent(POST_ID)}/comments`
        );

        if (!res.ok) {
            throw new Error(`HTTP ${res.status}`);
        }

        const comments = await res.json();

        if (!Array.isArray(comments)) {
            throw new Error("Unexpected comments response.");
        }

        list.replaceChildren();

        if (countElement) {
            countElement.textContent =
                `${comments.length} ${comments.length === 1 ? "Comment" : "Comments"}`;
        }

        if (comments.length === 0) {
            const empty = document.createElement("p");
            empty.className = "comments-empty";
            empty.textContent =
                "No comments yet. Be the first to share your thoughts!";

            list.appendChild(empty);
            return;
        }

        comments.forEach(comment => {
            const card = document.createElement("article");
            card.className = "comment-card";

            // Uses username fields when the backend provides them.
            const author = String(
                comment.userName ||
                comment.username ||
                comment.user?.userName ||
                comment.user?.name ||
                comment.user?.username ||
                "User"
            ).trim() || "User";

            const header = document.createElement("div");
            header.className = "comment-header";

            const avatar = document.createElement("div");
            avatar.className = "comment-avatar";
            avatar.textContent = author.charAt(0).toUpperCase();

            const name = document.createElement("span");
            name.className = "comment-author";
            name.textContent = author;

            const content = document.createElement("p");
            content.className = "comment-text";
            content.textContent = comment.content || "";

            header.append(avatar, name);
            card.append(header, content);
            list.appendChild(card);
        });

    } catch (err) {
        console.error("Failed to load comments:", err);

        if (countElement) {
            countElement.textContent = "Comments";
        }

        const message = document.createElement("p");
        message.className = "comments-empty";
        message.textContent =
            "Comments could not be loaded. Please try again.";

        list.replaceChildren(message);
    }
}

// ========================
// POST A COMMENT
// ========================
async function submitComment() {
    const input = document.getElementById("commentInput");
    const errorElement = document.getElementById("commentError");
    const button = document.getElementById("submitCommentBtn");

    if (!input) return;

    if (button?.disabled) return;

    const content = input.value.trim();

    if (!content) {
        if (errorElement) {
            errorElement.textContent = "Please enter a comment.";
            errorElement.style.display = "block";
        }

        input.focus();
        return;
    }

    if (content.length > 2000) {
        if (errorElement) {
            errorElement.textContent =
                "Comment cannot exceed 2000 characters.";
            errorElement.style.display = "block";
        }
        return;
    }

    if (errorElement) {
        errorElement.style.display = "none";
    }

   const userId = Blog.getUserId();
const csrfToken = Blog.getCsrfToken();

if (!Blog.isLoggedIn() || !userId) {
    Blog.showError("Please login first.");
    return;
}

if (!csrfToken) {
    Blog.showError("Security token missing. Please refresh the page.");
    return;
}

    const originalButtonText = button
        ? button.textContent
        : "Post Comment";

    if (button) {
        button.disabled = true;
        button.textContent = "Posting...";
    }

    try {
        const res = await fetch(
            `${Blog.API_BASE}/api/posts/${encodeURIComponent(POST_ID)}/comments`,
            {
    method: "POST",
    credentials: "include",
    headers: {
        "Content-Type": "application/json",
        "X-XSRF-TOKEN": csrfToken
    },
    body: JSON.stringify({
        userId: userId,
        content: content
    })
}
        );

        if (!res.ok) {
            const data = await res.json().catch(() => ({}));

            throw new Error(
                data.message ||
                `Failed to post comment. HTTP ${res.status}`
            );
        }

        input.value = "";

        const counter = document.getElementById("commentCharCount");
        if (counter) {
            counter.textContent = "0 / 2000";
        }

        // Reload comments immediately after a successful POST.
        await loadComments();

        Blog.showSuccess("Comment posted successfully 🎉");

    } catch (err) {
        console.error("Comment error:", err);

        Blog.showError(
            err.message || "Unable to post comment. Please try again."
        );
    } finally {
        if (button) {
            button.disabled = false;
            button.textContent = originalButtonText;
        }
    }
}

window.submitComment = submitComment;

// ========================
// LIKE / UNLIKE POST
// ========================
async function likeBlog() {
  const userId = Blog.getUserId();
const csrfToken = Blog.getCsrfToken();
const button = document.getElementById("likeBtn");

if (!Blog.isLoggedIn() || !userId) {
    Blog.showWarning("Please login to like this post.");
    window.location.href = "login.html";
    return;
}

if (!csrfToken) {
    Blog.showError("Security token missing. Please refresh the page.");
    return;
}

    if (button?.disabled) return;

    if (button) button.disabled = true;

    try {
        const res = await fetch(
            `${Blog.API_BASE}/api/posts/${encodeURIComponent(POST_ID)}/like?userId=${encodeURIComponent(userId)}`,
            {
    method: "POST",
    credentials: "include",
    headers: {
        "X-XSRF-TOKEN": csrfToken
    }
}
        );

        const data = await res.json().catch(() => ({}));

        if (!res.ok) {
            throw new Error(
                data.message ||
                `Failed to update like. HTTP ${res.status}`
            );
        }

        const message = data.message || "Like updated successfully ❤️";
        const lowerMessage = message.toLowerCase();

        if (
            button &&
            (lowerMessage.includes("unliked") ||
             lowerMessage.includes("unlike"))
        ) {
            button.innerHTML =
                '❤️ Like (<span id="like-count">0</span>)';
        } else if (
            button &&
            (lowerMessage.includes("liked") ||
             lowerMessage.includes("like"))
        ) {
            button.innerHTML =
                '💗 Liked (<span id="like-count">0</span>)';
        }

        await refreshLikeCount();

        Blog.showSuccess(message);

    } catch (err) {
        console.error("Like error:", err);

        Blog.showError(
            err.message || "Unable to update like."
        );
    } finally {
        if (button) button.disabled = false;
    }
}

window.likeBlog = likeBlog;
