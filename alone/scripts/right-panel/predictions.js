import { fetchForecastData } from "../data.js";
import { getConditionIcon, getConditionImageName } from "../weather-condition.js";

function getLocalDateKey(timestamp, timezoneOffset) {
    const date = new Date((timestamp + timezoneOffset) * 1000);
    const month = String(date.getUTCMonth() + 1).padStart(2, "0");
    const day = String(date.getUTCDate()).padStart(2, "0");
    return `${date.getUTCFullYear()}-${month}-${day}`;
}

function getMostCommon(values) {
    const counts = new Map();
    values.forEach((value) => counts.set(value, (counts.get(value) ?? 0) + 1));
    return [...counts.entries()].sort((first, second) => second[1] - first[1])[0]?.[0];
}

function formatDateLabel(dateKey) {
    const [year, month, day] = dateKey.split("-").map(Number);
    return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString(undefined, {
        weekday: "short",
        month: "short",
        day: "numeric",
        timeZone: "UTC"
    });
}

function forecastInfo(data, dayLimit) {
    if (data?.error || !Array.isArray(data?.list) || !Number.isFinite(data?.city?.timezone)) {
        throw new Error("The weather service returned incomplete daily forecast data.");
    }

    const timezoneOffset = data.city.timezone;
    const todayKey = getLocalDateKey(Math.floor(Date.now() / 1000), timezoneOffset);
    const groupedForecasts = new Map();

    data.list.forEach((entry) => {
        if (!Number.isFinite(entry.dt) || !Number.isFinite(entry.main?.temp_min)
            || !Number.isFinite(entry.main?.temp_max) || !entry.weather?.[0]?.main) {
            throw new Error("The weather service returned an invalid daily forecast entry.");
        }

        const dateKey = getLocalDateKey(entry.dt, timezoneOffset);
        if (dateKey <= todayKey) {
            return;
        }

        if (!groupedForecasts.has(dateKey)) {
            groupedForecasts.set(dateKey, []);
        }
        groupedForecasts.get(dateKey).push(entry);
    });

    return [...groupedForecasts.entries()]
        .sort(([firstDate], [secondDate]) => firstDate.localeCompare(secondDate))
        .slice(0, dayLimit)
        .map(([dateKey, entries]) => {
            const condition = getMostCommon(entries.map((entry) => entry.weather[0].main));
            const conditionEntries = entries.filter((entry) => entry.weather[0].main === condition);
            const description = getMostCommon(conditionEntries.map((entry) =>
                entry.weather[0].description ?? condition
            ));

            return {
                date: formatDateLabel(dateKey),
                condition,
                description: description.charAt(0).toUpperCase() + description.slice(1),
                high: Math.max(...entries.map((entry) => entry.main.temp_max)),
                low: Math.min(...entries.map((entry) => entry.main.temp_min))
            };
        });
}

export async function renderWeatherPrediction(cityName) {
    const container = document.querySelector(".daily-forecast");
    const cards = container ? [...container.querySelectorAll(".day-card")] : [];

    if (!container || cards.length === 0) {
        throw new Error("Daily forecast elements are missing from the page.");
    }

    const data = await fetchForecastData(cityName);
    const forecasts = forecastInfo(data, cards.length);
    if (forecasts.length === 0) {
        throw new Error("No upcoming daily forecasts were returned.");
    }

    cards.forEach((card, index) => {
        const forecast = forecasts[index];
        const icon = card.querySelector(".day-icon");
        const date = card.querySelector(".day-date");
        const condition = card.querySelector(".day-condition");
        const high = card.querySelector(".day-high");
        const low = card.querySelector(".day-low");

        if (!icon || !date || !condition || !high || !low) {
            throw new Error("A daily forecast card is missing required elements.");
        }

        card.hidden = !forecast;
        if (!forecast) {
            return;
        }

        icon.dataset.condition = getConditionImageName(forecast.condition);
        icon.textContent = getConditionIcon(forecast.condition);
        date.textContent = forecast.date;
        condition.textContent = forecast.description;
        high.textContent = `${Math.round(forecast.high)}°`;
        low.textContent = `/ ${Math.round(forecast.low)}°`;
    });
}