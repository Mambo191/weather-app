import { fetchData  } from "../data.js";
import { getConditionIcon, getConditionImageName } from "../weather-condition.js";

export async function renderWeatherCard(cityName) {
    let data = await fetchData(cityName);
    data = data.weather;
    const condition = data.weather[0].main.toLowerCase();
    const imageName = getConditionImageName(condition);
    document.querySelector(".current-card").dataset.condition = imageName;
    document.querySelector(".current-card .card-illustration").src =
        `images/conditions/${imageName}.svg`;
    document.querySelector(".condition-pill").textContent = data.weather[0].main;
    document.querySelector(".temperature").innerHTML = `
        ${data.main.temp.toFixed(1)}
        <span>°C</span>
        `;
    document.querySelector(".weather-icon").textContent = getConditionIcon(condition);
    document.querySelector(".condition").textContent = data.weather[0].description;
    document.querySelector(".pressure").innerHTML = `${data.main.pressure} <small>mb</small>`;
    document.querySelector(".visibility").innerHTML = `${(data.visibility / 1000).toFixed(1)} <small>km</small>`;
    document.querySelector(".humidity").innerHTML = `${data.main.humidity}<small>%</small>`;

};
