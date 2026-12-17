const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const locateBtn = document.getElementById("locateBtn");
const output = document.getElementById("output");
const forecastEl = document.getElementById("forecast");

function getWeatherInfo(code) {
  if (code === 0) return { label: "Clear sky", icon: "☀️", theme: "theme-clear" };
  if (code >= 1 && code <= 3) return { label: "Partly cloudy", icon: "⛅", theme: "theme-cloudy" };
  if (code >= 45 && code <= 48) return { label: "Fog", icon: "🌫️", theme: "theme-cloudy" };
  if (code >= 51 && code <= 67) return { label: "Drizzle / Rain", icon: "🌧️", theme: "theme-rain" };
  if (code >= 71 && code <= 77) return { label: "Snow", icon: "❄️", theme: "theme-snow" };
  if (code >= 80 && code <= 82) return { label: "Rain showers", icon: "🌦️", theme: "theme-rain" };
  if (code >= 95) return { label: "Thunderstorm", icon: "⛈️", theme: "theme-storm" };
  return { label: `Code ${code}`, icon: "🌡️", theme: "theme-cloudy" };
}

function getWeatherSvg(code, size = 20) {
  const common = `width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"`;

  // Clear sky
  if (code === 0) {
    return `<svg ${common} style="color:#facc15"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41"/></svg>`;
  }

  // Partly cloudy
  if (code >= 1 && code <= 3) {
    return `<svg ${common} style="color:#e2e8f0"><path d="M12 3a4 4 0 0 0-3.87 3" stroke="#facc15"/><path d="M17.5 19H9a5 5 0 0 1-.44-9.98A6 6 0 0 1 19.8 11.2 3.5 3.5 0 0 1 17.5 19Z"/></svg>`;
  }

  // Fog
  if (code >= 45 && code <= 48) {
    return `<svg ${common} style="color:#94a3b8"><path d="M4 10h16M3 14h18M6 18h12"/></svg>`;
  }

  // Drizzle / Rain / Showers
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    return `<svg ${common} style="color:#38bdf8"><path d="M17.5 15H9a4.5 4.5 0 0 1-.4-8.98A5.5 5.5 0 0 1 19.3 8.1 3.2 3.2 0 0 1 17.5 15Z"/><path d="M8 19v2m4-2v2m4-2v2"/></svg>`;
  }

  // Snow
  if (code >= 71 && code <= 77) {
    return `<svg ${common} style="color:#bae6fd"><path d="M12 3v18M5.6 6.6l12.8 10.8m0-10.8L5.6 17.4"/></svg>`;
  }

  // Thunderstorm
  if (code >= 95) {
    return `<svg ${common} style="color:#fde047"><path d="M17.5 14H9a4.5 4.5 0 0 1-.4-8.98A5.5 5.5 0 0 1 19.3 7.1 3.2 3.2 0 0 1 17.5 14Z"/><path d="m13 11-2 5h3l-2 5"/></svg>`;
  }

  // Fallback thermometer
  return `<svg ${common} style="color:#f87171"><path d="M14 14.76V5a2 2 0 0 0-4 0v9.76a4 4 0 1 0 4 0Z"/></svg>`;
}

