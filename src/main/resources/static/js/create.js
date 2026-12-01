

const Blog = window.BlogUtils;

document.addEventListener("DOMContentLoaded", async () => {
    const userId = Blog.getUserId();

if (!Blog.isLoggedIn() || !userId) {
    Blog.showError("Please login again.");

    setTimeout(() => {
        window.location.href = "login.html";
    }, 1200);

    return;
}

    const form = document.getElementById("createPostForm");
    const fileInput = document.getElementById("image");
    const languageSelect = document.getElementById("language");
    const titleInput = document.getElementById("title");
    const contentInput = document.getElementById("content");
    const categorySelect = document.getElementById("categoryId");
    const submitButton = document.getElementById("submitBtn");

    // Text for Marathi, Hindi and English
    const translations = {
        mr: {
            language: "लेखाची भाषा",
            titlePlaceholder: "तुमच्या लेखाचे शीर्षक लिहा...",
            contentPlaceholder: "तुमचा लेख येथे लिहा...",
            category: "श्रेणी निवडा",
            publish: "🚀 ब्लॉग प्रकाशित करा",
            required: "सर्व आवश्यक माहिती भरा.",
            success: "ब्लॉग प्रकाशित झाला 🎉",
            imageError: "ब्लॉग तयार झाला, पण चित्र अपलोड झाले नाही.",
            loadError: "श्रेणी लोड करता आली नाही."
        },
        hi: {
            language: "लेख की भाषा",
            titlePlaceholder: "अपने लेख का शीर्षक लिखें...",
            contentPlaceholder: "अपना लेख यहाँ लिखें...",
            category: "श्रेणी चुनें",
            publish: "🚀 ब्लॉग प्रकाशित करें",
            required: "कृपया सभी आवश्यक जानकारी भरें।",
            success: "ब्लॉग प्रकाशित हो गया 🎉",
            imageError: "ब्लॉग बन गया, लेकिन चित्र अपलोड नहीं हुआ।",
            loadError: "श्रेणियाँ लोड नहीं हो सकीं।"
        },
        en: {
            language: "Article Language",
            titlePlaceholder: "Your blog title...",
            contentPlaceholder: "Write your blog here...",
            category: "Select Category",
            publish: "🚀 Publish Blog",
            required: "Please fill in all required fields.",
            success: "Post created 🎉",
            imageError: "Post created, but image upload failed.",
            loadError: "Failed to load categories."
        }
    };

    // Update labels and placeholders
    function updateLanguageSettings() {
        const language = languageSelect.value;
        const text = translations[language] || translations.en;

        document.documentElement.lang = language;

        // Update all HTML elements containing all three translations
        document
            .querySelectorAll("[data-mr][data-hi][data-en]")
            .forEach(el => {
                el.textContent = el.dataset[language] || el.dataset.en;
            });

        const languageLabel = document.querySelector(
            'label[for="language"]'
        );

        if (languageLabel) {
            languageLabel.textContent = text.language;
        }

        titleInput.placeholder = text.titlePlaceholder;
        contentInput.placeholder = text.contentPlaceholder;

        titleInput.lang = language;
        contentInput.lang = language;

        // Update default category option
        if (categorySelect.options.length > 0) {
            categorySelect.options[0].textContent = text.category;
        }

        // Update publish button
        if (!submitButton.disabled) {
            submitButton.textContent = text.publish;
        }
    }

    // Roman typing to Devanagari when Space is pressed
    // Works for both Marathi and Hindi
    function enableTransliteration(input) {
        input.addEventListener("keydown", function (event) {
            if (event.key !== " ") return;

            const language = languageSelect.value;

            if (!["mr", "hi"].includes(language)) return;

            if (!window.Sanscript) {
                console.error("Sanscript library is not loaded.");
                return;
            }

            const cursor = input.selectionStart;

            // Convert the English letters immediately before the cursor
            const textBefore = input.value.slice(0, cursor);
            const match = textBefore.match(/([a-zA-Z]+)$/);

            if (!match) return;

            const romanWord = match[1];
            const start = cursor - romanWord.length;

            try {
                const converted = window.Sanscript.t(
                    romanWord,
                    "itrans",
                    "devanagari"
                );

                event.preventDefault();

                const before = input.value.slice(0, start);
                const after = input.value.slice(cursor);

                input.value =
                    before + converted + " " + after;

                const newCursor =
                    before.length + converted.length + 1;

                input.setSelectionRange(newCursor, newCursor);

                // Notify any listeners that the value changed
                input.dispatchEvent(
                    new Event("input", { bubbles: true })
                );

            } catch (error) {
                console.error("Transliteration error:", error);
            }
        });
    }

    enableTransliteration(titleInput);
    enableTransliteration(contentInput);

    languageSelect.addEventListener("change", updateLanguageSettings);

    updateLanguageSettings();

    // Selected image name
    if (fileInput) {
        fileInput.addEventListener("change", () => {
            const nameEl = document.getElementById("fileName");

            nameEl.textContent = fileInput.files[0]
                ? `📎 ${fileInput.files[0].name}`
                : "";
        });
    }

    // Load categories
    await loadCategories();

    // Update category placeholder when language changes
    languageSelect.addEventListener("change", () => {
        updateLanguageSettings();
    });

    // Publish blog
    form.addEventListener("submit", async (e) => {
        e.preventDefault();

        Blog.clearAllErrors(form);

        const categoryId = categorySelect.value;
        const title = titleInput.value.trim();
        const content = contentInput.value.trim();
        const language = languageSelect.value;
        const imageFile = fileInput?.files[0];
        const text = translations[language] || translations.en;

        if (!categoryId || !title || !content) {
            Blog.showError(text.required);
            return;
        }

        Blog.setButtonLoading("submitBtn", true);

        try {
            const postRes = await fetch(
                `${Blog.API_BASE}/api/users/${userId}/category/${categoryId}/posts`,
                {
                    method: "POST",
                    credentials: "include",
headers: {
    "Content-Type": "application/json",
    "X-XSRF-TOKEN": Blog.getCsrfToken()
},
                    body: JSON.stringify({
                        title,
                        content,
                        language
                    })
                }
            );

            if (postRes.status === 401) {
                throw new Error("Unauthorized - Token issue");
            }

            if (!postRes.ok) {
                const err = await postRes.text();
                throw new Error(err || "Failed to create post");
            }

            const postData = await postRes.json();
            const postId = postData.postId;

            // Upload image if selected
            if (imageFile && postId) {
                const fd = new FormData();
                fd.append("image", imageFile);

                const imageRes = await fetch(
    `${Blog.API_BASE}/api/post/image/upload/${postId}`,
    {
        method: "POST",
        credentials: "include",
        headers: {
            "X-XSRF-TOKEN": Blog.getCsrfToken()
        },
        body: fd
    }
);

                if (!imageRes.ok) {
                    throw new Error(text.imageError);
                }
            }

            Blog.showSuccess(text.success);

            setTimeout(() => {
                window.location.href = `view.html?id=${postId}`;
            }, 1000);

        } catch (err) {
            console.error(err);
            Blog.showError(err.message);

            if (err.message.includes("Unauthorized")) {
                localStorage.clear();
                window.location.href = "login.html";
                return;
            }

            Blog.setButtonLoading(
                "submitBtn",
                false,
                text.publish
            );

            updateLanguageSettings();
        }
    });
});

// Load categories from backend
async function loadCategories() {
    const select = document.getElementById("categoryId");
    const languageSelect = document.getElementById("language");

    const categoryLabels = {
        mr: "श्रेणी निवडा",
        hi: "श्रेणी चुनें",
        en: "Select Category"
    };

    try {
        const res = await fetch(`${Blog.API_BASE}/api/categories/`);

        if (!res.ok) {
            throw new Error("Failed to load categories");
        }

        const data = await res.json();

        select.innerHTML = "";

        const defaultOption = document.createElement("option");
        defaultOption.value = "";
        defaultOption.textContent =
            categoryLabels[languageSelect.value] || categoryLabels.en;

        select.appendChild(defaultOption);

        data.forEach(c => {
            const option = document.createElement("option");

            option.value = c.categoryId;
            option.textContent = c.categoryTitle;

            select.appendChild(option);
        });

    } catch (err) {
        console.error(err);
        Blog.showError("Failed to load categories");
    }
}
