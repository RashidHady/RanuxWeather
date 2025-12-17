// Open-Meteo does not require an API key

const getWeatherBtn = document.getElementById("getWeatherBtn");
const cityInput = document.getElementById("cityInput");

getWeatherBtn.addEventListener("click", getWeather);
cityInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") getWeather();
});

async function getWeather() {
    const city = cityInput.value.trim();
    if (!city) {
        alert("Please enter a city name");
        return;
    }

    // Disable button while fetching to prevent duplicate requests
    getWeatherBtn.disabled = true;

    try {
        // Step 1: Geocoding to get coordinates
        const geoResponse = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1&language=en&format=json`
        );
        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            document.getElementById("weatherResult").innerHTML = "<p>City not found!</p>";
            return;
        }

        const { latitude, longitude, name, country } = geoData.results[0];

        // Step 2: Fetch Weather Data
        const weatherResponse = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`
        );
        const weatherData = await weatherResponse.json();

        if (!weatherData || !weatherData.current_weather) {
            document.getElementById("weatherResult").innerHTML = "<p>Weather data not available.</p>";
            return;
        }

        const current = weatherData.current_weather;
        const description = getWeatherDescription(current.weathercode);

        // Update UI
        document.getElementById("weatherResult").innerHTML = `
            <div class="weather-info">
                <h2>📍 ${name}, ${country}</h2>
                <div class="temp">${current.temperature}°C</div>
                <div class="desc">${description}</div>
            </div>
        `;

    } catch (error) {
        document.getElementById("weatherResult").innerHTML = "<p>Oops! Could not fetch weather data.</p>";
        console.error(error);
    } finally {
        // Re-enable button regardless of outcome
        getWeatherBtn.disabled = false;
    }
}

function getWeatherDescription(code) {
    // WMO Weather interpretation codes (https://open-meteo.com/en/docs)
    const codes = {
        0: "Clear sky",
        1: "Mainly clear",
        2: "Partly cloudy",
        3: "Overcast",
        45: "Fog",
        48: "Depositing rime fog",
        51: "Drizzle: Light",
        53: "Drizzle: Moderate",
        55: "Drizzle: Dense intensity",
        56: "Freezing Drizzle: Light",
        57: "Freezing Drizzle: Dense intensity",
        61: "Rain: Slight",
        63: "Rain: Moderate",
        65: "Rain: Heavy intensity",
        66: "Freezing Rain: Light",
        67: "Freezing Rain: Heavy intensity",
        71: "Snow fall: Slight",
        73: "Snow fall: Moderate",
        75: "Snow fall: Heavy intensity",
        77: "Snow grains",
        80: "Rain showers: Slight",
        81: "Rain showers: Moderate",
        82: "Rain showers: Violent",
        85: "Snow showers: Slight",
        86: "Snow showers: Heavy",
        95: "Thunderstorm: Slight or moderate",
        96: "Thunderstorm with slight hail",
        99: "Thunderstorm with heavy hail"
    };
    return codes[code] || "Unknown";
}
