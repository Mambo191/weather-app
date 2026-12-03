export async function fetchData(cityName="New York") {
    const response = await fetch(`http://127.0.0.1:8000/data?city_name=${encodeURIComponent(cityName)}`);
    const data = await response.json();
    return data;
}

export async function fetchForecastData(cityName="New York") {
    const response = await fetch(`http://127.0.0.1:8000/forecast-data?city_name=${encodeURIComponent(cityName)}`);
    const data = await response.json();
    console.log(data);
    return data
}
