# Almaty Travel

Final project for Fundamentals of Web Technologies (CSS 2001), 2026–2027. Almaty Travel is a responsive travel-agency website. Visitors can browse tour cards, search, filter and sort destinations, and send a booking request. The website uses semantic HTML, CSS and vanilla JavaScript. A Node.js + Express server provides five JSON API routes, and PostgreSQL stores the tours and visitor bookings.

## Team and responsibilities

| Team member | Main part | Files / features |
|---|---|---|
| Miras | Home | `public/index.html`, `public/css/home.css`, `public/js/home.js`, shared `public/js/theme.js` (Dark/Light and Scroll to Top on all pages) |
| Asylbek | Tours | `public/tours.html`, `public/css/tours.css`, `public/js/tours.js` (fetch, search, category filter and sorting) |
| Yeldar | About | `public/about.html`, `public/css/about.css`, `public/js/about.js`, shared `public/js/navigation.js` (modal and burger menu) |
| Alikhan | Contact | `public/contacts.html`, `public/css/contacts.css`, `public/js/contacts.js` (form validation, character counter and POST booking) |
| Shared team work | Server, database and admin | `server.js`, `db.js`, `setup.js`, `database/`, `public/admin.html`, `public/js/admin.js` |

Each student must commit their own work to the original Midterm 2 GitHub repository. Do not invent commit history.

## Fixes from the earlier versions

The lecturer's individual Midterm feedback was not included with the project archive. This table records issues found while preparing the final version. Add any other actual feedback from the lecturer before submitting.

| Feedback / issue found | What was changed | File(s) |
|---|---|---|
| Theme and Scroll to Top needed to work across pages | Shared script and matching button on Home, Tours, About, Contact and Admin; theme choice is saved in `localStorage` | `public/js/theme.js`, all main HTML files, `public/css/style.css` |
| Mobile menu needed consistent behaviour | Burger menu opens and closes, closes after a link click and supports Escape | `public/js/navigation.js`, `public/*.html` |
| Contact form needed clear validation feedback | Required fields, phone/email/date/guest checks, inline messages and a 300-character counter | `public/contacts.html`, `public/js/contacts.js` |
| Tour cards needed live data | Cards load from `GET /api/tours`; search, category filters and sorting still work | `public/js/home.js`, `public/js/tours.js` |
| Admin and customer account features added unnecessary database/API complexity | Removed optional account system; final scope now has exactly two project tables and five required API routes. Admin is opened directly because the assessment says login is not required | `server.js`, `database/schema.sql`, `public/admin.html` |
| Admin page needed the three required management blocks | Added visitor submissions, add-tour form and delete controls | `public/admin.html`, `public/js/admin.js`, `public/css/admin.css` |
| Sample destinations needed local images and English text | Added local photos and English tour names, details and labels | `public/img/`, `database/seed.sql` |

## Technologies

- HTML5 and semantic elements
- CSS3, Flexbox, media queries and local fonts
- Vanilla JavaScript: functions, arrays, DOM, events, `localStorage`, form validation, `fetch`, `async` / `await`
- Node.js and Express
- PostgreSQL, `pg` Pool, SQL and `$1`, `$2` placeholders
- `dotenv` for local database settings

No React, Vue, Firebase, website builder or ready-made website template is used.

## How to run on a new computer

### Option A — Windows, one click

1. Install **Node.js LTS** and **PostgreSQL** (remember the `postgres` password).
2. Download the project (`git clone https://github.com/yeldarkapatai-tech/AlmatyTravel.git` or the ZIP from GitHub and extract it completely).
3. Double-click `START.bat`. On the first run it installs the packages, asks for the PostgreSQL password (typing is hidden), creates the `almaty_travel` database, the two tables and the 12 tours, writes `.env`, and starts the site at http://localhost:3000.
4. `OPEN_ADMIN.bat` opens the admin page.

### Option B — manual (any system)

1. Install **Node.js 18+** and **PostgreSQL 13+**. Remember the password of the `postgres` user.
2. Download the project:

```powershell
git clone https://github.com/yeldarkapatai-tech/AlmatyTravel.git
cd AlmatyTravel
```

3. Install the packages:

```powershell
npm install
```

4. Create the settings file and write your PostgreSQL password into `DB_PASSWORD`:

```powershell
Copy-Item .env.example .env
```

5. Create the database, the two tables and the 12 tours:

```powershell
createdb -U postgres almaty_travel
psql -U postgres -d almaty_travel -f database/schema.sql
psql -U postgres -d almaty_travel -f database/seed.sql
```

6. Start the server:

```powershell
npm start
```

The website opens at http://localhost:3000 and the admin page at http://localhost:3000/admin.html (it is not in the public menu). The `.env` file is never committed to GitHub.

## API routes

All five required routes return JSON. Successful DELETE returns status `204` with an empty response body.