function formatDayName(dateString, index) {
  if (index === 0) return "Today";
  const date = new Date(dateString + "T00:00:00");
  return date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

function getFlagEmoji(countryCode) {
  if (!countryCode || countryCode.length !== 2) return "🌍";
  return countryCode
    .toUpperCase()
    .split("")
    .map((char) => String.fromCodePoint(127397 + char.charCodeAt(0)))
    .join("");
}

async function fetchWeatherByCoords(latitude, longitude, locationLabel) {
  output.textContent = "Loading...";
  forecastEl.innerHTML = "";

  const weatherUrl =
    `https://api.open-meteo.com/v1/forecast` +
    `?latitude=${latitude}&longitude=${longitude}` +
    `&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code` +
    `&hourly=temperature_2m,weather_code` +
    `&daily=temperature_2m_max,temperature_2m_min,weather_code,sunrise,sunset` +
    `&timezone=auto`;

  const weatherRes = await fetch(weatherUrl);
  const weatherData = await weatherRes.json();

  const current = weatherData.current;
  const daily = weatherData.daily;
  const currentInfo = getWeatherInfo(current.weather_code);

  // Apply dynamic background theme
  document.body.className = currentInfo.theme;
  initParticles(currentInfo.theme);

  // Render polished current weather card
  output.innerHTML = `
    <div class="current-header">
      <div>
        <div class="location-title">${locationLabel}</div>
        <div class="condition-text">${currentInfo.label}</div>
      </div>
      <div class="temp-display">
        <span class="weather-icon-lg">${currentInfo.icon}</span>
        <span class="temp-value">${Math.round(current.temperature_2m)}°C</span>
      </div>
    </div>
    <div class="stats-row">
      <div class="stat-pill">Humidity: <strong>${current.relative_humidity_2m}%</strong></div>
      <div class="stat-pill">Wind: <strong>${current.wind_speed_10m} km/h</strong></div>
    </div>
  `;

  // Render polished 7-day forecast rows
  for (let i = 0; i < daily.time.length; i++) {
    const dayLabel = formatDayName(daily.time[i], i);
    const max = Math.round(daily.temperature_2m_max[i]);
    const min = Math.round(daily.temperature_2m_min[i]);
    const info = getWeatherInfo(daily.weather_code[i]);

    const row = document.createElement("div");
    row.className = "forecast-row";
    row.style.cursor = "pointer";
    row.innerHTML = `
      <span class="forecast-day">${dayLabel}</span>
      <span class="forecast-condition">${info.icon} ${info.label}</span>
      <span class="forecast-temps">
        <span class="temp-high">Max: ${max}°</span>
        <span class="temp-low">Min: ${min}°</span>
      </span>
    `;
    row.addEventListener("click", () => {
      renderSelectedDay(i);
    });
    forecastEl.appendChild(row);
  }

  const detailBox = document.createElement("div");
  detailBox.id = "dayDetail";
  detailBox.className = "card day-detail";
  forecastEl.appendChild(detailBox);

  function formatTimeShort(isoString) {
    if (!isoString) return "--:--";
    const d = new Date(isoString);
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  function renderSelectedDay(dayIndex) {
    const rows = forecastEl.querySelectorAll(".forecast-row");
    rows.forEach((r, idx) => {
      r.classList.toggle("selected-day", idx === dayIndex);
    });

    const dateStr = daily.time[dayIndex];
    const dayLabel = formatDayName(dateStr, dayIndex);
    const info = getWeatherInfo(daily.weather_code[dayIndex]);
    const activeTheme = dayIndex === 0 ? currentInfo.theme : info.theme;
    document.body.className = activeTheme;
    initParticles(activeTheme);

    const max = Math.round(daily.temperature_2m_max[dayIndex]);
    const min = Math.round(daily.temperature_2m_min[dayIndex]);
    const sunrise = formatTimeShort(daily.sunrise?.[dayIndex]);
    const sunset = formatTimeShort(daily.sunset?.[dayIndex]);

    // Pull hourly slots belonging to this YYYY-MM-DD date
    const hourlySlots = [];
    if (weatherData.hourly?.time) {
      for (let h = 0; h < weatherData.hourly.time.length; h++) {
        const t = weatherData.hourly.time[h];
        if (t.startsWith(dateStr)) {
          const hourLabel = new Date(t).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
          });
          const hInfo = getWeatherInfo(weatherData.hourly.weather_code[h]);
          const hTemp = Math.round(weatherData.hourly.temperature_2m[h]);
          hourlySlots.push({ hourLabel, icon: hInfo.icon, temp: hTemp });
        }
      }
    }

    detailBox.innerHTML = `
      <div class="day-detail-header">
        <div>
          <div class="location-title">${dayLabel} (${dateStr})</div>
          <div class="condition-text">${info.icon} ${info.label}</div>
        </div>
        <div class="day-detail-temps">
          <span class="temp-high">Max: ${max}°</span>
          <span class="temp-low">Min: ${min}°</span>
        </div>
      </div>
      <div class="stats-row" style="margin-top: 0.75rem;">
        <div class="stat-pill">Sunrise: <strong>${sunrise}</strong></div>
        <div class="stat-pill">Sunset: <strong>${sunset}</strong></div>
      </div>
      ${
        hourlySlots.length > 0
          ? `<div class="hourly-strip">
              ${hourlySlots
                .map(
                  (slot) => `
                <div class="hourly-chip">
                  <span class="hourly-time">${slot.hourLabel}</span>
                  <span class="hourly-icon">${slot.icon}</span>
                  <span class="hourly-temp">${slot.temp}°</span>
                </div>
              `
                )
                .join("")}
            </div>`
          : ""
      }
    `;
  }

  // Select "Today" by default so the detail card isn't blank on initial load
  renderSelectedDay(0);
}

