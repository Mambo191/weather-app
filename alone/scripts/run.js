import { renderSide } from "./right-panel.js";
import { renderMain } from "./main.js";

const DEFAULT_CITY = "New York";
const searchForm = document.querySelector("#city-search-form");
const searchInput = searchForm?.querySelector("input");
const searchStatus = document.querySelector("#search-status");
const dashboard = document.querySelector("#dashboard");
const loaderTitle = document.querySelector("#loader-title");
const loaderMessage = document.querySelector("#loader-message");
const retryButton = document.querySelector("#loader-retry");

if (!searchForm || !searchInput || !searchStatus || !dashboard
    || !loaderTitle || !loaderMessage || !retryButton) {
    throw new Error("The dashboard loading or city search elements are missing from the page.");
}

let activeCity = searchInput.value.trim() || DEFAULT_CITY;

async function loadCity(cityName) {
    activeCity = cityName;
    document.body.dataset.loadState = "loading";
    document.body.setAttribute("aria-busy", "true");
    dashboard.setAttribute("aria-hidden", "true");
    dashboard.setAttribute("aria-busy", "true");
    loaderTitle.textContent = "Loading your weather";
    loaderMessage.textContent = `Fetching current conditions, air quality, and forecasts for ${cityName}.`;
    retryButton.hidden = true;
    searchStatus.textContent = `Loading weather for ${cityName}.`;
    try {
        const results = await Promise.allSettled([
            renderSide(cityName),
            renderMain(cityName)
        ]);
        const failedLoad = results.find((result) => result.status === "rejected");
        if (failedLoad) {
            throw failedLoad.reason;
        }
        document.body.dataset.loadState = "ready";
        document.body.setAttribute("aria-busy", "false");
        dashboard.setAttribute("aria-hidden", "false");
        dashboard.setAttribute("aria-busy", "false");
        searchStatus.textContent = `Weather loaded for ${cityName}.`;
    } catch (error) {
        document.body.dataset.loadState = "error";
        document.body.setAttribute("aria-busy", "false");
        dashboard.setAttribute("aria-busy", "false");
        loaderTitle.textContent = "Weather could not be loaded";
        loaderMessage.textContent = `We couldn't load weather for ${cityName}. Check your connection and try again.`;
        retryButton.hidden = false;
        searchStatus.textContent = `Weather for ${cityName} could not be loaded.`;
        console.error(`Unable to load dashboard for ${cityName}:`, error);
    }
}

let cityLoadQueue = Promise.resolve();
function queueCityLoad(cityName) {
    cityLoadQueue = cityLoadQueue.then(() => loadCity(cityName));
}

retryButton.addEventListener("click", () => queueCityLoad(activeCity));

searchInput.addEventListener("input", () => {
    searchInput.setCustomValidity("");
});

searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const cityName = searchInput.value.trim();
    if (!cityName) {
        searchInput.setCustomValidity("Enter a city name.");
        searchInput.reportValidity();
        return;
    }

    searchInput.value = cityName;
    queueCityLoad(cityName);
});

if (!searchInput.value.trim()) {
    searchInput.value = DEFAULT_CITY;
}
queueCityLoad(searchInput.value.trim());
