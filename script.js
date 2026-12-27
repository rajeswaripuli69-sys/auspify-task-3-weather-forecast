/* ==========================================
   WEATHER NOW - WEATHER FORECAST APPLICATION
   API: OPEN-METEO
========================================== */

// HTML ELEMENTS
const searchForm = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const message = document.getElementById("message");
const weatherSection = document.getElementById("weatherSection");

const cityName = document.getElementById("cityName");
const weatherDescription = document.getElementById("weatherDescription");
const weatherIcon = document.getElementById("weatherIcon");
const temperature = document.getElementById("temperature");
const feelsLike = document.getElementById("feelsLike");

const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("windSpeed");
const precipitation = document.getElementById("precipitation");

const forecastList = document.getElementById("forecastList");


// WEATHER CODE INFORMATION
function getWeatherInfo(code) {
  const weatherCodes = {
    0: ["Clear Sky", "☀️"],
    1: ["Mainly Clear", "🌤️"],
    2: ["Partly Cloudy", "⛅"],
    3: ["Overcast", "☁️"],
    45: ["Foggy", "🌫️"],
    48: ["Depositing Rime Fog", "🌫️"],
    51: ["Light Drizzle", "🌦️"],
    53: ["Moderate Drizzle", "🌦️"],
    55: ["Dense Drizzle", "🌧️"],
    56: ["Freezing Drizzle", "🌧️"],
    57: ["Dense Freezing Drizzle", "🌧️"],
    61: ["Slight Rain", "🌧️"],
    63: ["Moderate Rain", "🌧️"],
    65: ["Heavy Rain", "🌧️"],
    66: ["Freezing Rain", "🌧️"],
    67: ["Heavy Freezing Rain", "🌧️"],
    71: ["Slight Snow", "🌨️"],
    73: ["Moderate Snow", "❄️"],
    75: ["Heavy Snow", "❄️"],
    77: ["Snow Grains", "❄️"],
    80: ["Rain Showers", "🌦️"],
    81: ["Moderate Showers", "🌧️"],
    82: ["Violent Showers", "⛈️"],
    85: ["Snow Showers", "🌨️"],
    86: ["Heavy Snow Showers", "❄️"],
    95: ["Thunderstorm", "⛈️"],
    96: ["Thunderstorm with Hail", "⛈️"],
    99: ["Heavy Thunderstorm with Hail", "⛈️"]
  };

  return weatherCodes[code] || ["Unknown Weather", "🌡️"];
}


// SHOW MESSAGE
function showMessage(text, isError = false) {
  message.textContent = text;
  message.style.color = isError ? "#dc2626" : "#64748b";
}


// GET CITY COORDINATES
async function getCityCoordinates(city) {
  const url =
    "https://geocoding-api.open-meteo.com/v1/search?" +
    new URLSearchParams({
      name: city,
      count: 1,
      language: "en",
      format: "json"
    });

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Unable to search for this city.");
  }

  const data = await response.json();

  if (!data.results || data.results.length === 0) {
    throw new Error("City not found. Please check the city name.");
  }

  return data.results[0];
}


// GET WEATHER DATA
async function getWeather(latitude, longitude) {
  const url =
    "https://api.open-meteo.com/v1/forecast?" +
    new URLSearchParams({
      latitude,
      longitude,
      current: [
        "temperature_2m",
        "relative_humidity_2m",
        "apparent_temperature",
        "precipitation",
        "weather_code",
        "wind_speed_10m"
      ].join(","),
      daily: [
        "weather_code",
        "temperature_2m_max",
        "temperature_2m_min",
        "precipitation_sum"
      ].join(","),
      timezone: "auto",
      forecast_days: 7
    });

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Unable to fetch weather information.");
  }

  return await response.json();
}


// DISPLAY CURRENT WEATHER
function displayCurrentWeather(city, data) {
  const current = data.current;
  const info = getWeatherInfo(current.weather_code);

  cityName.textContent =
    city.name + ", " + (city.country || "");

  weatherDescription.textContent = info[0];
  weatherIcon.textContent = info[1];

  temperature.textContent =
    Math.round(current.temperature_2m) + "°C";

  feelsLike.textContent =
    "Feels like " +
    Math.round(current.apparent_temperature) + "°C";

  humidity.textContent =
    current.relative_humidity_2m + "%";

  windSpeed.textContent =
    current.wind_speed_10m + " km/h";

  precipitation.textContent =
    current.precipitation + " mm";
}


// DISPLAY 7-DAY FORECAST
function displayForecast(daily) {
  forecastList.innerHTML = "";

  daily.time.forEach((date, index) => {
    const info = getWeatherInfo(daily.weather_code[index]);

    const card = document.createElement("div");
    card.className = "forecast-card";

    const day = new Date(date + "T12:00:00")
      .toLocaleDateString("en", {
        weekday: "short",
        day: "numeric",
        month: "short"
      });

    const dayName = document.createElement("h3");
    dayName.textContent = day;

    const icon = document.createElement("div");
    icon.className = "forecast-icon";
    icon.textContent = info[1];

    const condition = document.createElement("p");
    condition.textContent = info[0];

    const maxTemp = document.createElement("strong");
    maxTemp.textContent =
      Math.round(daily.temperature_2m_max[index]) + "°C";

    const minTemp = document.createElement("p");
    minTemp.textContent =
      "Min: " +
      Math.round(daily.temperature_2m_min[index]) + "°C";

    const rain = document.createElement("p");
    rain.textContent =
      "Rain: " +
      daily.precipitation_sum[index] + " mm";

    card.append(
      dayName,
      icon,
      condition,
      maxTemp,
      minTemp,
      rain
    );

    forecastList.appendChild(card);
  });
}


// MAIN WEATHER SEARCH
async function searchWeather(city) {
  try {
    showMessage("Loading weather information...");
    searchBtn.disabled = true;
    searchBtn.textContent = "Loading...";
    weatherSection.hidden = true;

    const location = await getCityCoordinates(city);

    const weatherData = await getWeather(
      location.latitude,
      location.longitude
    );

    if (!weatherData.current || !weatherData.daily) {
      throw new Error("Weather information is unavailable.");
    }

    displayCurrentWeather(location, weatherData);
    displayForecast(weatherData.daily);

    weatherSection.hidden = false;

    showMessage(
      "Weather updated successfully for " + location.name + "."
    );

  } catch (error) {
    showMessage(error.message, true);
    weatherSection.hidden = true;

  } finally {
    searchBtn.disabled = false;
    searchBtn.textContent = "Search";
  }
}


// SEARCH FORM EVENT
searchForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const city = cityInput.value.trim();

  if (!city) {
    showMessage("Please enter a city name.", true);
    return;
  }

  searchWeather(city);
});


// END OF WEATHER APPLICATION
