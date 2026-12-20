// Home page: show the first three tours from the database.
const homeTours = document.querySelector("#home-tours");
const homeStatus = document.querySelector("#home-status");

function createHomeCard(tour) {
    const card = document.createElement("article");
    card.className = "home-destination-card";

    const link = document.createElement("a");
    link.className = "home-destination-link";
    link.href = "tours.html?q=" + encodeURIComponent(tour.name);
    link.setAttribute("aria-label", "View tour: " + tour.name);

    if (tour.image) {
        const image = document.createElement("img");
        image.className = "home-destination-image";
        image.src = tour.image;
        image.alt = tour.name;
        image.loading = "lazy";
        link.append(image);
    }

    const region = createElementWithText("span", "home-destination-number", tour.region);
    const text = document.createElement("div");
    text.className = "home-destination-text";
    text.append(
        createElementWithText("p", "", tour.meta),
        createElementWithText("h3", "", tour.name),
        createElementWithText("span", "", "from " + formatPrice(tour.price) + " →")
    );
    link.append(region, text);
    card.append(link);
    return card;
}

async function loadHomeTours() {
    showStatus(homeStatus, "Loading tours…");
    try {
        const tours = await getJSON("/api/tours");
        homeTours.textContent = "";
        tours.slice(0, 3).forEach((tour) => {
            homeTours.append(createHomeCard(tour));
        });
        showStatus(homeStatus, tours.length === 0 ? "No tours available yet." : "");
    } catch (error) {
        showStatus(homeStatus, "Could not load tours. " + error.message, "error");
    }
}

if (homeTours) {
    loadHomeTours();
}
