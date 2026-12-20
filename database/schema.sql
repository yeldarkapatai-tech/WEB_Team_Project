-- Week 14: the two required project tables.
-- Run this file in a database named almaty_travel.
CREATE TABLE IF NOT EXISTS tours (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    category VARCHAR(30) NOT NULL CHECK (category IN ('beach', 'city', 'nature')),
    region VARCHAR(60) NOT NULL,
    meta VARCHAR(120) NOT NULL,
    description TEXT NOT NULL,
    price INTEGER NOT NULL CHECK (price > 0),
    image VARCHAR(200) NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS bookings (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(25) NOT NULL,
    email VARCHAR(150) NOT NULL,
    travel_date DATE NOT NULL,
    guests INTEGER NOT NULL CHECK (guests BETWEEN 1 AND 10),
    wishes VARCHAR(300) NOT NULL DEFAULT '',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
