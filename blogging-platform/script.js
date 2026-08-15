let posts = JSON.parse(localStorage.getItem("blogPosts")) || [];

function saveToStorage() {
    localStorage.setItem("blogPosts", JSON.stringify(posts));
}


// Navigation

function hideAllSections() {
    document.getElementById("homeSection").classList.add("hidden");
    document.getElementById("dashboardSection").classList.add("hidden");
    document.getElementById("editorSection").classList.add("hidden");
}

function showHome() {
    hideAllSections();
    document.getElementById("homeSection").classList.remove("hidden");

    displayPublishedPosts();
}

function showDashboard() {
    hideAllSections();
    document.getElementById("dashboardSection").classList.remove("hidden");

    displayDashboard();
}


// Editor

function openEditor() {
    hideAllSections();

    document.getElementById("editorSection").classList.remove("hidden");

    document.getElementById("editorTitle").textContent =
        "Create New Post";

    document.getElementById("postForm").reset();
    document.getElementById("postId").value = "";
}


// Save post

function savePost(publishStatus) {

    const id = document.getElementById("postId").value;

    const title = document.getElementById("title").value.trim();
    const author = document.getElementById("author").value.trim();
    const category = document.getElementById("category").value;
    const content = document.getElementById("content").value.trim();

    if (!title || !author || !content) {
        alert("Please fill in all required fields.");
        return;
    }

    if (id) {

        const post = posts.find(p => p.id == id);

        if (post) {
            post.title = title;
            post.author = author;
            post.category = category;
            post.content = content;
            post.published = publishStatus;
            post.updatedAt = new Date().toISOString();
        }

    } else {

        const newPost = {
            id: Date.now(),
            title: title,
            author: author,
            category: category,
            content: content,
            published: publishStatus,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        posts.unshift(newPost);
    }

    saveToStorage();

    alert(
        publishStatus
            ? "Post published successfully!"
            : "Post saved as draft!"
    );

    showDashboard();
}


// Display published posts

function displayPublishedPosts() {

    const container = document.getElementById("publishedPosts");

    const searchTerm =
        document.getElementById("searchInput").value.toLowerCase();

    const publishedPosts = posts.filter(post =>
        post.published &&
        (
            post.title.toLowerCase().includes(searchTerm) ||
            post.content.toLowerCase().includes(searchTerm) ||
            post.category.toLowerCase().includes(searchTerm)
        )
    );

    if (publishedPosts.length === 0) {

        container.innerHTML = `
            <div class="post-card">
                <h3>No posts found</h3>
                <p>There are currently no published posts.</p>
            </div>
        `;

        return;
    }

    container.innerHTML = publishedPosts.map(post => {

        const date = new Date(post.createdAt).toLocaleDateString();

        return `
            <article class="post-card">

                <span class="category">
                    ${escapeHTML(post.category)}
                </span>

                <h3>
                    ${escapeHTML(post.title)}
                </h3>

                <div class="post-meta">
                    By ${escapeHTML(post.author)} · ${date}
                </div>

                <p class="post-content">
                    ${escapeHTML(
                        post.content.substring(0, 180)
                    )}
                    ${post.content.length > 180 ? "..." : ""}
                </p>

            </article>
        `;

    }).join("");
}


// Dashboard

function displayDashboard() {

    const container = document.getElementById("dashboardPosts");

    const published = posts.filter(post => post.published).length;
    const drafts = posts.filter(post => !post.published).length;

    document.getElementById("totalPosts").textContent = posts.length;
    document.getElementById("publishedCount").textContent = published;
    document.getElementById("draftCount").textContent = drafts;

    if (posts.length === 0) {

        container.innerHTML = `
            <div class="post-card">
                <h3>No posts yet</h3>
                <p>Create your first blog post.</p>
            </div>
        `;

        return;
    }

    container.innerHTML = posts.map(post => {

        const date = new Date(post.updatedAt).toLocaleDateString();

        return `
            <div class="dashboard-post">

                <div class="dashboard-post-info">

                    <h3>
                        ${escapeHTML(post.title)}
                    </h3>

                    <p>
                        ${escapeHTML(post.author)}
                        · ${escapeHTML(post.category)}
                        · ${date}
                    </p>

                    <span class="status ${
                        post.published
                            ? "published"
                            : "draft"
                    }">
                        ${
                            post.published
                                ? "Published"
                                : "Draft"
                        }
                    </span>

                </div>

                <div class="dashboard-actions">

                    <button
                        class="edit-btn"
                        onclick="editPost(${post.id})">
                        Edit
                    </button>

                    <button
                        class="unpublish-btn"
                        onclick="togglePublish(${post.id})">
                        ${
                            post.published
                                ? "Unpublish"
                                : "Publish"
                        }
                    </button>

                    <button
                        class="delete-btn"
                        onclick="deletePost(${post.id})">
                        Delete
                    </button>

                </div>

            </div>
        `;

    }).join("");
}


// Edit

function editPost(id) {

    const post = posts.find(p => p.id === id);

    if (!post) return;

    hideAllSections();

    document.getElementById("editorSection")
        .classList.remove("hidden");

    document.getElementById("editorTitle")
        .textContent = "Edit Post";

    document.getElementById("postId").value = post.id;
    document.getElementById("title").value = post.title;
    document.getElementById("author").value = post.author;
    document.getElementById("category").value = post.category;
    document.getElementById("content").value = post.content;
}


// Publish / Unpublish

function togglePublish(id) {

    const post = posts.find(p => p.id === id);

    if (!post) return;

    post.published = !post.published;
    post.updatedAt = new Date().toISOString();

    saveToStorage();

    displayDashboard();
}


// Delete

function deletePost(id) {

    const confirmed = confirm(
        "Are you sure you want to delete this post?"
    );

    if (!confirmed) return;

    posts = posts.filter(post => post.id !== id);

    saveToStorage();

    displayDashboard();
}


// Security helper

function escapeHTML(text) {

    const div = document.createElement("div");

    div.textContent = text;

    return div.innerHTML;
}


// Initial page

showHome();