const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const unitBtn = document.getElementById("unitBtn");

let isFahrenheit = false;
let currentTemperature = 0;
let forecastData = [];

// Sample weather data
const sampleWeather = {
    city: "Coimbatore",
    temperature: 30,
    condition: "Sunny",
    wind: 12,
    humidity: 65
};

// Weather condition
function getWeatherCondition(code) {
    if (code === 0) return "☀️ Sunny";
    if (code <= 3) return "⛅ Cloudy";
    if (code <= 48) return "🌫️ Foggy";
    if (code <= 67) return "🌧️ Rainy";
    if (code <= 77) return "❄️ Snowy";
    if (code <= 82) return "🌦️ Rain Showers";
    if (code <= 86) return "❄️ Snow Showers";
    if (code >= 95) return "⛈️ Thunderstorm";
    return "🌤️ Cloudy";
}

// Render current weather
function renderCurrent(data) {
    currentTemperature = data.temperature;

    document.getElementById("city").textContent = data.city;

    const temp = isFahrenheit
        ? (data.temperature * 9 / 5 + 32).toFixed(1) + "°F"
        : data.temperature.toFixed(1) + "°C";

    document.getElementById("temperature").textContent = temp;
    document.getElementById("condition").textContent = data.condition;
    document.getElementById("wind").textContent =
        "Wind Speed: " + data.wind + " km/h";
    document.getElementById("humidity").textContent =
        "Humidity: " + data.humidity + "%";

    unitBtn.textContent = isFahrenheit ? "Switch to °C" : "Switch to °F";
}

// Render 7-day forecast
function renderForecast(days) {
    const container = document.getElementById("forecastContainer");
    container.innerHTML = "";

    days.forEach(day => {
        const card = document.createElement("div");
        card.className = "forecast-card";

        const maxTemp = isFahrenheit
            ? (day.max * 9 / 5 + 32).toFixed(1) + "°F"
            : day.max.toFixed(1) + "°C";

        const minTemp = isFahrenheit
            ? (day.min * 9 / 5 + 32).toFixed(1) + "°F"
            : day.min.toFixed(1) + "°C";

        card.innerHTML = `
            <h3>${day.date}</h3>
            <p>${getWeatherCondition(day.code)}</p>
            <p>Max: ${maxTemp}</p>
            <p>Min: ${minTemp}</p>
        `;

        container.appendChild(card);
    });
}

// Get weather from API
async function getWeather() {
    const city = cityInput.value.trim();

    if (!city) {
        alert("Please enter a city name!");
        return;
    }

    try {
        searchBtn.textContent = "Loading...";

        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) throw new Error("Location error");

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            alert("City not found!");
            return;
        }

        const place = geoData.results[0];

        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=7`;

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) throw new Error("Weather error");

        const weatherData = await weatherResponse.json();
        const current = weatherData.current;

        const currentData = {
            city: place.name,
            temperature: current.temperature_2m,
            condition: getWeatherCondition(current.weather_code),
            wind: current.wind_speed_10m,
            humidity: current.relative_humidity_2m
        };

        renderCurrent(currentData);

        forecastData = weatherData.daily.time.map((date, i) => ({
            date: new Date(date + "T00:00:00")
                .toLocaleDateString("en-US", { weekday: "short" }),
            max: weatherData.daily.temperature_2m_max[i],
            min: weatherData.daily.temperature_2m_min[i],
            code: weatherData.daily.weather_code[i]
        }));

        renderForecast(forecastData);

    } catch (error) {
        alert("Unable to fetch weather. Please try again.");
        console.error(error);
    } finally {
        searchBtn.textContent = "Search";
    }
}

// Celsius / Fahrenheit toggle
unitBtn.addEventListener("click", () => {
    isFahrenheit = !isFahrenheit;

    renderCurrent({
        city: document.getElementById("city").textContent,
        temperature: currentTemperature,
        condition: document.getElementById("condition").textContent,
        wind: document.getElementById("wind").textContent.replace("Wind Speed: ", "").replace(" km/h", ""),
        humidity: document.getElementById("humidity").textContent.replace("Humidity: ", "").replace("%", "")
    });

    renderForecast(forecastData);
});

// Search button
searchBtn.addEventListener("click", getWeather);

cityInput.addEventListener("keydown", event => {
    if (event.key === "Enter") getWeather();
});

// Initial display
renderCurrent(sampleWeather);
getWeather();