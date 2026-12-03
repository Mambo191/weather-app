function getCityQuery(cityName) {
    if (typeof cityName !== "string" || !cityName.trim()) {
        throw new TypeError("A city name is required to fetch weather data.");
    }

    return encodeURIComponent(cityName.trim());
}

function isCityNotFound(data) {
    return String(data?.info?.cod ?? data?.cod) === "404";
}

export class CityNotFoundError extends Error {
    constructor(cityName) {
        super(`No weather forecast was found for ${cityName}.`);
        this.name = "CityNotFoundError";
    }
}

export async function init(cityName) {
    const cityQuery = getCityQuery(cityName);
    const normalizedCity = cityName.trim();
    const [currentResponse, forecastResponse] = await Promise.all([
        fetch(`http://127.0.0.1:8000/data?city_name=${cityQuery}`),
        fetch(`http://127.0.0.1:8000/forecast-data?city_name=${cityQuery}`)
    ]);
    const [current, forecast] = await Promise.all([
        currentResponse.json(),
        forecastResponse.json()
    ]);

    if (isCityNotFound(current) || isCityNotFound(forecast)) {
        throw new CityNotFoundError(normalizedCity);
    }
    if (!currentResponse.ok || !forecastResponse.ok || current?.context || forecast?.error) {
        throw new Error("The weather service could not load data for this city.");
    }
    if (!current?.weather || !current?.air_pollution
        || !Array.isArray(forecast?.list) || !Number.isFinite(forecast?.city?.timezone)) {
        throw new Error("The weather service returned incomplete city data.");
    }

    return {
        cityName: normalizedCity,
        current,
        forecast
    };
}
