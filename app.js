
const $ = id => document.getElementById(id);

let place = {
  name: "London",
  country: "United Kingdom",
  lat: 51.5072,
  lon: -0.1276
};

let loadId = 0;

const weatherCodes = {
  0: ["Clear sky", "☀️"],
  1: ["Mainly clear", "🌤️"],
  2: ["Partly cloudy", "⛅"],
  3: ["Overcast", "☁️"],
  45: ["Fog", "🌫️"],
  48: ["Depositing rime fog", "🌫️"],
  51: ["Light drizzle", "🌦️"],
  53: ["Drizzle", "🌦️"],
  55: ["Dense drizzle", "🌧️"],
  61: ["Light rain", "🌦️"],
  63: ["Rain", "🌧️"],
  65: ["Heavy rain", "🌧️"],
  71: ["Light snow", "🌨️"],
  73: ["Snow", "❄️"],
  75: ["Heavy snow", "❄️"],
  80: ["Rain showers", "🌦️"],
  81: ["Rain showers", "🌧️"],
  82: ["Heavy showers", "⛈️"],
  95: ["Thunderstorm", "⛈️"],
  96: ["Thunderstorm with hail", "⛈️"],
  99: ["Severe thunderstorm", "⛈️"]
};

function wx(code) {
  return weatherCodes[code] || ["Mixed conditions", "🌤️"];
}

function timeLabel(t) {
  return new Date(t).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit"
  });
}

function dayLabel(t) {
  return new Date(t).toLocaleDateString([], {
    weekday: "short",
    month: "short",
    day: "numeric"
  });
}

function getAqiCategory(value) {
  if (value <= 20) return ["Good", "good", "#07582f", "#26ce6c"];
  if (value <= 40) return ["Fair", "fair", "#66520a", "#e2bf36"];
  if (value <= 60) return ["Moderate", "moderate", "#74420b", "#f0a33b"];
  if (value <= 80) return ["Poor", "poor", "#792d18", "#f07845"];
  if (value <= 100) return ["Very poor", "very-poor", "#76232b", "#e95b67"];
  return ["Extremely poor", "extremely-poor", "#4b1f5e", "#bd83dc"];
}

async function loadAirQuality(requestId) {
  $("aqi").textContent = "Loading…";
  $("aqiText").textContent = "Loading air quality…";

  const url =
    `https://air-quality-api.open-meteo.com/v1/air-quality` +
    `?latitude=${place.lat}` +
    `&longitude=${place.lon}` +
    `&current=european_aqi,pm2_5,pm10,nitrogen_dioxide,ozone` +
    `&timezone=auto`;

  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("Air quality service unavailable");
    }

    const data = await response.json();

    if (requestId !== loadId) return;

    const current = data.current;
    const aqi = current.european_aqi;

    if (aqi == null || !Number.isFinite(Number(aqi))) {
      throw new Error("AQI data unavailable");
    }

    const value = Math.round(Number(aqi));
    const [label, level, background, border] =
      getAqiCategory(value);

    $("aqi").textContent = `${value} · ${label}`;
    $("aqiText").textContent =
      `European AQI ${value} · ${label}`;

    const pill = $("aqi").closest(".aqi-pill");

    if (pill) {
      pill.style.backgroundColor = background;
      pill.style.borderColor = border;
    }

    // Apply AQI colour to the main Air Quality reading
const aqiCard = $("aqiText");

if (aqiCard) {
  aqiCard.style.backgroundColor = background;
  aqiCard.style.border = `1px solid ${border}`;
  aqiCard.style.color = "#ffffff";
  aqiCard.style.padding = "10px 14px";
  aqiCard.style.borderRadius = "12px";
  aqiCard.style.display = "inline-flex";
}

    const formatPollutant = value =>
      value == null
        ? "—"
        : `${Number(value).toFixed(1)} µg/m³`;

    const details = [
      `PM2.5: ${formatPollutant(current.pm2_5)}`,
      `PM10: ${formatPollutant(current.pm10)}`,
      `NO₂: ${formatPollutant(current.nitrogen_dioxide)}`,
      `O₃: ${formatPollutant(current.ozone)}`
    ].join(" · ");

    const detailsElement = $("aqiDetails");

    if (detailsElement) {
      detailsElement.textContent = details;
    }

    const updatedElement = $("aqiUpdated");

    if (updatedElement) {
      updatedElement.textContent =
        `Model estimate · ${timeLabel(current.time)}`;
    }

  } catch (error) {
    if (requestId !== loadId) return;

    $("aqi").textContent = "Unavailable";
    $("aqiText").textContent =
      "Air quality data currently unavailable";

    console.error("Air quality error:", error);
  }
}

