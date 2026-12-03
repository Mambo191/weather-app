import { renderSide } from "./right-panel.js";
import { renderMain } from "./main.js";
import { validateCity } from "./data.js";

const DEFAULT_CITY = "New York";
const REFRESH_RATE = 30 * 60 * 1000;
const searchForm = document.querySelector("#city-search-form");
const searchInput = searchForm?.querySelector("input");
const searchStatus = document.querySelector("#search-status");
const searchValidation = document.querySelector("#city-search-validation");
const dashboard = document.querySelector("#dashboard");
const loaderTitle = document.querySelector("#loader-title");
const loaderMessage = document.querySelector("#loader-message");
const retryButton = document.querySelector("#loader-retry");

if (!searchForm || !searchInput || !searchStatus || !searchValidation || !dashboard
    || !loaderTitle || !loaderMessage || !retryButton) {
    throw new Error("The dashboard loading or city search elements are missing from the page.");
}

let activeCity = searchInput.value.trim() || DEFAULT_CITY;
let cityValidationAttempt = 0;

async function updateCityData(cityName) {
    const results = await Promise.allSettled([
        renderSide(cityName),
        renderMain(cityName)
    ]);
    const failedLoad = results.find((result) => result.status === "rejected");
    if (failedLoad) {
        throw failedLoad.reason;
    }
}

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
        await updateCityData(cityName);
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

function animateDataUpdate() {
    dashboard.classList.remove("is-refreshing");
    window.requestAnimationFrame(() => {
        dashboard.classList.add("is-refreshing");
        window.setTimeout(() => dashboard.classList.remove("is-refreshing"), 450);
    });
}

async function refreshCity(cityName) {
    document.body.setAttribute("aria-busy", "true");
    dashboard.setAttribute("aria-busy", "true");
    searchStatus.textContent = `Refreshing weather for ${cityName}.`;

    try {
        await updateCityData(cityName);
        searchStatus.textContent = `Weather refreshed for ${cityName}.`;
    } catch (error) {
        searchStatus.textContent = `Some weather data could not be refreshed for ${cityName}. Showing the latest available data.`;
        console.error(`Unable to refresh dashboard for ${cityName}:`, error);
    } finally {
        animateDataUpdate();
        document.body.setAttribute("aria-busy", "false");
        dashboard.setAttribute("aria-busy", "false");
    }
}

let cityLoadQueue = Promise.resolve();
let pendingCityLoads = 0;
let refreshQueued = false;

function queueCityLoad(cityName) {
    pendingCityLoads += 1;
    cityLoadQueue = cityLoadQueue
        .then(() => loadCity(cityName))
        .finally(() => {
            pendingCityLoads -= 1;
        });
}

function queueRefresh() {
    if (refreshQueued || pendingCityLoads > 0 || document.body.dataset.loadState !== "ready") {
        return;
    }

    refreshQueued = true;
    cityLoadQueue = cityLoadQueue
        .then(() => {
            if (pendingCityLoads === 0 && document.body.dataset.loadState === "ready") {
                return refreshCity(activeCity);
            }
        })
        .finally(() => {
            refreshQueued = false;
        });
}

retryButton.addEventListener("click", () => queueCityLoad(activeCity));

searchInput.addEventListener("input", () => {
    searchInput.setCustomValidity("");
    searchInput.removeAttribute("aria-invalid");
    searchValidation.hidden = true;
    cityValidationAttempt += 1;
});

searchForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const cityName = searchInput.value.trim();
    searchInput.value = "";
    if (!cityName) {
        searchInput.setCustomValidity("Enter a city name.");
        searchInput.setAttribute("aria-invalid", "true");
        searchValidation.dataset.state = "error";
        searchValidation.textContent = "Enter a city name.";
        searchValidation.hidden = false;
        searchStatus.textContent = "Enter a city name.";
        searchInput.reportValidity();
        return;
    }

    searchInput.value = cityName;
    searchInput.setCustomValidity("");
    searchInput.removeAttribute("aria-invalid");
    const attempt = ++cityValidationAttempt;
    searchValidation.dataset.state = "checking";
    searchValidation.textContent = `Checking ${cityName}...`;
    searchValidation.hidden = false;
    searchStatus.textContent = `Checking whether ${cityName} is a valid location.`;

    try {
        const isValidCity = await validateCity(cityName);
        if (attempt !== cityValidationAttempt || searchInput.value.trim() !== cityName) {
            return;
        }
        if (!isValidCity) {
            searchValidation.dataset.state = "error";
            searchValidation.textContent = `"${cityName}" wasn't found. Check the spelling and try again.`;
            searchStatus.textContent = `${cityName} was not found.`;
            searchInput.setAttribute("aria-invalid", "true");
            searchInput.focus();
            return;
        }

        searchValidation.hidden = true;
        searchInput.removeAttribute("aria-invalid");
        queueCityLoad(cityName);
    } catch (error) {
        if (attempt !== cityValidationAttempt) {
            return;
        }
        searchValidation.dataset.state = "error";
        searchValidation.textContent = `Couldn't verify "${cityName}". Check your connection and try again.`;
        searchInput.focus();
        searchStatus.textContent = `Could not verify ${cityName}.`;
        console.error(`Unable to validate city ${cityName}:`, error);
    }
});

if (!searchInput.value.trim()) {
    searchInput.value = DEFAULT_CITY;
}

queueCityLoad(searchInput.value.trim());
window.setInterval(queueRefresh, REFRESH_RATE);