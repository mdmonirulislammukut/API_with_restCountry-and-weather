
const COUNTRY_API_KEY = "rc_live_5238d34c18b54c52977c701aad8f7c77";
const WEATHER_API_KEY ="19b93cb68f9242cc8be181018263011";

const searchBtn = document.getElementById("search-btn");
const countryInput = document.getElementById("country-input");
const countryGrid = document.getElementById("country-grid");
const weatherBox = document.getElementById("weather-box");

searchBtn.addEventListener("click", () => {
    const country = countryInput.value.trim();
    if (country) {
        getCountry(country);
    }
});
async function getCountry(name) {
    countryGrid.innerHTML = "<p>Loading...</p>";
    weatherBox.classList.add("hidden");
    try {
        const res = await fetch(`https://api.restcountries.com/countries/v5?q=${encodeURIComponent(name)}`, {
            headers: {
                "Authorization": `Bearer ${COUNTRY_API_KEY}`
            }
        });
        if (!res.ok) {
            throw new Error(`API Error (${res.status}): Check your REST Countries key or allowed domains.`);
        }
        const result = await res.json();
        const countries = result.data?.objects || result.objects || result.data || result;
        if (!Array.isArray(countries) || countries.length === 0) {
            countryGrid.innerHTML = "<p>No country found. Please try again.</p>";
            return;
        }
        countryGrid.innerHTML = "";
        countries.forEach(c => {
            const countryName = c.names?.common || c.name?.common || "Unknown";
            const alpha2 = (c.codes?.alpha_2 || c.cca2 || "").toLowerCase();
            const flag = alpha2 ? `https://flagcdn.com/w320/${alpha2}.png` : (c.flag?.large || c.flag?.svg || "");
            let capital = "N/A";
            if (Array.isArray(c.capitals) && c.capitals.length > 0) {
                capital = typeof c.capitals[0] === "object" ? c.capitals[0].name : c.capitals[0];
            } else if (Array.isArray(c.capital) && c.capital.length > 0) {
                capital = c.capital[0];
            } else if (typeof c.capital === "string") {
                capital = c.capital;
            }
            const population = c.population ? c.population.toLocaleString() : "N/A";
            countryGrid.innerHTML += `
                <div class="card">
                    <img src="${flag}" alt="Flag of ${countryName}">
                    <h3>${countryName}</h3>
                    <p><strong>Capital:</strong> ${capital}</p>
                    <p><strong>Population:</strong> ${population}</p>
                    <button onclick="getWeather('${capital}', '${countryName}')">More Details</button>
                </div>
            `;
        });
    } catch (error) {
        countryGrid.innerHTML = `<p style="color: red;">${error.message}</p>`;
    }
}
async function getWeather(capital, countryName) {
    weatherBox.classList.remove("hidden");
    weatherBox.innerHTML = "<p>Loading weather...</p>";
    if (capital === "N/A") {
        weatherBox.innerHTML = "<p>No capital city found for weather data.</p>";
        return;
    }
    try {
        const res = await fetch(`https://api.weatherapi.com/v1/current.json?key=${WEATHER_API_KEY}&q=${encodeURIComponent(capital)}`);
        const data = await res.json();
        if (!res.ok) {
            throw new Error(data.error?.message || `Weather Error (${res.status})`);
        }
        weatherBox.innerHTML = `
            <h3>Weather in ${capital}, ${countryName}</h3>
            <p><strong>Temperature:</strong> ${data.current.temp_c} °C</p>
            <p><strong>Condition:</strong> ${data.current.condition.text}</p>
            <p><strong>Humidity:</strong> ${data.current.humidity}%</p>
            <p><strong>Wind:</strong> ${data.current.wind_kph} km/h</p>
        `;
    } catch (error) {
        weatherBox.innerHTML = `<p style="color: red;">${error.message}</p>`;
    }
}