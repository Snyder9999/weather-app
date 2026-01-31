/**
 * Weather App - Vanilla JS with Open-Meteo API (No Key Required)
 */

const GEO_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';

// DOM Elements
const cityInput = document.getElementById('city-input');
const locationBtn = document.getElementById('location-btn');
const weatherDisplay = document.getElementById('weather-display');
const loading = document.getElementById('loading');
const errorMessage = document.getElementById('error-message');

// UI Elements to update
const cityNameEl = document.getElementById('city-name');
const dateEl = document.getElementById('date-today');
const tempEl = document.getElementById('temperature');
const descEl = document.getElementById('weather-desc');
const iconEl = document.getElementById('weather-icon');
const humidityEl = document.getElementById('humidity');
const windEl = document.getElementById('wind-speed');
const pressureEl = document.getElementById('pressure');
const visibilityEl = document.getElementById('visibility');

// WMO Weather interpretation codes mapping
const weatherCodes = {
    0: { desc: 'Clear sky', icon: '01' },
    1: { desc: 'Mainly clear', icon: '02' },
    2: { desc: 'Partly cloudy', icon: '02' },
    3: { desc: 'Overcast', icon: '03' },
    45: { desc: 'Fog', icon: '50' },
    48: { desc: 'Depositing rime fog', icon: '50' },
    51: { desc: 'Light drizzle', icon: '09' },
    53: { desc: 'Moderate drizzle', icon: '09' },
    55: { desc: 'Dense drizzle', icon: '09' },
    61: { desc: 'Slight rain', icon: '10' },
    63: { desc: 'Moderate rain', icon: '10' },
    65: { desc: 'Heavy rain', icon: '10' },
    71: { desc: 'Slight snow fall', icon: '13' },
    73: { desc: 'Moderate snow fall', icon: '13' },
    75: { desc: 'Heavy snow fall', icon: '13' },
    95: { desc: 'Thunderstorm', icon: '11' },
};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    getUserLocation();

    cityInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            const city = cityInput.value.trim();
            if (city) {
                getWeatherByCity(city);
                cityInput.value = '';
            }
        }
    });

    locationBtn.addEventListener('click', getUserLocation);
});

async function getWeatherByCity(city) {
    showLoading();
    try {
        // Step 1: Geocoding (City -> Lat/Lon)
        const geoResponse = await fetch(`${GEO_URL}?name=${city}&count=1&language=en&format=json`);
        const geoData = await geoResponse.json();

        if (geoData.results && geoData.results.length > 0) {
            const { latitude, longitude, name, country_code } = geoData.results[0];
            const fullCityName = `${name}, ${country_code}`;

            // Step 2: Fetch Weather
            fetchWeatherData(latitude, longitude, fullCityName);
        } else {
            showError();
        }
    } catch (error) {
        console.error('Geocoding error:', error);
        showError();
    }
}

async function fetchWeatherData(lat, lon, cityName) {
    try {
        const response = await fetch(`${WEATHER_URL}?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,surface_pressure,visibility&units=metric`);
        const data = await response.json();

        if (data.current) {
            updateUI(data.current, cityName);
        } else {
            showError();
        }
    } catch (error) {
        console.error('Weather fetch error:', error);
        showError();
    }
}

function getUserLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                // For geolocation, we don't have a city name readily available from Open-Meteo Forecast
                // We could use reverse geocoding, but for simplicity, we'll label it "Your Location"
                fetchWeatherData(latitude, longitude, "Your Location");
            },
            (error) => {
                console.warn('Geolocation error:', error);
                getWeatherByCity('London');
            }
        );
    } else {
        getWeatherByCity('London');
    }
}

function updateUI(current, cityName) {
    hideLoading();
    hideError();
    weatherDisplay.classList.remove('hidden');

    const { temperature_2m, relative_humidity_2m, weather_code, wind_speed_10m, surface_pressure, visibility } = current;
    const date = new Date();
    const options = { weekday: 'long', day: 'numeric', month: 'short' };

    cityNameEl.textContent = cityName;
    dateEl.textContent = date.toLocaleDateString('en-US', options);
    tempEl.textContent = Math.round(temperature_2m);

    // Map WMO code to description and icon
    const codeInfo = weatherCodes[weather_code] || { desc: 'Unknown', icon: '01' };
    descEl.textContent = codeInfo.desc;

    // Use OpenWeatherMap icon set for visual consistency (they are public via URL)
    iconEl.src = `https://openweathermap.org/img/wn/${codeInfo.icon}d@4x.png`;

    humidityEl.textContent = `${relative_humidity_2m}%`;
    windEl.textContent = `${Math.round(wind_speed_10m)} km/h`;
    pressureEl.textContent = `${Math.round(surface_pressure)} hPa`;
    visibilityEl.textContent = `${(visibility / 1000).toFixed(1)} km`;
}

function showLoading() {
    loading.classList.remove('hidden');
    weatherDisplay.classList.add('hidden');
    errorMessage.classList.add('hidden');
}

function hideLoading() {
    loading.classList.add('hidden');
}

function showError() {
    hideLoading();
    weatherDisplay.classList.add('hidden');
    errorMessage.classList.remove('hidden');
}

function hideError() {
    errorMessage.classList.add('hidden');
}
