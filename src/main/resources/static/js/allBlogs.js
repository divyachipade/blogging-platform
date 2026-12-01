/**
 * allBlogs.js — All blogs listing with search
 */

const Blog = window.BlogUtils; // Use the global utils

let allBlogsData = []; // Store blogs globally for search/filter

async function loadAllBlogs() {
    const container = document.getElementById("allBlogsContainer");
    if (!container) return;

    container.innerHTML = "Loading...";

    try {
        // Fetch blogs from backend
        const res = await fetch(`${Blog.API_BASE}/api/posts?pageNumber=0&pageSize=50&sortBy=postId&sortDir=desc`);

        if (!res.ok) throw new Error(`Failed to fetch blogs. Status: ${res.status}`);

        const data = await res.json();
        const blogs = data.content || [];
        allBlogsData = blogs; // store globally

        container.innerHTML = "";

        // Show empty state if no blogs
        if (blogs.length === 0) {
            Blog.renderEmptyState(
                "allBlogsContainer",
                "📝",
                "No stories yet",
                "Be the first to publish!",
                { href: "create.html", label: "Write a Post" }
            );
            return;
        }

        // Build HTML in one go (more efficient)
        let html = '';
        blogs.forEach(post => {
            html += Blog.createBlogCard(post);
        });
        container.innerHTML = html;

    } catch (err) {
        console.error("Error loading blogs:", err);
        Blog.renderEmptyState(
            "allBlogsContainer",
            "⚠️",
            "Failed to load",
            "Is backend running?",
            null
        );
    }
}

// Optional: add search/filter
function setupBlogSearch(inputId = "searchInput") {
    const input = document.getElementById(inputId);
    if (!input) return;

    input.addEventListener("input", (e) => {
        const kw = e.target.value.toLowerCase();
        const filtered = allBlogsData.filter(p =>
            p.title?.toLowerCase().includes(kw) ||
            p.user?.name?.toLowerCase().includes(kw) ||
            p.category?.categoryTitle?.toLowerCase().includes(kw)
        );
        renderBlogs(filtered);
    });
}

function renderBlogs(blogs) {
    const container = document.getElementById("allBlogsContainer");
    if (!container) return;

    container.innerHTML = "";

    if (!blogs || blogs.length === 0) {
        Blog.renderEmptyState(
            "allBlogsContainer",
            "📝",
            "No stories found",
            "Try adjusting your search.",
            null
        );
        return;
    }

    let html = '';
    blogs.forEach(post => {
        html += Blog.createBlogCard(post);
    });
    container.innerHTML = html;
}

// Initialize on DOM ready
window.addEventListener("DOMContentLoaded", () => {
    loadAllBlogs();
    setupBlogSearch();
});