async function loadWeather() {
  const requestId = ++loadId;

  $("cityName").textContent =
    `${place.name}${place.country ? ", " + place.country : ""}`;

  $("updated").textContent = "Updating…";

  // Load air quality independently from weather.
  loadAirQuality(requestId);

  const url =
    `https://api.open-meteo.com/v1/forecast` +
    `?latitude=${place.lat}` +
    `&longitude=${place.lon}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,pressure_msl,wind_speed_10m` +
    `&hourly=temperature_2m,precipitation_probability,weather_code` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max` +
    `&forecast_days=14&timezone=auto`;

  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("Weather service unavailable");
    }

    const data = await response.json();

    if (requestId !== loadId) return;

    const c = data.current;
    const condition = wx(c.weather_code);

    $("temp").textContent =
      Math.round(c.temperature_2m) + "°";

    $("feels").textContent =
      Math.round(c.apparent_temperature) + "°";

    $("condition").textContent = condition[0];
    $("weatherIcon").textContent = condition[1];

    $("humidity").textContent =
      c.relative_humidity_2m + "%";

    $("humidity2").textContent =
      c.relative_humidity_2m + "%";

    $("wind").textContent =
      Math.round(c.wind_speed_10m) + " km/h";

    $("pressure").textContent =
      Math.round(c.pressure_msl) + " hPa";

    $("pressure2").textContent =
      Math.round(c.pressure_msl) + " hPa";

    $("visibility").textContent = "—";

    const nowIndex = Math.max(
      0,
      data.hourly.time.findIndex(t => t >= c.time)
    );

    $("hourlyList").innerHTML =
      data.hourly.time.slice(nowIndex, nowIndex + 24)
        .map((t, i) => {
          const j = nowIndex + i;
          const w = wx(data.hourly.weather_code[j]);

          return `
            <div class="hour-card">
              <div class="time">${timeLabel(t)}</div>
              <div class="icon">${w[1]}</div>
              <div class="degree">
                ${Math.round(data.hourly.temperature_2m[j])}°
              </div>
              <div class="time">
                💧 ${data.hourly.precipitation_probability[j] ?? 0}%
              </div>
            </div>`;
        }).join("");

    $("sunInfo").textContent =
      `Sunrise ${timeLabel(data.daily.sunrise[0])} · ` +
      `Sunset ${timeLabel(data.daily.sunset[0])}`;

    $("minmax").textContent =
      `Today: High ${Math.round(data.daily.temperature_2m_max[0])}° · ` +
      `Low ${Math.round(data.daily.temperature_2m_min[0])}°`;

    $("rain").textContent =
      (data.daily.precipitation_probability_max[0] ?? 0) + "%";

    $("forecastList").innerHTML =
      data.daily.time.map((t, i) => {
        const w = wx(data.daily.weather_code[i]);

        return `
          <div class="day-card">
            <div>${dayLabel(t)}</div>
            <div class="icon">${w[1]}</div>
            <div class="date">${w[0]}</div>
            <div class="range">
              ${Math.round(data.daily.temperature_2m_max[i])}° /
              ${Math.round(data.daily.temperature_2m_min[i])}°
            </div>
            <div class="rain">
              Rain ${data.daily.precipitation_probability_max[i] ?? 0}%
            </div>
          </div>`;
      }).join("");

    $("updated").textContent =
      "Live forecast · " + timeLabel(c.time);

  } catch (error) {
    if (requestId !== loadId) return;

    $("condition").textContent = "Unable to load weather";
    $("updated").textContent = "Please try again later";

    console.error("Weather error:", error);
  }
}

async function searchCity(name) {
  if (!name.trim()) return;

  $("cityName").textContent = "Searching…";

  try {
    const response = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search` +
      `?name=${encodeURIComponent(name)}` +
      `&count=1&language=en&format=json`
    );

    const data = await response.json();

    if (!data.results?.length) {
      throw new Error("City not found");
    }

    const x = data.results[0];

    place = {
      name: x.name,
      country: x.country,
      lat: x.latitude,
      lon: x.longitude
    };

    loadWeather();

  } catch (error) {
    $("cityName").textContent =
      "City not found — try another search";
  }
}

$("searchForm").addEventListener("submit", event => {
  event.preventDefault();
  searchCity($("cityInput").value);
});

$("locBtn").addEventListener("click", () => {
  if (!navigator.geolocation) {
    alert("Location is not supported in this browser.");
    return;
  }

  navigator.geolocation.getCurrentPosition(
    async position => {
      place = {
        name: "My Location",
        country: "",
        lat: position.coords.latitude,
        lon: position.coords.longitude
      };

      try {
        const response = await fetch(
          `https://geocoding-api.open-meteo.com/v1/reverse` +
          `?latitude=${place.lat}` +
          `&longitude=${place.lon}&language=en&format=json`
        );

        const data = await response.json();

        if (data.name) place.name = data.name;
        if (data.country) place.country = data.country;

      } catch (error) {
        console.warn("Reverse geocoding unavailable");
      }

      loadWeather();
    },

    () => alert(
      "Location permission was denied. Please search for a city instead."
    )
  );
});

$("themeBtn").addEventListener("click", () => {
  document.body.classList.toggle("light");

  $("themeBtn").textContent =
    document.body.classList.contains("light") ? "☀" : "☾";
});

$("year").textContent = new Date().getFullYear();

loadWeather();
