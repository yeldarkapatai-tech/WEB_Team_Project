// About page: the original modal feature.
const stepButtons = document.querySelectorAll(".about-step-button");
const modal = document.querySelector("#about-modal");
const modalTitle = document.querySelector("#about-modal-title");
const modalText = document.querySelector("#about-modal-text");
const modalClose = document.querySelector("#about-modal-close");
let activeButton = null;

function openModal(button) {
    activeButton = button;
    modalTitle.textContent = button.dataset.title;
    modalText.textContent = button.dataset.text;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("about-modal-open");
    modalClose.focus();
}

function closeModal() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("about-modal-open");
    if (activeButton !== null) {
        activeButton.focus();
        activeButton = null;
    }
}

if (modal) {
    stepButtons.forEach((button) => {
        button.addEventListener("click", () => openModal(button));
    });
    modalClose.addEventListener("click", closeModal);
    modal.addEventListener("click", (event) => {
        if (event.target === modal) {
            closeModal();
        }
    });
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && modal.classList.contains("open")) {
            closeModal();
        }
    });
}
