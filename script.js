const input = document.getElementById("search");
const suggestionBox = document.getElementById("suggestions");
const errorBox = document.getElementById("error");

/* Suggestions */
input.addEventListener("input", () => {
    const query = input.value.trim();

    if(query.length < 2){
        suggestionBox.innerHTML = "";
        return;
    }

    fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${query}`)
    .then(res => res.json())
    .then(data => {

        suggestionBox.innerHTML = "";

        if(!data.results){
            return;
        }

        data.results.slice(0,5).forEach(city => {
            let div = document.createElement("div");
            div.innerText = city.name + ", " + city.country;

            div.onclick = () => {
                input.value = city.name;
                suggestionBox.innerHTML = "";
                getWeather(city.latitude, city.longitude, city.name);
            };

            suggestionBox.appendChild(div);
        });
    });
});

/* Search */
function searchCity(){
    const city = input.value.trim();
    errorBox.innerText = "";

    if(city === ""){
        errorBox.innerText = "⚠️ Please enter a city name";
        return;
    }

    fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${city}`)
    .then(res => res.json())
    .then(data => {

        if(!data.results){
            errorBox.innerText = "❌ City not found";
            return;
        }

        let {latitude, longitude, name} = data.results[0];
        getWeather(latitude, longitude, name);
    })
    .catch(()=>{
        errorBox.innerText = "⚠️ Network error";
    });
}

/* Weather */
function getWeather(lat, lon, cityName="Your Location"){
    errorBox.innerText = "";

    fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`)
    .then(res => res.json())
    .then(data => {

        document.getElementById("city").innerText = cityName;
        document.getElementById("temp").innerText = data.current_weather.temperature + "°C";
        document.getElementById("wind").innerText = data.current_weather.windspeed;

        let code = data.current_weather.weathercode;
        let condition = "Sunny";

        if(code <= 3) condition = "Cloudy";
        else if(code <= 67) condition = "Rainy";

        document.getElementById("condition").innerText = condition;
    })
    .catch(()=>{
        errorBox.innerText = "❌ Weather not loading";
    });
}

/* Location */
function getLocation(){
    navigator.geolocation.getCurrentPosition(
        (pos)=>{
            getWeather(pos.coords.latitude, pos.coords.longitude);
        },
        ()=>{
            errorBox.innerText = "❌ Allow location access";
        }
    );
}

/* Close suggestions */
document.addEventListener("click", (e)=>{
    if(!e.target.closest(".search-wrapper")){
        suggestionBox.innerHTML = "";
    }
});

/* Auto Load */
getLocation();