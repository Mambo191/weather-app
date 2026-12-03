import { renderTopSumarry } from "./right-panel/today-summary.js";
import { renderSunGraphic } from "./right-panel/sun-graphic.js";

export async function renderSide(cityName) {
    await renderTopSumarry(cityName);
    await renderSunGraphic(cityName);
}