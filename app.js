const startBtn = document.querySelector(".start");
const search = document.querySelector("#inputfield");
const searchIcon = document.querySelector("#searchIcon");
const desc = document.querySelector("#desc");
const temp = document.querySelector("#temp");
const cityName = document.querySelector("#city");
const wind = document.querySelector("#windSpeed");
const humidity = document.querySelector("#humidityper");
const pressure = document.querySelector("#pressure");
const feelsLike = document.querySelector("#feelsLike");
const goHome = document.querySelector(".homeBtn");
const icon = document.querySelector("#icon");
const mainBox1 = document.querySelector(".mainBox1");
const mainBox2 = document.querySelector(".mainBox2");
const mainBox3 = document.querySelector(".mainBox3");
const unitToggle = document.querySelector("#unitToggle");
const loadingSpinner = document.querySelector("#loadingSpinner");
const recentCitiesList = document.querySelector("#recentCitiesList");
const currentDate = document.querySelector("#currentDate");
const currentTime = document.querySelector("#currentTime");

let isCelsius = true;
let lastWeatherData = null;
let cityTimezone = 0;
let recentSearches = JSON.parse(localStorage.getItem("recentSearches")) || [];

const url = "https://api.openweathermap.org/data/2.5/weather?";
const apiKey = "3fd61fda59c3120358dae49029b2284e";

const weatherIcons = {
    Clouds: "image/clouds.png",
    Rain: "image/rain.png",
    Mist: "image/mist.png",
    Haze: "image/haze.png",
    Snow: "image/snow.png",
    Clear: "image/clear.png",
    Drizzle: "image/drizzle.png",
    Thunderstorm: "image/rain.png"
};

function changeIcon(weatherMain) {
    icon.src = weatherIcons[weatherMain] || weatherIcons.Clear;
}

function kelvinToCelsius(kelvin) {
    return Math.round(kelvin - 273.15);
}

function celsiusToFahrenheit(celsius) {
    return Math.round((celsius * 9/5) + 32);
}

function getCountryName(countryCode) {
    const countryNames = {
        'IN': 'India',
        'US': 'United States',
        'GB': 'United Kingdom',
        'CA': 'Canada',
        'AU': 'Australia',
        'JP': 'Japan',
        'CN': 'China',
        'DE': 'Germany',
        'FR': 'France',
        'IT': 'Italy',
        'ES': 'Spain',
        'BR': 'Brazil',
        'MX': 'Mexico',
        'ZA': 'South Africa',
        'RU': 'Russia',
        'KR': 'South Korea',
        'SG': 'Singapore',
        'NZ': 'New Zealand',
        'AE': 'United Arab Emirates',
        'TH': 'Thailand'
    };
    return countryNames[countryCode] || countryCode;
}

function updateDateAndTime() {
    
    const now = new Date();
    const utcTime = now.getTime() + (now.getTimezoneOffset() * 60 * 1000);
    
    
    const cityTime = new Date(utcTime + (cityTimezone * 1000));
    
    const options = { 
        weekday: 'short', 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
    };
    const dateStr = cityTime.toLocaleDateString('en-US', options);
    
    const timeStr = cityTime.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        second: '2-digit',
        hour12: true 
    });
    
    currentDate.innerHTML = dateStr;
    currentTime.innerHTML = timeStr;
}

function updateTemperatureDisplay() {
    if (!lastWeatherData) return;

    const tempC = kelvinToCelsius(lastWeatherData.main.temp);
    const feelsLikeC = kelvinToCelsius(lastWeatherData.main.feels_like);

    if (isCelsius) {
        temp.innerHTML = tempC + "°C";
        feelsLike.innerHTML = `Feels like ${feelsLikeC}°C`;
    } else {
        const tempF = celsiusToFahrenheit(tempC);
        const feelsLikeF = celsiusToFahrenheit(feelsLikeC);
        temp.innerHTML = tempF + "°F";
        feelsLike.innerHTML = `Feels like ${feelsLikeF}°F`;
    }
}

function displayRecentCities() {
    recentCitiesList.innerHTML = "";
    const uniqueCities = [...new Set(recentSearches)].slice(0, 5);
    
    uniqueCities.forEach(city => {
        const cityTag = document.createElement("span");
        cityTag.className = "recentCity";
        cityTag.textContent = city;
        cityTag.addEventListener("click", () => {
            search.value = city;
            getWeatherData(city);
        });
        recentCitiesList.appendChild(cityTag);
    });
}

function showLoading() {
    loadingSpinner.classList.remove("inactive");
}

function hideLoading() {
    loadingSpinner.classList.add("inactive");
}

async function getWeatherData(city) {
    if (!city.trim()) {
        alert("Please enter a city name");
        return;
    }

    showLoading();

    try {
        const finalUrl = `${url}q=${encodeURIComponent(city)}&appid=${apiKey}`;
        const response = await fetch(finalUrl);
        const weatherData = await response.json();

        hideLoading();

        if (weatherData.cod == 404) {
            mainBox2.classList.add("inactive");
            mainBox3.classList.remove("inactive");
            return;
        }

        if (weatherData.cod != 200) {
            alert("Error: Unable to fetch weather data. Please try again.");
            return;
        }

        lastWeatherData = weatherData;
        cityTimezone = weatherData.timezone; // Store timezone offset in seconds
        
        
        recentSearches.unshift(weatherData.name);
        recentSearches = recentSearches.filter((v, i, a) => a.indexOf(v) === i).slice(0, 10);
        localStorage.setItem("recentSearches", JSON.stringify(recentSearches));
        displayRecentCities();

        
        desc.innerHTML = weatherData.weather[0].description;
        cityName.innerHTML = `${weatherData.name}, ${getCountryName(weatherData.sys.country)}`;
        wind.innerHTML = Math.round(weatherData.wind.speed) + " km/h";
        humidity.innerHTML = weatherData.main.humidity + "%";
        pressure.innerHTML = weatherData.main.pressure + " mb";

        updateTemperatureDisplay();
        updateDateAndTime(); // Update time immediately after fetching
        changeIcon(weatherData.weather[0].main);

        mainBox2.classList.remove("inactive");
        mainBox3.classList.add("inactive");
        search.value = "";
    } catch (error) {
        hideLoading();
        console.error("Error fetching weather:", error);
        mainBox2.classList.add("inactive");
        mainBox3.classList.remove("inactive");
    }
}


startBtn.addEventListener("click", () => {
    mainBox1.classList.add("inactive");
    mainBox2.classList.remove("inactive");
    displayRecentCities();
    
    cityTimezone = -(new Date().getTimezoneOffset() * 60);
    updateDateAndTime();
});

searchIcon.addEventListener("click", () => {
    getWeatherData(search.value);
});

search.addEventListener("keypress", (e) => {
    if (e.key == "Enter") {
        getWeatherData(search.value);
    }
});

goHome.addEventListener("click", () => {
    mainBox3.classList.add("inactive");
    mainBox1.classList.remove("inactive");
    search.value = "";
});

unitToggle.addEventListener("click", () => {
    isCelsius = !isCelsius;
    unitToggle.textContent = isCelsius ? "°C | °F" : "°C | °F";
    updateTemperatureDisplay();
});


setInterval(updateDateAndTime, 1000);