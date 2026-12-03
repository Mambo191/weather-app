function getCityQuery(cityName) {
    if (typeof cityName !== "string" || !cityName.trim()) {
        throw new TypeError("A city name is required to fetch weather data.");
    }

    return encodeURIComponent(cityName.trim());
}

export async function fetchData(cityName) {
    const response = await fetch(`http://127.0.0.1:8000/data?city_name=${getCityQuery(cityName)}`);
    const data = await response.json();
    return data;
}

export async function fetchForecastData(cityName) {
    const response = await fetch(`http://127.0.0.1:8000/forecast-data?city_name=${getCityQuery(cityName)}`);
    const data = await response.json();
    return data;
}

export async function validateCity(cityName) {
    const data = await fetchForecastData(cityName);
    if (!data?.error && Array.isArray(data?.list) && data.list.length > 0) {
        return true;
    }
    if (String(data?.info?.cod) === "404") {
        return false;
    }

    throw new Error("The weather service could not validate this city.");
}
