// R1: Mobile navigation — About and shared menu.
const burger = document.querySelector("#burger");
const menu = document.querySelector("#menu");
const navLinks = document.querySelectorAll(".nav-link");

if (burger && menu) {
    burger.setAttribute("aria-controls", "menu");
    burger.setAttribute("aria-expanded", "false");

    function closeMenu() {
        menu.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
        burger.setAttribute("aria-label", "Open menu");
    }

    burger.addEventListener("click", () => {
        const isOpen = menu.classList.toggle("open");
        burger.setAttribute("aria-expanded", String(isOpen));
        burger.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
    });

    navLinks.forEach((link) => {
        link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            closeMenu();
        }
    });
}
