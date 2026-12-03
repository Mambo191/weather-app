import { renderTopSumarry } from "./right-panel/today-summary.js";
import { renderSunGraphic } from "./right-panel/sun-graphic.js";
import { renderWeatherPrediction } from "./right-panel/predictions.js";

export async function renderSide(cityData) {
    await Promise.all([
        renderTopSumarry(cityData),
        renderSunGraphic(cityData),
        renderWeatherPrediction(cityData)
    ]);
}