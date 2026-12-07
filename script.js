const apiKey="897669f2e68b543f5fecaef6766b18df";
const apiUrl = "https://geocoding-api.open-meteo.com/v1/search?count=1&language=ar";
const apiweather = "https://api.open-meteo.com/v1/forecast?latitude=34.72405&longitude=36.72559&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=auto"
const cityInput = document.querySelector("#city-input");
const searchBtn = document.querySelector("#search-btn");

searchBtn.addEventListener("click", () => {
    const cityName = cityInput.value.trim();

    if (!cityName) {
        console.log("يرجى إدخال اسم المدينة");
        return;
    }
    document.querySelector(".weather").style.display = "block";
    checkCoordinates(cityName);
});
async function checkCoordinates(name) {
    const response = await fetch(apiUrl + `&name=${name}`);
    var data = await response.json();
    const latitude = data.results[0].latitude;
    const longitude = data.results[0].longitude;
    const city=data.results[0].name;
    checkWeather(longitude, latitude,city);
}
async function checkWeather(longitude, latitude,city) {
    const responseweather = await fetch(apiweather + `&longitude=${longitude}&latitude=${latitude}`);
    var data = await responseweather.json();
    document.querySelector(".city").innerHTML=`${city}`;
    document.querySelector(".temp").innerHTML = Math.round(data.current.temperature_2m);
    document.querySelector(".humidity").innerHTML = data.current.relative_humidity_2m;
    document.querySelector(".wind").innerHTML = data.current.wind_speed_10m;
    document.querySelector(".weather1-icon").src=getWeatherImage(data.current.weather_code);
    const weatherelements=[...document.querySelectorAll(".weather-icon")];
    let i=0;
    for(element of weatherelements)
    {
        element.src=getWeatherImage(data.daily.weather_code[i]);
        i++;
    }
    i=0;
    //document.querySelector(".wind").innerHTML = data.current.wind_speed_10m;
    const minelements = [...document.querySelectorAll(".min")];
    for (element of minelements) {
        element.innerHTML= Math.round(data.daily.temperature_2m_min[i]);
        i++;
    }

    i=0;
    const maxElements = [...document.querySelectorAll(".max")];
    for (element of maxElements) {
        element.innerHTML = Math.round(data.daily.temperature_2m_max[i]);
        i++;
    }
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
    if(code===45||code===48){
        return "images/mist.png";
    }
    if(code===71||code===73||code===75||code===77)
    {
        return "images/snow.png";
    }
    return "images/clouds.png";
}
