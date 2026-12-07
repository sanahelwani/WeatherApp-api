const apiKey = "897669f2e68b543f5fecaef6766b18df";
const apiUrl = "https://geocoding-api.open-meteo.com/v1/search?count=1&language=ar";
const apiweather = "https://api.open-meteo.com/v1/forecast?current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=auto";

const cityInput = document.querySelector("#city-input") || document.querySelector(".search input");
const searchBtn = document.querySelector("#search-btn") || document.querySelector(".search button");
const errorMsg = document.querySelector(".error-message");
const weatherBox = document.querySelector(".weather");
const saveCityBtn = document.querySelector("#save-city-btn");
const savedCitiesList = document.querySelector("#saved-cities-list");

const MAX_SAVED_CITIES = 3;
const STORAGE_KEY = "savedWeatherCities";
let currentDisplayedCity = "";

function getSavedCities() {
    try {
        const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
        return Array.isArray(stored) ? stored.slice(0, MAX_SAVED_CITIES) : [];
    } catch (e) {
        return [];
    }
}

function setSavedCities(cities) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cities.slice(0, MAX_SAVED_CITIES)));
}

function renderSavedCities() {
    if (!savedCitiesList) return;
    const cities = getSavedCities();
    savedCitiesList.innerHTML = "";

    cities.forEach((cityName) => {
        const chip = document.createElement("div");
        chip.className = "saved-city-chip";

        const nameSpan = document.createElement("span");
        nameSpan.className = "saved-city-name";
        nameSpan.textContent = cityName;
        nameSpan.addEventListener("click", () => {
            if (cityInput) cityInput.value = cityName;
            hideError();
            checkCoordinates(cityName);
        });

        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className = "remove-saved-city";
        removeBtn.textContent = "×";
        removeBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            const updated = getSavedCities().filter((c) => c !== cityName);
            setSavedCities(updated);
            renderSavedCities();
        });

        chip.appendChild(nameSpan);
        chip.appendChild(removeBtn);
        savedCitiesList.appendChild(chip);
    });
}

if (saveCityBtn) {
    saveCityBtn.addEventListener("click", () => {
        const cityToSave = (currentDisplayedCity || (cityInput ? cityInput.value.trim() : "")).trim();
        if (!cityToSave) {
            alert("ابحث عن مدينة أولاً لتتمكن من حفظها");
            return;
        }

        let cities = getSavedCities().filter((c) => c.toLowerCase() !== cityToSave.toLowerCase());
        cities.unshift(cityToSave);

        if (cities.length > MAX_SAVED_CITIES) {
            cities = cities.slice(0, MAX_SAVED_CITIES);
        }

        setSavedCities(cities);
        renderSavedCities();
    });
}

function showError(message) {
    if (weatherBox) {
        weatherBox.style.display = "none";
    }
    if (errorMsg) {
        errorMsg.textContent = message;
        errorMsg.style.display = "block";
    }
}

function hideError() {
    if (errorMsg) {
        errorMsg.textContent = "";
        errorMsg.style.display = "none";
    }
}

function handleSearch() {
    if (!cityInput) return;
    const cityName = cityInput.value.trim();

    if (!cityName) {
        showError("يرجى إدخال اسم المدينة");
        return;
    }

    hideError();
    checkCoordinates(cityName);
}

if (searchBtn) {
    searchBtn.addEventListener("click", handleSearch);
}

if (cityInput) {
    cityInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            event.preventDefault();
            handleSearch();
        }
    });
}

async function checkCoordinates(name) {
    try {
        const response = await fetch(apiUrl + `&name=${encodeURIComponent(name)}`);
        var data = await response.json();

        if (!data.results || data.results.length === 0) {
            showError("لم يتم العثور على هذه المدينة، تأكد من كتابة الاسم بشكل صحيح");
            return;
        }

        const latitude = data.results[0].latitude;
        const longitude = data.results[0].longitude;
        const city = data.results[0].name;

        if (weatherBox) {
            weatherBox.style.display = "block";
        }

        checkWeather(longitude, latitude, city);
    } catch (error) {
        showError("حدث خطأ أثناء البحث عن المدينة، حاول مرة أخرى");
    }
}

async function checkWeather(longitude, latitude, city) {
    const responseweather = await fetch(apiweather + `&longitude=${longitude}&latitude=${latitude}`);
    var data = await responseweather.json();

    currentDisplayedCity = city;

    const cityEl = document.querySelector(".city");
    const tempEl = document.querySelector(".temp");
    const humidityEl = document.querySelector(".humidity");
    const windEl = document.querySelector(".wind");
    const mainIconEl = document.querySelector(".weather1-icon") || document.querySelector(".weather-icon");

    if (cityEl) cityEl.innerHTML = `${city}`;
    if (tempEl) tempEl.innerHTML = Math.round(data.current.temperature_2m) + "°C";
    if (humidityEl) humidityEl.innerHTML = data.current.relative_humidity_2m + "%";
    if (windEl) windEl.innerHTML = data.current.wind_speed_10m + "km/h";
    if (mainIconEl) mainIconEl.src = getWeatherImage(data.current.weather_code);

    const weatherelements = [...document.querySelectorAll(".forecast-day .weather-icon, .weather-icon")];
    let i = 0;
    for (const element of weatherelements) {
        
        if (data.daily.weather_code[i] !== undefined) {
            element.src = getWeatherImage(data.daily.weather_code[i]);
        }
        i++;
    }

    i = 0;
    const minelements = [...document.querySelectorAll(".min")];
    for (const element of minelements) {
      
        if (data.daily.temperature_2m_min[i] !== undefined) {
            element.innerHTML = Math.round(data.daily.temperature_2m_min[i] )+ "°";
        }
        i++;
    }

    i = 0;
    const maxElements = [...document.querySelectorAll(".max")];
    for (const element of maxElements) {
       
        if (data.daily.temperature_2m_max[i] !== undefined) {
            element.innerHTML = Math.round(data.daily.temperature_2m_max[i] )+ "°";
        }
        i++;
    }
    const dateEls = [...document.querySelectorAll(".forecast-list .forecast-date")];
    const daysArabic = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

    dateEls.forEach((el, idx) => {
        const dayIndex = idx ;
        const dateStr = data.daily?.time?.[dayIndex];
        if (dateStr) {
            const dateObj = new Date(`${dateStr}T12:00:00`);
            if (!Number.isNaN(dateObj.getTime())) {
                el.textContent = daysArabic[dateObj.getDay()];
            }
        }
    });
}

function getWeatherImage(code) {
    if (code === 0) return "images/clear.png";
    if (code === 1 || code === 2 || code === 3 || code === 45 || code === 48) return "images/clouds.png";
    if (code === 51 || code === 53 || code === 55) return "images/drizzle.png";
    if (
        code === 61 || code === 63 || code === 65 ||
        code === 80 || code === 81 || code === 82 ||
        code === 95 || code === 96 || code === 99
    ) {
        return "images/rain.png";
    }
    if (code === 45 || code === 48) {
        return "images/mist.png";
    }
    if (code === 71 || code === 73 || code === 75 || code === 77) {
        return "images/snow.png";
    }
    return "images/clouds.png";
}

renderSavedCities();