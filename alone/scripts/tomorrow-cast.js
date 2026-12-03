import { fetchForecastData } from "./data.js";

const CONDITION_IMAGES = {
    atmosphere: "atmosphere",
    ash: "atmosphere",
    clear: "clear",
    clouds: "clouds",
    drizzle: "drizzle",
    dust: "atmosphere",
    fog: "atmosphere",
    haze: "atmosphere",
    mist: "atmosphere",
    rain: "rain",
    sand: "atmosphere",
    smoke: "atmosphere",
    snow: "snow",
    squall: "rain",
    thunderstorm: "rain",
    tornado: "rain"
};

function getLocalDateKey(timestamp, timezoneOffset) {
    const date = new Date((timestamp + timezoneOffset) * 1000);
    const month = String(date.getUTCMonth() + 1).padStart(2, "0");
    const day = String(date.getUTCDate()).padStart(2, "0");
    return `${date.getUTCFullYear()}-${month}-${day}`;
}

function getTomorrowDateKey(timestamp, timezoneOffset) {
    const date = new Date((timestamp + timezoneOffset) * 1000);
    date.setUTCDate(date.getUTCDate() + 1);
    const month = String(date.getUTCMonth() + 1).padStart(2, "0");
    const day = String(date.getUTCDate()).padStart(2, "0");
    return `${date.getUTCFullYear()}-${month}-${day}`;
}

function getMostCommon(counts) {
    return [...counts.entries()].sort((first, second) => second[1] - first[1])[0][0];
}

function generateTomorrowOverview(forecast) {
    if (forecast.length === 0) {
        throw new Error("No forecast entries were returned for tomorrow.");
    }

    const descriptions = new Map();
    const conditions = new Map();
    forecast.forEach((entry) => {
        const description = entry.weather?.[0]?.description ?? "Variable conditions";
        const condition = entry.weather?.[0]?.main ?? "Clouds";
        descriptions.set(description, (descriptions.get(description) ?? 0) + 1);
        conditions.set(condition, (conditions.get(condition) ?? 0) + 1);
    });

    const maxTemp = Math.max(...forecast.map((entry) => entry.main.temp_max));
    const minTemp = Math.min(...forecast.map((entry) => entry.main.temp_min));
    const willPrecipitate = forecast.some((entry) =>
        entry.pop >= 0.4 || ["Rain", "Drizzle", "Snow", "Thunderstorm"].includes(entry.weather?.[0]?.main)
    );

    return {
        maxTemp,
        minTemp,
        condition: getMostCommon(descriptions),
        main: getMostCommon(conditions),
        note: willPrecipitate ? "Precipitation is possible tomorrow." : "No significant precipitation expected."
    };
}

async function extractTomorrowForecast(cityName) {
    const data = await fetchForecastData(cityName);
    if (data?.error || !Array.isArray(data?.list) || !Number.isFinite(data?.city?.timezone)) {
        throw new Error("The weather service returned incomplete forecast data.");
    }

    const now = Math.floor(Date.now() / 1000);
    const timezoneOffset = data.city.timezone;
    const tomorrowKey = getTomorrowDateKey(now, timezoneOffset);
    const forecast = data.list.filter((entry) =>
        getLocalDateKey(entry.dt, timezoneOffset) === tomorrowKey
    );

    return forecast;
}

export async function renderTmForecast(cityName = "New York") {
    const card = document.querySelector(".tomorrow-card");
    const heading = card?.querySelector(".condition-note");
    const temperature = card?.querySelector(".tomorrow-temp");
    const note = card?.querySelector(".tomorrow-condition");
    const image = card?.querySelector("img");
    const high = temperature?.querySelector(".tomorrow-high-value");
    const low = temperature?.querySelector(".tomorrow-low");

    if (!card || !heading || !temperature || !note || !image || !high || !low) {
        throw new Error("Tomorrow forecast elements are missing from the page.");
    }

    try {
        const forecast = await extractTomorrowForecast(cityName);
        const overview = generateTomorrowOverview(forecast);
        const imageName = CONDITION_IMAGES[overview.main.toLowerCase()] ?? "clouds";

        heading.textContent = overview.condition.charAt(0).toUpperCase() + overview.condition.slice(1);
        high.textContent = `${Math.round(overview.maxTemp)}°`;
        low.textContent = `Low ${Math.round(overview.minTemp)}°C`;
        note.textContent = overview.note;
        card.dataset.condition = imageName;
        image.src = new URL(`../images/conditions/${imageName}.svg`, import.meta.url).href;
        image.alt = "";
    } catch (error) {
        heading.textContent = "Forecast unavailable";
        note.textContent = "Tomorrow's weather could not be loaded.";
        console.error("Unable to load tomorrow's forecast:", error);
    }
}