async function searchWeather(city) {
  output.textContent = "Searching...";
  forecastEl.innerHTML = "";

  const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=50&language=en&format=json`;
  const geoRes = await fetch(geoUrl);
  const geoData = await geoRes.json();

  if (!geoData.results || geoData.results.length === 0) {
    output.textContent = "City not found.";
    return;
  }

  const results = geoData.results;

  if (results.length === 1) {
    const place = results[0];
    const label = [place.name, place.admin1, place.country].filter(Boolean).join(", ");
    await fetchWeatherByCoords(place.latitude, place.longitude, label);
    return;
  }

  const INITIAL_LIMIT = 5;
  let expanded = false;

  output.innerHTML = `
    <div class="picker-title">
      Found <strong>${results.length}</strong> places matching "<strong>${city}</strong>". Pick one:
    </div>
  `;

  const filterInput = document.createElement("input");
  filterInput.type = "text";
  filterInput.className = "picker-filter";
  filterInput.placeholder = "Filter by state, region, or country...";
  output.appendChild(filterInput);

  const list = document.createElement("div");
  list.className = "location-list";
  output.appendChild(list);

  const toggleBtn = document.createElement("button");
  toggleBtn.type = "button";
  toggleBtn.className = "show-more-btn";
  output.appendChild(toggleBtn);

  function renderList() {
    const query = filterInput.value.trim().toLowerCase();
    const filtered = results.filter((place) => {
      const fullLabel = [place.name, place.admin1, place.admin2, place.country]
        .filter(Boolean)
        .join(", ")
        .toLowerCase();
      return fullLabel.includes(query);
    });

    list.innerHTML = "";

    if (filtered.length === 0) {
      list.innerHTML = `<div class="condition-text">No matches for that filter.</div>`;
      toggleBtn.style.display = "none";
      return;
    }

    const showAll = expanded || query.length > 0 || filtered.length <= INITIAL_LIMIT;
    const visibleItems = showAll ? filtered : filtered.slice(0, INITIAL_LIMIT);

    for (const place of visibleItems) {
      const code = place.country_code ? place.country_code.toLowerCase() : "";
      const flagHtml = code
        ? `<img class="option-flag-img" src="https://flagcdn.com/w40/${code}.png" alt="${place.country || code}" />`
        : `<span class="option-flag">🌍</span>`;

      const subParts = [place.admin1, place.country].filter(Boolean).join(", ");
      const label = [place.name, place.admin1, place.country].filter(Boolean).join(", ");
      const popText = place.population ? `Pop. ${place.population.toLocaleString()}` : "";

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "location-option";
      btn.innerHTML = `
        <div class="option-left">
          ${flagHtml}
          <div class="option-text">
            <span class="option-name">${place.name}</span>
            <span class="option-sub">${subParts || "Unknown region"}</span>
          </div>
        </div>
        <div class="option-right">
          <span class="option-coords">${place.latitude.toFixed(2)}°, ${place.longitude.toFixed(2)}°</span>
          ${popText ? `<span class="option-pop">${popText}</span>` : ""}
        </div>
      `;
      btn.addEventListener("click", async () => {
        await fetchWeatherByCoords(place.latitude, place.longitude, `${flagHtml} ${label}`);
      });
      list.appendChild(btn);
    }

    if (!query && filtered.length > INITIAL_LIMIT) {
      toggleBtn.style.display = "inline-block";
      toggleBtn.textContent = expanded
        ? "Show fewer"
        : `Show all ${filtered.length} places`;
    } else {
      toggleBtn.style.display = "none";
    }
  }

  filterInput.addEventListener("input", renderList);
  toggleBtn.addEventListener("click", () => {
    expanded = !expanded;
    renderList();
  });

  renderList();
}

searchBtn.addEventListener("click", () => {
  const city = cityInput.value.trim();
  if (city) searchWeather(city);
});

cityInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    const city = cityInput.value.trim();
    if (city) searchWeather(city);
  }
});

locateBtn.addEventListener("click", () => {
  if (!navigator.geolocation) {
    output.textContent = "Geolocation is not supported by your browser.";
    return;
  }

  output.textContent = "Getting your location...";
  forecastEl.innerHTML = "";

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      const { latitude, longitude } = position.coords;
      await fetchWeatherByCoords(latitude, longitude, "Your Location");
    },
    (error) => {
      output.textContent = `Location error: ${error.message}`;
    }
  );
});

document.querySelectorAll(".quick-chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    const city = chip.dataset.city;
    cityInput.value = city;
    searchWeather(city);
  });
});

// === Background Weather Animation ===
const canvas = document.getElementById("weatherCanvas");
const ctx = canvas.getContext("2d");

let currentTheme = "theme-cloudy";
let particles = [];
let lightningAlpha = 0;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

function initParticles(theme) {
  currentTheme = theme;
  particles = [];

  if (theme === "theme-rain" || theme === "theme-storm") {
    const count = theme === "theme-storm" ? 160 : 90;
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        length: Math.random() * 18 + 10,
        speed: Math.random() * 8 + (theme === "theme-storm" ? 14 : 8),
        opacity: Math.random() * 0.4 + 0.15
      });
    }
  } else if (theme === "theme-cloudy") {
    // Layered drifting clouds with parallax depth
    for (let i = 0; i < 10; i++) {
      const layer = Math.random(); // 0 = far/slow, 1 = close/fast
      const baseRadius = 45 + layer * 65;
      const puffs = [];

      const puffCount = 4 + Math.floor(Math.random() * 3);
      for (let j = 0; j < puffCount; j++) {
        puffs.push({
          ox: (j - puffCount / 2) * (baseRadius * 0.65) + (Math.random() - 0.5) * 20,
          oy: (Math.random() - 0.5) * (baseRadius * 0.45),
          r: baseRadius * (0.65 + Math.random() * 0.55)
        });
      }

      particles.push({
        x: Math.random() * (canvas.width + 300) - 150,
        y: 40 + Math.random() * (canvas.height * 0.65),
        speed: 0.12 + layer * 0.35,
        opacity: 0.06 + layer * 0.11,
        bobOffset: Math.random() * Math.PI * 2,
        bobSpeed: 0.004 + Math.random() * 0.004,
        width: baseRadius * puffCount * 0.7,
        puffs
      });
    }
  } else if (theme === "theme-clear") {
    for (let i = 0; i < 30; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        radius: Math.random() * 2.5 + 1,
        speedY: Math.random() * 0.3 + 0.1,
        opacity: Math.random() * 0.4 + 0.1
      });
    }
  } else if (theme === "theme-snow") {
    for (let i = 0; i < 85; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        radius: Math.random() * 3 + 1.5,
        speedY: Math.random() * 1.2 + 0.6,
        swayAmp: Math.random() * 0.8 + 0.3,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: Math.random() * 0.02 + 0.01,
        opacity: Math.random() * 0.55 + 0.25
      });
    }
  }
}

function animateWeather() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (currentTheme === "theme-rain" || currentTheme === "theme-storm") {
    // Draw rain streaks
    ctx.strokeStyle = "rgba(186, 230, 253, 0.5)";
    ctx.lineWidth = 1.5;

    for (const p of particles) {
      ctx.globalAlpha = p.opacity;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - 2, p.y + p.length);
      ctx.stroke();

      p.y += p.speed;
      p.x -= 0.8;

      if (p.y > canvas.height) {
        p.y = -p.length;
        p.x = Math.random() * (canvas.width + 60);
      }
    }

    // Occasional lightning flash for storms
    if (currentTheme === "theme-storm") {
      if (Math.random() < 0.004) {
        lightningAlpha = 0.35;
      }
      if (lightningAlpha > 0) {
        ctx.globalAlpha = lightningAlpha;
        ctx.fillStyle = "#e0f2fe";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        lightningAlpha -= 0.02;
      }
    }
  } else if (currentTheme === "theme-cloudy") {
    // Soft sun peeking behind the clouds in the top-right
    const sunGlow = ctx.createRadialGradient(
      canvas.width * 0.82,
      canvas.height * 0.18,
      10,
      canvas.width * 0.82,
      canvas.height * 0.18,
      280
    );
    sunGlow.addColorStop(0, "rgba(253, 224, 71, 0.18)");
    sunGlow.addColorStop(0.5, "rgba(253, 224, 71, 0.05)");
    sunGlow.addColorStop(1, "rgba(253, 224, 71, 0)");
    ctx.globalAlpha = 1;
    ctx.fillStyle = sunGlow;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw soft, multi-puff clouds with gentle vertical bobbing
    for (const cloud of particles) {
      cloud.bobOffset += cloud.bobSpeed;
      const bobY = Math.sin(cloud.bobOffset) * 6;

      for (const puff of cloud.puffs) {
        const px = cloud.x + puff.ox;
        const py = cloud.y + puff.oy + bobY;

        const grad = ctx.createRadialGradient(px, py, puff.r * 0.1, px, py, puff.r);
        grad.addColorStop(0, `rgba(226, 232, 240, ${cloud.opacity})`);
        grad.addColorStop(0.6, `rgba(148, 163, 184, ${cloud.opacity * 0.45})`);
        grad.addColorStop(1, "rgba(148, 163, 184, 0)");

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(px, py, puff.r, 0, Math.PI * 2);
        ctx.fill();
      }

      cloud.x += cloud.speed;
      if (cloud.x - cloud.width > canvas.width + 100) {
        cloud.x = -cloud.width;
        cloud.y = 40 + Math.random() * (canvas.height * 0.65);
      }
    }
  } else if (currentTheme === "theme-clear") {
    // Soft sun glow in the top-right corner
    const glow = ctx.createRadialGradient(
      canvas.width * 0.85,
      canvas.height * 0.15,
      10,
      canvas.width * 0.85,
      canvas.height * 0.15,
      260
    );
    glow.addColorStop(0, "rgba(253, 224, 71, 0.25)");
    glow.addColorStop(1, "rgba(253, 224, 71, 0)");
    ctx.globalAlpha = 1;
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Floating warm dust/light motes
    ctx.fillStyle = "#fef08a";
    for (const p of particles) {
      ctx.globalAlpha = p.opacity;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();

      p.y -= p.speedY;
      if (p.y < -10) {
        p.y = canvas.height + 10;
        p.x = Math.random() * canvas.width;
      }
    }
  } else if (currentTheme === "theme-snow") {
    // Soft frosty glow near top-right
    const frostGlow = ctx.createRadialGradient(
      canvas.width * 0.82,
      canvas.height * 0.16,
      10,
      canvas.width * 0.82,
      canvas.height * 0.16,
      260
    );
    frostGlow.addColorStop(0, "rgba(186, 230, 253, 0.16)");
    frostGlow.addColorStop(1, "rgba(186, 230, 253, 0)");
    ctx.globalAlpha = 1;
    ctx.fillStyle = frostGlow;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw drifting snowflakes with gentle side-to-side sway
    ctx.fillStyle = "#f0f9ff";
    for (const flake of particles) {
      flake.swayPhase += flake.swaySpeed;
      const swayX = Math.cos(flake.swayPhase) * flake.swayAmp;

      ctx.globalAlpha = flake.opacity;
      ctx.beginPath();
      ctx.arc(flake.x + swayX, flake.y, flake.radius, 0, Math.PI * 2);
      ctx.fill();

      flake.y += flake.speedY;
      flake.x += swayX * 0.35;

      if (flake.y > canvas.height + 10) {
        flake.y = -10;
        flake.x = Math.random() * canvas.width;
      }
      if (flake.x > canvas.width + 15) flake.x = -15;
      if (flake.x < -15) flake.x = canvas.width + 15;
    }
  }

  ctx.globalAlpha = 1;
  requestAnimationFrame(animateWeather);
}

// Start animation loop immediately
initParticles("theme-cloudy");
animateWeather();