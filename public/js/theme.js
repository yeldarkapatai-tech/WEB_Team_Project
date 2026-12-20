// R2: Dark / Light theme — shared on every page.
const themeButton = document.querySelector("#theme-button");

function applyTheme(theme) {
    const isDark = theme === "dark";
    document.body.classList.toggle("dark", isDark);

    if (themeButton) {
        themeButton.textContent = isDark ? "Light" : "Dark";
        themeButton.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
        themeButton.setAttribute("aria-pressed", String(isDark));
    }
}

// Restore the chosen theme on every page.
let savedTheme = "light";
try {
    if (localStorage.getItem("theme") === "dark") {
        savedTheme = "dark";
    }
} catch (error) {
    // Theme still works if local storage is unavailable.
}
applyTheme(savedTheme);

if (themeButton) {
    themeButton.addEventListener("click", () => {
        const newTheme = document.body.classList.contains("dark") ? "light" : "dark";
        applyTheme(newTheme);

        try {
            localStorage.setItem("theme", newTheme);
        } catch (error) {
            // Theme also works without saving.
        }
    });
}

// Sync changes from other tabs.
window.addEventListener("storage", (event) => {
    if (event.key === "theme") {
        applyTheme(event.newValue === "dark" ? "dark" : "light");
    }
});
// Extra feature: Scroll to top (shared on every page).
const topButton = document.querySelector("#top-button");

if (topButton) {
    function updateTopButton() {
        topButton.classList.toggle("show", window.scrollY > 300);
    }

    window.addEventListener("scroll", updateTopButton);
    updateTopButton();

    topButton.addEventListener("click", () => {
        window.scrollTo(0, 0);
    });
}
