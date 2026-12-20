// Local setup for Windows. No real password is included in the ZIP.
const fs = require("fs");
const { Client } = require("pg");
const dotenv = require("dotenv");
const readline = require("readline");
const { Writable } = require("stream");

const configPath = ".env";
const saved = fs.existsSync(configPath)
    ? dotenv.parse(fs.readFileSync(configPath))
    : {};

const host = saved.DB_HOST || "localhost";
const port = Number(saved.DB_PORT || 5432);
const user = saved.DB_USER || "postgres";
const database = "almaty_travel";

function readPassword() {
    return new Promise((resolve, reject) => {
        // Mute the password, so it is not shown in the terminal.
        process.stdout.write("Enter your PostgreSQL password (typing is hidden): ");
        const muted = new Writable({
            write(chunk, encoding, callback) {
                callback();
            }
        });
        const rl = readline.createInterface({
            input: process.stdin,
            output: muted,
            terminal: Boolean(process.stdin.isTTY)
        });
        rl.once("SIGINT", () => {
            rl.close();
            reject(new Error("Setup cancelled."));
        });
        rl.question("", (answer) => {
            rl.close();
            process.stdout.write("\n");
            resolve(answer);
        });
    });
}

function getClient(password, dbName) {
    return new Client({
        host: host,
        port: port,
        user: user,
        password: password,
        database: dbName,
        connectionTimeoutMillis: 5000
    });
}

// Use the database if it already exists; otherwise create only this project's DB.
async function connectDatabase(password) {
    let client = getClient(password, database);
    try {
        await client.connect();
        return client;
    } catch (error) {
        await client.end().catch(() => {});
        if (error.code !== "3D000") {
            throw error;
        }
    }

    const admin = getClient(password, "postgres");
    try {
        await admin.connect();
        const result = await admin.query(
            "SELECT datname FROM pg_database WHERE datname = $1",
            [database]
        );
        if (result.rowCount === 0) {
            await admin.query("CREATE DATABASE almaty_travel");
            console.log("Created database almaty_travel.");
        }
    } finally {
        await admin.end().catch(() => {});
    }
    client = getClient(password, database);
    await client.connect();
    return client;
}

async function prepareDatabase(client) {
    await client.query("BEGIN");
    try {
        await client.query(fs.readFileSync("database/schema.sql", "utf8"));
        const result = await client.query("SELECT COUNT(*) FROM tours");
        const count = Number(result.rows[0].count);
        if (count === 0) {
            await client.query(fs.readFileSync("database/seed.sql", "utf8"));
            console.log("Added 12 sample tours.");
        } else {
            console.log("Existing tours kept:", count);
        }
        await client.query("COMMIT");
        console.log("Database is ready: tours and bookings tables.");
    } catch (error) {
        await client.query("ROLLBACK");
        throw error;
    }
}

function quotedPassword(password) {
    // Environment file parsing must preserve spaces, # and quotation marks.
    for (const candidate of [password, "'" + password + "'", '"' + password + '"', "`" + password + "`"]) {
        const parsed = dotenv.parse("DB_PASSWORD=" + candidate + "\n");
        if (parsed.DB_PASSWORD === password && Object.keys(parsed).length === 1 &&
            !candidate.includes("\n") && !candidate.includes("\r")) {
            return candidate;
        }
    }
    throw new Error("This password cannot be represented safely in .env. Use a PostgreSQL password without line breaks or mixed quote characters.");
}

async function setup() {
    let password = saved.DB_PASSWORD;
    let client;
    if (password && password !== "your_password_here") {
        try {
            client = await connectDatabase(password);
        } catch (error) {
            if (error.code !== "28P01" && error.code !== "28000") {
                throw error;
            }
            console.log("Saved password did not work. Please enter the correct one.");
        }
    }
    for (let attempt = 1; !client && attempt <= 3; attempt++) {
        password = await readPassword();
        if (!password) {
            console.log("Please enter your PostgreSQL password.");
            continue;
        }
        try {
            client = await connectDatabase(password);
        } catch (error) {
            if (error.code === "28P01" || error.code === "28000") {
                console.log("Incorrect login/password. Try again.");
            } else {
                throw error;
            }
        }
    }
    if (!client) {
        throw new Error("Could not sign in to PostgreSQL. Check the password in pgAdmin.");
    }

    try {
        await prepareDatabase(client);
        // Store only on this computer; .env is ignored by Git.
        const content = [
            "DB_HOST=" + host,
            "DB_PORT=" + port,
            "DB_USER=" + user,
            "DB_PASSWORD=" + quotedPassword(password),
            "DB_NAME=" + database,
            "PORT=" + (saved.PORT || "3000")
        ].join("\n") + "\n";
        fs.writeFileSync(configPath, content, { mode: 0o600 });
        fs.writeFileSync(".setup-complete", "done\n");
        console.log("Database connection confirmed. Setup finished!");
    } finally {
        await client.end();
    }
}

setup().catch((error) => {
    if (error.code === "ECONNREFUSED" || error.code === "ETIMEDOUT") {
        console.error("PostgreSQL is not reachable. Check that PostgreSQL is running on localhost:5432.");
    } else {
        console.error("Setup failed:", error.message);
    }
    process.exitCode = 1;
});
