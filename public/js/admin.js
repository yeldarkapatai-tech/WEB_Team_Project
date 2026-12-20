// Admin page: list visitor submissions, add a tour and delete a tour.
const adminPage = document.querySelector("#admin-page");

function addCell(row, value) {
    const cell = document.createElement("td");
    cell.textContent = String(value ?? "—");
    row.append(cell);
}

async function loadBookings() {
    const status = document.querySelector("#bookings-status");
    const list = document.querySelector("#bookings-list");
    showStatus(status, "Loading submissions…");
    try {
        const bookings = await getJSON("/api/bookings");
        list.textContent = "";
        bookings.forEach((booking) => {
            const row = document.createElement("tr");
            addCell(row, booking.id);
            addCell(row, booking.name);
            addCell(row, booking.phone);
            addCell(row, booking.email);
            addCell(row, String(booking.travel_date).slice(0, 10));
            addCell(row, booking.guests);
            addCell(row, booking.wishes || "—");
            list.append(row);
        });
        document.querySelector("#bookings-count").textContent = String(bookings.length);
        showStatus(status, bookings.length ? "All visitor requests are shown below." : "No submissions yet.");
    } catch (error) {
        showStatus(status, "Could not load submissions. " + error.message, "error");
    }
}

async function loadTours() {
    const status = document.querySelector("#admin-tours-status");
    const list = document.querySelector("#admin-tours-list");
    showStatus(status, "Loading tours…");
    try {
        const tours = await getJSON("/api/tours");
        list.textContent = "";
        tours.forEach((tour) => {
            const row = document.createElement("tr");
            addCell(row, tour.id);
            addCell(row, tour.name);
            const photoCell = document.createElement("td");
            if (tour.image) {
                const image = document.createElement("img");
                image.src = tour.image;
                image.alt = tour.name;
                image.className = "admin-table-image";
                photoCell.append(image);
            } else {
                photoCell.textContent = "No photo";
            }
            row.append(photoCell);
            addCell(row, tour.category);
            addCell(row, formatPrice(tour.price));
            const actionCell = document.createElement("td");
            const button = createElementWithText("button", "admin-delete", "Delete");
            button.type = "button";
            button.addEventListener("click", () => deleteTour(tour.id, button));
            actionCell.append(button);
            row.append(actionCell);
            list.append(row);
        });
        document.querySelector("#tours-count").textContent = String(tours.length);
        showStatus(status, tours.length ? "Use Delete to remove a tour from the website." : "No tours available.");
    } catch (error) {
        showStatus(status, "Could not load tours. " + error.message, "error");
    }
}

async function deleteTour(id, button) {
    if (!window.confirm("Delete this tour?")) return;
    button.disabled = true;
    try {
        const response = await fetch("/api/tours/" + id, { method: "DELETE" });
        if (!response.ok) {
            const result = await response.json();
            throw new Error(result.error || "Request failed.");
        }
        await loadTours();
    } catch (error) {
        showStatus(document.querySelector("#admin-tours-status"), "Could not delete tour. " + error.message, "error");
        button.disabled = false;
    }
}

if (adminPage) {
    const form = document.querySelector("#admin-tour-form");
    const formStatus = document.querySelector("#admin-form-status");
    const submitButton = form.querySelector("button[type='submit']");

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (!form.reportValidity()) return;
        const data = Object.fromEntries(new FormData(form));
        data.price = Number(data.price);
        submitButton.disabled = true;
        showStatus(formStatus, "Saving tour…");
        try {
            const tour = await sendJSON("/api/tours", "POST", data);
            showStatus(formStatus, tour.name + " was added. It is now available on the Tours page.", "success");
            form.reset();
            await loadTours();
        } catch (error) {
            showStatus(formStatus, "Could not add tour. " + error.message, "error");
        } finally {
            submitButton.disabled = false;
        }
    });

    loadBookings();
    loadTours();
}
