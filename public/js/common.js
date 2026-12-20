// Shared HTTP and DOM helpers (Weeks 10 and 12).
async function getJSON(url) {
    const response = await fetch(url);
    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.error || "HTTP error " + response.status);
    }
    return data;
}

async function sendJSON(url, method, data) {
    const response = await fetch(url, {
        method: method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    });
    const result = await response.json();
    if (!response.ok) {
        throw new Error(result.error || "HTTP error " + response.status);
    }
    return result;
}

function createElementWithText(tag, className, text) {
    const element = document.createElement(tag);
    element.className = className;
    element.textContent = text;
    return element;
}

function showStatus(element, message, type = "") {
    element.hidden = message === "";
    element.textContent = message;
    element.classList.remove("error", "success");
    if (type !== "") {
        element.classList.add(type);
    }
}

function formatPrice(price) {
    return Number(price).toLocaleString("en-US") + " KZT";
}

function todayDate() {
    const today = new Date();
    return today.getFullYear() + "-" +
        String(today.getMonth() + 1).padStart(2, "0") + "-" +
        String(today.getDate()).padStart(2, "0");
}
