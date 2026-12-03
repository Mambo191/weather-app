import { fetchData } from "../data.js";

const airQualityCases = {
    1: {
        label: "Good",
        message: "Fresh air for your day outside! ☀️",
        image: "low.svg"
    },
    2: {
        label: "Fair",
        message: "Fair air quality, looking good overall. 👍",
        image: "mid.svg"
    },
    3: {
        label: "Moderate",
        message: "Moderate air quality—fine for most, but keep an eye out if you're sensitive. 🌥️",
        image: "mid.svg"
    },
    4: {
        label: "Poor",
        message: "Poor air quality; you might want to limit time outdoors. 😷",
        image: "Green Pollution_ Factory Air Pollution Flat Vector Background.svg"
    },
    5: {
        label: "Very poor",
        message: "Very poor air quality; best to stay indoors today. 🏠",
        image: "Green Pollution_ Factory Air Pollution Flat Vector Background.svg"
    }
};
const boundScaleMarkers = new WeakSet();

function getWindDirection(degrees) {
    const directions = [
        "N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE",
        "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"
    ];

    return directions[Math.round(degrees / 22.5) % directions.length];
}

function updateScale(aqi, label) {
    const scale = document.querySelector(".air-scale");
    const marker = scale.querySelector(".scale-marker");

    marker.style.left = `${((aqi - 0.5) / 5) * 100}%`;
    marker.querySelector(".scale-marker-value").textContent = String(aqi);
    marker.setAttribute("aria-label", `Current air quality index ${aqi} of 5: ${label}`);
    marker.setAttribute("title", `AQI ${aqi} - ${label}`);
    const tooltip = scale.querySelector(".scale-tooltip");
    tooltip.textContent = `AQI ${aqi} - ${label}`;

    const isExpanded = marker.getAttribute("aria-expanded") === "true";
    marker.setAttribute("aria-expanded", String(isExpanded));
    tooltip.setAttribute("aria-hidden", String(!isExpanded));
    scale.classList.toggle("is-expanded", isExpanded);
}

export async function renderAirCard(cityName) {
    const data = await fetchData(cityName);
    const airReading = data.air_pollution?.list?.[0];
    const weather = data.weather;
    const aqi = airReading?.main?.aqi;

    if (!Number.isInteger(aqi) || !airQualityCases[aqi]) {
        throw new Error("The weather service returned an invalid air quality index.");
    }
    if (!weather?.wind || !Number.isFinite(weather.wind.speed) || !Number.isFinite(weather.wind.deg)) {
        throw new Error("The weather service returned incomplete wind data.");
    }

    const airCase = airQualityCases[aqi];
    const components = airReading.components;
    const highestPollutant = Object.entries(components || {}).sort((a, b) => b[1] - a[1])[0]?.[0];
    const windSpeed = (weather.wind.speed * 3.6).toFixed(1);
    const airCard = document.querySelector(".air-card");
    const marker = airCard.querySelector(".scale-marker");
    const image = airCard.querySelector(".card-illustration");
    const windArrow = airCard.querySelector(".wind-arrow");

    airCard.dataset.aqiLevel = String(aqi);
    airCard.querySelector(".condition-pill").textContent = airCase.label;
    airCard.querySelector(".main-pollutant").textContent = highestPollutant
        ? highestPollutant.toUpperCase()
        : "Unavailable";
    airCard.querySelector(".wind-speed").textContent = `${windSpeed} km/h`;
    airCard.querySelector(".wind-direction").textContent = getWindDirection(weather.wind.deg);
    airCard.querySelector(".aqi").textContent = String(aqi);
    airCard.querySelector(".air-description").textContent = airCase.message;
    image.src = new URL(
        `../../images/air_pollution_cases/${encodeURIComponent(airCase.image)}`,
        import.meta.url
    ).href;
    image.alt = `${airCase.label} air quality illustration`;
    windArrow.style.transform = `rotate(${weather.wind.deg}deg)`;
    updateScale(aqi, airCase.label);

    if (!boundScaleMarkers.has(marker)) {
        marker.addEventListener("click", () => {
            const isExpanded = marker.getAttribute("aria-expanded") !== "true";
            marker.setAttribute("aria-expanded", String(isExpanded));
            airCard.querySelector(".scale-tooltip").setAttribute("aria-hidden", String(!isExpanded));
            airCard.querySelector(".air-scale").classList.toggle("is-expanded", isExpanded);
        });
        boundScaleMarkers.add(marker);
    }
}