| Method | Route | What it does | Success / error status |
|---|---|---|---|
| GET | `/api/tours` | Returns all tour cards | `200` / `500` |
| POST | `/api/tours` | Adds a tour from the admin page | `201` / `400` / `500` |
| DELETE | `/api/tours/:id` | Deletes a tour from the admin page | `204` / `404` / `500` |
| POST | `/api/bookings` | Validates and saves the visitor's contact form | `201` / `400` / `500` |
| GET | `/api/bookings` | Returns all visitor submissions for the admin page | `200` / `500` |

Both POST routes validate input again on the server. Missing or invalid fields return status `400` and a JSON message. Database errors are written to the terminal with `console.error`; visitors receive a short JSON message with status `500`. Queries use PostgreSQL placeholders such as `$1` and `$2`; visitor values are never joined into SQL strings.

## Database tables

The project has exactly two tables.

### `tours`

| Field | Type / rule | Meaning |
|---|---|---|
| `id` | `SERIAL PRIMARY KEY` | Tour ID |
| `name` | `VARCHAR(100) NOT NULL` | Tour name |
| `category` | `VARCHAR(30) NOT NULL CHECK` | `beach`, `city` or `nature` |
| `region` | `VARCHAR(60) NOT NULL` | Country or region |
| `meta` | `VARCHAR(120) NOT NULL` | Duration and tour details |
| `description` | `TEXT NOT NULL` | Description |
| `price` | `INTEGER NOT NULL CHECK (price > 0)` | Price in KZT |
| `image` | `VARCHAR(200) NOT NULL DEFAULT ''` | Local photo path |

### `bookings`

| Field | Type / rule | Meaning |
|---|---|---|
| `id` | `SERIAL PRIMARY KEY` | Booking ID |
| `name` | `VARCHAR(100) NOT NULL` | Visitor name |
| `phone` | `VARCHAR(25) NOT NULL` | Phone number |
| `email` | `VARCHAR(150) NOT NULL` | Email address |
| `travel_date` | `DATE NOT NULL` | Requested travel date |
| `guests` | `INTEGER NOT NULL CHECK (guests BETWEEN 1 AND 10)` | Number of travellers |
| `wishes` | `VARCHAR(300) NOT NULL DEFAULT ''` | Optional preferences |
| `created_at` | `TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP` | Submission time |

`database/schema.sql` creates the two tables. `database/seed.sql` inserts 12 real destination examples.

## Admin page

The admin page is not linked from the public navigation. Open `/admin.html` directly. It has the three blocks required by the assessment:

1. Visitor submissions — reads `GET /api/bookings`.
2. Add a tour — sends `POST /api/tours`.
3. Manage tours — reads `GET /api/tours` and deletes a selected tour with `DELETE /api/tours/:id`.

The assessment states that an admin login is not required, so this local classroom admin page has no authentication. Do not publish this demo server as a public production service.

## Frontend JavaScript features

- Home: `home.js` loads the first three tour cards from the server.
- Tours: `tours.js` loads all cards and combines search, category filters and sorting by price or name.
- Contact: `contacts.js` validates the form in the browser, shows field errors, updates the character counter and sends JSON with `fetch`.
- About: `about.js` controls the modal; `navigation.js` controls the responsive burger menu.
- Shared: `theme.js` saves Dark/Light mode in `localStorage` and provides Scroll to Top on every page.
- Admin: `admin.js` lists submissions, adds tours and deletes tours. It creates visitor-facing text with `textContent` / DOM methods, not `innerHTML`.

## Final demo checklist

1. Open Home and show that the destination previews load from the database.
2. Open Tours, search for Dubai, filter by Nature and sort by price.
3. Change Dark/Light mode, navigate to another page and show that the theme is remembered.
4. On Contact, submit an empty form to show browser-side validation; then submit valid sample data.
5. Open `/admin.html` and show that the new booking appears in Visitor submissions.
6. Add a tour in Admin and show that it appears on Tours.
7. Delete the added tour and show that it disappears from Tours.
8. Restart the server and show that the bookings and tours remain in PostgreSQL.
9. Test the website at 375px and check the browser Console for red errors.

Example server-side validation test in PowerShell:

```powershell
curl.exe -i -X POST http://localhost:3000/api/bookings -H "Content-Type: application/json" -d "{}"
```

Expected result: `400 Bad Request` with a JSON error message.

## Submission files

- `README.md`
- `database/schema.sql`
- `database/seed.sql`
- `.env.example` (fake password only)
- `.gitignore` (ignores `.env`, `node_modules/` and `.setup-complete`)
- `docs/presentation.pdf` (5 slides)
- `docs/defense.md` (5-minute pitch and sample Q&A)

Submit one link to the original Midterm 2 GitHub repository 48 hours before the defense. Every team member must make commits from their own GitHub account. Fill in the real team names and actual lecturer feedback before submission.
