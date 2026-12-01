/**
 * index.js — Home page: load and search latest blogs
 */

const Blog = window.BlogUtils; // ✅ use the shared utils

let allBlogsData = []; // ← declare globally

async function loadBlogs() {
  const container = document.getElementById("latestBlogsContainer");
  if (!container) return;

  container.innerHTML = "Loading...";

  try {
    const res = await fetch(`${Blog.API_BASE}/api/posts?pageNumber=0&pageSize=12&sortBy=postId&sortDir=desc`);
    if (!res.ok) throw new Error("Failed to fetch blogs");

    const data = await res.json();
    const blogs = data.content || (Array.isArray(data) ? data : []);
    allBlogsData = blogs; // store globally

    renderBlogs(blogs);

  } catch (err) {
    console.error("Error loading blogs:", err);
    container.innerHTML = `
      <div class="empty-state" style="grid-column:1/-1;">
        <div class="empty-icon">⚠️</div>
        <h3>Could not load stories</h3>
        <p>Make sure the backend server is running at localhost:8080.</p>
      </div>`;
  }
}

function renderBlogs(blogs) {
  const container = document.getElementById("latestBlogsContainer");
  if (!container) return;

  container.innerHTML = "";

  if (!blogs || blogs.length === 0) {
    Blog.renderEmptyState(
      "latestBlogsContainer",
      "📝",
      "No stories yet",
      "Be the first to publish something!",
      { href: "create.html", label: "Write a Post" }
    );
    return;
  }

  let html = "";
  blogs.forEach(post => {
    html += Blog.createBlogCard(post);
  });
  container.innerHTML = html;
}

function setupSearch() {
  const input = document.getElementById("searchInput");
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

window.addEventListener("DOMContentLoaded", () => {
  loadBlogs();
  setupSearch();
});