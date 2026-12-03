import { renderWeatherCard } from "./main/current-weather.js";
import { renderAirCard } from "./main/air-quality.js";
import { renderForecast } from "./main/weather-forecast.js";
import { renderTmForecast } from "./main/tomorrow-cast.js";



export async function renderMain(cityName) {
    if (!cityName?.trim()) {
        throw new Error("A city name is required to load the dashboard.");
    }

    await Promise.all([
        renderWeatherCard(cityName),
        renderAirCard(cityName),
        renderForecast(cityName),
        renderTmForecast(cityName)
    ]);

    const locationName = document.querySelector(".location-name");
    if (!locationName) {
        throw new Error("The dashboard location label is missing.");
    }
    locationName.textContent = cityName;
}