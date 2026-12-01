const apiKey = "c366855a807a82c3e9fad9e597a4982e";

const apiUrl = `https://api.openweathermap.org/data/2.5/weather?appid=${apiKey}&units=metric`;

let cityName = 'new york';

const weatherIcon = document.querySelector(".weather-icon");

async function checkWeather() {
    try {
        const response = await fetch(`${apiUrl}&q=${encodeURIComponent(cityName)}`);
        if (!response.ok) {
            document.querySelector(".error").textContent = "Invalid Name";
            throw Error(`HTTP error! Status: ${response.status}`)
        };
        let data = await response.json();
        
        document.querySelector(".city").textContent = data.name;
        document.querySelector(".temp").textContent = `${(data.main.temp).toFixed(1)}°C`;
        document.querySelector(".humidity").textContent = `${data.main.humidity}%`;
        document.querySelector(".wind").textContent = `${(data.wind.speed * 3.6).toFixed(1)}km/hr`;
        weatherIcon.src = `images/${data.weather[0].main.toLowerCase()}.png`;
        
        document.querySelector(".weather").classList.add("weather-display");

    } catch (error) {
        console.log("An error occured: " + error.message);
    }
};

const searchBox = document.getElementById("search-box");
const searchBtn = document.querySelector(".search button");

function renderPage() {
    let city = searchBox.value;
    if (!/^[a-zA-Z\s]+$/.test(city)) {
        document.querySelector(".error").textContent = "Invalid Name";
        searchBox.value = "";
    } else {
        document.querySelector(".error").textContent = "";
        cityName = city;
        searchBox.value = "";
        setInterval(checkWeather, 5000);
    }
}

searchBox.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {renderPage()}
});

searchBtn.addEventListener("click", renderPage);

