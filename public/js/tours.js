// R3: tour cards, search, filter and sorting from the original Tours page.
const listElement = document.querySelector("#tours-list");
const searchInput = document.querySelector("#tours-search");
const sortSelect = document.querySelector("#tours-sort");
const filterButtons = document.querySelectorAll(".tours-filter");
const emptyMessage = document.querySelector("#tours-empty");
const toursStatus = document.querySelector("#tours-status");

let tours = [];
let activeCategory = "all";
let searchText = "";
let sortType = "default";
let toursLoaded = false;

function createCard(tour) {
    const card = document.createElement("article");
    card.className = "tours-card";

    const photo = document.createElement("div");
    photo.className = "tours-photo";
    if (tour.image) {
        const image = document.createElement("img");
        image.src = tour.image;
        image.alt = tour.name;
        image.loading = "lazy";
        photo.append(image);
    }
    photo.append(createElementWithText("span", "tours-tag", tour.region));

    const body = document.createElement("div");
    body.className = "tours-body";

    const foot = document.createElement("div");
    foot.className = "tours-foot";
    const link = createElementWithText("a", "button tours-button", "Request a tour");
    link.href = "contacts.html?tour=" + encodeURIComponent(tour.name) + "#request-form";
    foot.append(
        createElementWithText("span", "tours-price", "from " + formatPrice(tour.price)),
        link
    );

    body.append(
        createElementWithText("h2", "tours-name", tour.name),
        createElementWithText("p", "tours-meta", tour.meta),
        createElementWithText("p", "tours-text", tour.description),
        foot
    );
    card.append(photo, body);
    return card;
}

function getVisibleTours() {
    const query = searchText.trim().toLowerCase();
    const visibleTours = tours.filter((tour) => {
        const matchesCategory = activeCategory === "all" || tour.category === activeCategory;
        const matchesSearch = tour.name.toLowerCase().includes(query)
            || tour.region.toLowerCase().includes(query);
        return matchesCategory && matchesSearch;
    });

    // Sort the filtered array without changing the original tours.
    if (sortType === "price-asc") {
        visibleTours.sort((a, b) => a.price - b.price);
    } else if (sortType === "price-desc") {
        visibleTours.sort((a, b) => b.price - a.price);
    } else if (sortType === "name-asc") {
        visibleTours.sort((a, b) => a.name.localeCompare(b.name));
    }

    return visibleTours;
}

function renderCards() {
    if (!toursLoaded) {
        return;
    }
    const visibleTours = getVisibleTours();
    listElement.textContent = "";
    visibleTours.forEach((tour) => {
        listElement.append(createCard(tour));
    });
    emptyMessage.classList.toggle("show", visibleTours.length === 0);
}

async function loadTours() {
    showStatus(toursStatus, "Loading tours…");
    try {
        tours = await getJSON("/api/tours");
        toursLoaded = true;
        showStatus(toursStatus, "");
        renderCards();
    } catch (error) {
        showStatus(toursStatus, "Could not load tours. " + error.message, "error");
    }
}

if (listElement) {
    searchText = new URLSearchParams(window.location.search).get("q") || "";
    searchInput.value = searchText;

    searchInput.addEventListener("input", () => {
        searchText = searchInput.value;
        renderCards();
    });

    sortSelect.addEventListener("change", () => {
        sortType = sortSelect.value;
        renderCards();
    });

    filterButtons.forEach((button) => {
        button.addEventListener("click", () => {
            activeCategory = button.dataset.category;
            filterButtons.forEach((item) => {
                item.classList.toggle("active", item === button);
                item.setAttribute("aria-pressed", String(item === button));
            });
            renderCards();
        });
    });

    loadTours();
}
