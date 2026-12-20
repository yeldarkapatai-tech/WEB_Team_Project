// Week 13: Express server. Week 14: PostgreSQL database.
require("dotenv").config();
const express = require("express");
const path = require("path");
const pool = require("./db");

const app = express();
const port = Number(process.env.PORT) || 3000;
const categories = ["beach", "city", "nature"];
const allowedImages = [
    "", "img/hero-thailand.jpg", "img/dubai.jpg", "img/miami.jpg", "img/turkey.jpg",
    "img/georgia.jpg", "img/samarkand.jpg", "img/kolsai.jpg", "img/charyn.jpg",
    "img/astana.jpg", "img/altyn-emel.jpg", "img/burabay.jpg", "img/aktau.jpg"
];

app.use(express.json());

function validText(value, min, max) {
    return typeof value === "string" && value.trim().length >= min && value.trim().length <= max;
}

function sendDatabaseError(res, error) {
    console.error(error);
    res.status(500).json({ error: "The server could not complete the request. Please try again." });
}

// 1. GET /api/tours — return all tour cards.
app.get("/api/tours", async (req, res) => {
    try {
        const result = await pool.query("SELECT * FROM tours ORDER BY id");
        res.status(200).json(result.rows);
    } catch (error) {
        sendDatabaseError(res, error);
    }
});

function validateTour(data) {
    const { name, category, region, meta, description, price, image = "" } = data || {};
    const numberPrice = Number(price);
    if (!validText(name, 2, 100)) return "Name must contain 2–100 characters.";
    if (!categories.includes(category)) return "Choose a valid category.";
    if (!validText(region, 2, 60)) return "Region must contain 2–60 characters.";
    if (!validText(meta, 2, 120)) return "Tour details must contain 2–120 characters.";
    if (!validText(description, 2, 500)) return "Description must contain 2–500 characters.";
    if ((typeof price !== "number" && typeof price !== "string") || !Number.isInteger(numberPrice) || numberPrice < 1 || numberPrice > 100000000) {
        return "Price must be a whole number greater than zero.";
    }
    if (!allowedImages.includes(image)) return "Choose a photo from the available list.";
    return "";
}

// 2. POST /api/tours — add a tour from the admin page.
app.post("/api/tours", async (req, res) => {
    const errorMessage = validateTour(req.body);
    if (errorMessage) return res.status(400).json({ error: errorMessage });

    const { name, category, region, meta, description, price, image = "" } = req.body;
    try {
        const result = await pool.query(
            "INSERT INTO tours (name, category, region, meta, description, price, image) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *",
            [name.trim(), category, region.trim(), meta.trim(), description.trim(), Number(price), image]
        );
        res.status(201).json(result.rows[0]);
    } catch (error) {
        sendDatabaseError(res, error);
    }
});

// 3. DELETE /api/tours/:id — delete a tour from the admin page.
app.delete("/api/tours/:id", async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(404).json({ error: "Tour not found." });
    }
    try {
        const result = await pool.query("DELETE FROM tours WHERE id = $1", [id]);
        if (result.rowCount === 0) return res.status(404).json({ error: "Tour not found." });
        res.status(204).end();
    } catch (error) {
        sendDatabaseError(res, error);
    }
});

function validDate(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(value + "T00:00:00Z");
    if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) return false;
    const now = new Date();
    const today = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0") + "-" + String(now.getDate()).padStart(2, "0");
    return value >= today && value <= "2099-12-31";
}

// 4. POST /api/bookings — validate and save a visitor's form.
app.post("/api/bookings", async (req, res) => {
    const { name, phone, email, date, guests, wishes = "" } = req.body || {};
    const guestCount = Number(guests);
    if (!validText(name, 2, 100)) return res.status(400).json({ error: "Enter a name (2–100 characters)." });
    if (typeof phone !== "string" || !/^\+7 \d{3} \d{3} \d{2} \d{2}$/.test(phone)) {
        return res.status(400).json({ error: "Phone format: +7 700 000 00 00." });
    }
    if (!validText(email, 3, 150) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        return res.status(400).json({ error: "Enter a valid email address." });
    }
    if (!validDate(date)) return res.status(400).json({ error: "Choose today or a future travel date." });
    if ((typeof guests !== "number" && typeof guests !== "string") || !Number.isInteger(guestCount) || guestCount < 1 || guestCount > 10) {
        return res.status(400).json({ error: "Number of travellers must be from 1 to 10." });
    }
    if (typeof wishes !== "string" || wishes.length > 300) {
        return res.status(400).json({ error: "Preferences must be 300 characters or fewer." });
    }

    try {
        const result = await pool.query(
            "INSERT INTO bookings (name, phone, email, travel_date, guests, wishes) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *",
            [name.trim(), phone, email.trim(), date, guestCount, wishes.trim()]
        );
        res.status(201).json(result.rows[0]);
    } catch (error) {
        sendDatabaseError(res, error);
    }
});

// 5. GET /api/bookings — list visitor submissions on the admin page.
app.get("/api/bookings", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT id, name, phone, email, travel_date::text, guests, wishes, created_at FROM bookings ORDER BY id DESC"
        );
        res.status(200).json(result.rows);
    } catch (error) {
        sendDatabaseError(res, error);
    }
});

// The server also serves the website from the public folder.
app.use(express.static(path.join(__dirname, "public")));

// Unknown API routes always answer with JSON.
app.use("/api", (req, res) => {
    res.status(404).json({ error: "API route not found." });
});

// Invalid JSON and unexpected errors.
app.use((error, req, res, next) => {
    if (error.status === 400) return res.status(400).json({ error: "Invalid JSON body." });
    sendDatabaseError(res, error);
});

app.listen(port, "127.0.0.1", () => {
    console.log("Almaty Travel is running at http://localhost:" + port);
    console.log("Admin page: http://localhost:" + port + "/admin.html");
    if (process.platform === "win32" && process.env.OPEN_BROWSER === "1") {
        const { execFile } = require("child_process");
        execFile("cmd.exe", ["/c", "start", "", "http://localhost:" + port]);
    }
});
