const weatherSummaryMap = {
    Clear: "sunny spells",
    Clouds: "mostly cloudy skies",
    Rain: "rainy periods",
    Drizzle: "light passing drizzle",
    Thunderstorm: "stormy conditions",
    Snow: "snowy weather",
    Mist: "misty conditions",
    Fog: "foggy conditions",
    Haze: "hazy skies",
    Dust: "dusty conditions",
    Smoke: "smoky skies",
    Squall: "squally conditions",
    Tornado: "tornadic conditions"
};

function getLocalDateKey(timestamp, timezoneOffset) {
    const date = new Date((timestamp + timezoneOffset) * 1000);
    const month = String(date.getUTCMonth() + 1).padStart(2, "0");
    const day = String(date.getUTCDate()).padStart(2, "0");
    return `${date.getUTCFullYear()}-${month}-${day}`;
}

function getTodayOverview(dayForecast) {
    const conditionCounts = new Map();
    dayForecast.forEach((entry) => {
        const condition = entry.weather?.[0]?.main;
        if (condition) {
            conditionCounts.set(condition, (conditionCounts.get(condition) ?? 0) + 1);
        }
    });

    const main = [...conditionCounts.entries()]
        .sort((first, second) => second[1] - first[1])[0]?.[0];
    const temperatures = dayForecast.map((entry) => entry.main?.temp_max).filter(Number.isFinite);
    if (!main || temperatures.length === 0) {
        throw new Error("The weather service returned incomplete daily forecast data.");
    }

    return {
        main,
        temp: Math.max(...temperatures)
    };
}

function getCurrentOverview(data) {
    const weather = data?.weather;
    const main = weather?.weather?.[0]?.main;
    if (data?.context || !main || !Number.isFinite(weather?.main?.temp)) {
        throw new Error("The weather service returned incomplete current conditions.");
    }

    return {
        main,
        temp: weather.main.temp
    };
}

function getTodayOverviewForCity(data, currentData) {
    if (data?.error || !Array.isArray(data?.list) || !Number.isFinite(data?.city?.timezone)) {
        throw new Error("The weather service returned incomplete forecast data.");
    }

    const now = Math.floor(Date.now() / 1000);
    const todayKey = getLocalDateKey(now, data.city.timezone);
    const dayForecast = data.list.filter((entry) =>
        getLocalDateKey(entry.dt, data.city.timezone) === todayKey
    );

    return dayForecast.length > 0
        ? getTodayOverview(dayForecast)
        : getCurrentOverview(currentData);
}

export async function renderTopSumarry(cityData) {
    const overview = getTodayOverviewForCity(cityData.forecast, cityData.current);
    const temperature = document.querySelector(".summary-temp");
    const condition = document.querySelector(".today-summary div h2");
    const place = document.querySelector(".place-name");

    if (!temperature || !condition || !place) {
        throw new Error("Today's summary elements are missing from the page.");
    }

    const unit = document.createElement("span");
    unit.textContent = "C";
    temperature.replaceChildren(document.createTextNode(`${Math.round(overview.temp)}°`), unit);
    condition.textContent = weatherSummaryMap[overview.main] ?? "variable conditions";
    place.textContent = cityData.cityName;
}
