import { renderTopSumarry } from "./right-panel/today-summary.js";

export async function renderSide(cityName) {
    await renderTopSumarry(cityName);
}