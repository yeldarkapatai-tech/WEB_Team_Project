// R4: contact form validation and POST request.
const form = document.querySelector("#request-form");
const success = document.querySelector("#form-success");
const formError = document.querySelector("#form-error");
const wishes = document.querySelector("#wishes");
const counter = document.querySelector("#wishes-counter");

const requiredMessages = {
    name: "Please enter your name.",
    phone: "Please enter your phone number.",
    email: "Please enter your email.",
    date: "Choose your travel date.",
    guests: "Enter the number of travellers."
};

function checkCustomRules(field) {
    field.setCustomValidity("");
    if (field.name === "name" && field.value.trim().length < 2) {
        field.setCustomValidity("Enter at least 2 characters.");
    }
    if (field.name === "date" && field.value !== "" && field.value < todayDate()) {
        field.setCustomValidity("Choose today or a future date.");
    }
}

function messageFor(field) {
    const validity = field.validity;
    if (validity.valid) return "";
    if (validity.valueMissing) return requiredMessages[field.name];
    if (validity.typeMismatch) return "Enter an email such as name@mail.kz.";
    if (validity.patternMismatch) return "Phone format: +7 700 000 00 00.";
    if (validity.tooShort) return "Minimum " + field.minLength + " characters.";
    if (validity.rangeUnderflow || validity.rangeOverflow || validity.stepMismatch) {
        return field.name === "date" ? "Choose a valid date." : "Enter a whole number from 1 to 10.";
    }
    return field.validationMessage;
}

function showError(field, message) {
    const error = document.querySelector("#" + field.id + "-error");
    error.textContent = message;
    field.classList.toggle("invalid", message !== "");
    field.setAttribute("aria-invalid", String(message !== ""));
}

function validateField(field) {
    checkCustomRules(field);
    showError(field, messageFor(field));
}

function updateCounter() {
    const length = wishes.value.length;
    counter.textContent = length + "/300";
    counter.classList.toggle("red", length >= 250);
}

if (form) {
    const fields = [form.elements.name, form.elements.phone, form.elements.email,
        form.elements.date, form.elements.guests];
    const submitButton = form.querySelector("button[type='submit']");
    form.elements.date.min = todayDate();

    const selectedTour = new URLSearchParams(window.location.search).get("tour");
    if (selectedTour) {
        wishes.value = ("Interested in: " + selectedTour).slice(0, 300);
    }
    updateCounter();

    fields.forEach((field) => {
        field.addEventListener("blur", () => validateField(field));
        field.addEventListener("input", () => {
            success.classList.add("hidden");
            formError.hidden = true;
            if (field.classList.contains("invalid")) {
                validateField(field);
            }
        });
    });
    wishes.addEventListener("input", updateCounter);

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        success.classList.add("hidden");
        formError.hidden = true;
        fields.forEach(validateField);

        if (!form.checkValidity()) {
            const invalidField = form.querySelector(":invalid");
            if (invalidField) invalidField.focus();
            return;
        }

        const data = Object.fromEntries(new FormData(form));
        data.guests = Number(data.guests);
        submitButton.disabled = true;
        submitButton.textContent = "Sending…";

        try {
            const booking = await sendJSON("/api/bookings", "POST", data);
            success.textContent = "Thank you! Booking request #" + booking.id + " has been saved. We will contact you.";
            success.classList.remove("hidden");
            form.reset();
            fields.forEach((field) => {
                field.setCustomValidity("");
                showError(field, "");
            });
            updateCounter();
        } catch (error) {
            showStatus(formError, "Could not send booking request. " + error.message, "error");
        } finally {
            submitButton.disabled = false;
            submitButton.textContent = "Send booking request";
        }
    });
}
