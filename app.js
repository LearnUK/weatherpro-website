const $=id=>document.getElementById(id);
let place={name:"London",country:"United Kingdom",lat:51.5072,lon:-0.1276};
const weatherCodes={0:["Clear sky","☀️"],1:["Mainly clear","🌤️"],2:["Partly cloudy","⛅"],3:["Overcast","☁️"],45:["Fog","🌫️"],48:["Depositing rime fog","🌫️"],51:["Light drizzle","🌦️"],53:["Drizzle","🌦️"],55:["Dense drizzle","🌧️"],61:["Light rain","🌦️"],63:["Rain","🌧️"],65:["Heavy rain","🌧️"],71:["Light snow","🌨️"],73:["Snow","❄️"],75:["Heavy snow","❄️"],80:["Rain showers","🌦️"],81:["Rain showers","🌧️"],82:["Heavy showers","⛈️"],95:["Thunderstorm","⛈️"],96:["Thunderstorm with hail","⛈️"],99:["Severe thunderstorm","⛈️"]};
function wx(code){return weatherCodes[code]||["Mixed conditions","🌤️"]}
function timeLabel(t){return new Date(t).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})}
function dayLabel(t){return new Date(t).toLocaleDateString([],{weekday:"short",month:"short",day:"numeric"})}
async function loadWeather(){
  $("cityName").textContent=`${place.name}${place.country?", "+place.country:""}`;
  $("updated").textContent="Updating…";
  const url=`https://api.open-meteo.com/v1/forecast?latitude=${place.lat}&longitude=${place.lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,pressure_msl,wind_speed_10m&hourly=temperature_2m,precipitation_probability,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max&forecast_days=14&timezone=auto`;
  try{
    const r=await fetch(url);if(!r.ok)throw Error("Weather service unavailable");const d=await r.json(),c=d.current,code=c.weather_code,condition=wx(code);
    $("temp").textContent=Math.round(c.temperature_2m)+"°";$("feels").textContent=Math.round(c.apparent_temperature)+"°";
    $("condition").textContent=condition[0];$("weatherIcon").textContent=condition[1];
    $("humidity").textContent=c.relative_humidity_2m+"%";$("humidity2").textContent=c.relative_humidity_2m+"%";
    $("wind").textContent=Math.round(c.wind_speed_10m)+" km/h";$("pressure").textContent=Math.round(c.pressure_msl)+" hPa";$("pressure2").textContent=Math.round(c.pressure_msl)+" hPa";
    $("visibility").textContent="—";$("aqi").textContent="Not included in this feed";$("aqiText").textContent="AQI data integration planned";
    const nowIndex=Math.max(0,d.hourly.time.findIndex(t=>t>=c.time));
    $("hourlyList").innerHTML=d.hourly.time.slice(nowIndex,nowIndex+24).map((t,i)=>{const j=nowIndex+i,w=wx(d.hourly.weather_code[j]);return `<div class="hour-card"><div class="time">${timeLabel(t)}</div><div class="icon">${w[1]}</div><div class="degree">${Math.round(d.hourly.temperature_2m[j])}°</div><div class="time">💧 ${d.hourly.precipitation_probability[j]??0}%</div></div>`}).join("");
    $("sunInfo").textContent=`Sunrise ${timeLabel(d.daily.sunrise[0])} · Sunset ${timeLabel(d.daily.sunset[0])}`;
    $("minmax").textContent=`Today: High ${Math.round(d.daily.temperature_2m_max[0])}° · Low ${Math.round(d.daily.temperature_2m_min[0])}°`;
    $("rain").textContent=(d.daily.precipitation_probability_max[0]??0)+"%";
    $("forecastList").innerHTML=d.daily.time.map((t,i)=>{const w=wx(d.daily.weather_code[i]);return `<div class="day-card"><div>${dayLabel(t)}</div><div class="icon">${w[1]}</div><div class="date">${w[0]}</div><div class="range">${Math.round(d.daily.temperature_2m_max[i])}° / ${Math.round(d.daily.temperature_2m_min[i])}°</div><div class="rain">Rain ${d.daily.precipitation_probability_max[i]??0}%</div></div>`}).join("");
    $("updated").textContent="Live forecast · "+timeLabel(c.time);
  }catch(e){$("condition").textContent="Unable to load weather";$("updated").textContent="Please try again later";console.error(e)}
}
async function searchCity(name){
  if(!name.trim())return;
  $("cityName").textContent="Searching…";
  try{const r=await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=1&language=en&format=json`);const d=await r.json();if(!d.results?.length)throw Error("City not found");const x=d.results[0];place={name:x.name,country:x.country,lat:x.latitude,lon:x.longitude};loadWeather()}catch(e){$("cityName").textContent="City not found — try another search"}
}
$("searchForm").addEventListener("submit",e=>{e.preventDefault();searchCity($("cityInput").value)});
$("locBtn").addEventListener("click",()=>{if(!navigator.geolocation){alert("Location is not supported in this browser.");return}navigator.geolocation.getCurrentPosition(async p=>{place={name:"My Location",country:"",lat:p.coords.latitude,lon:p.coords.longitude};try{const r=await fetch(`https://geocoding-api.open-meteo.com/v1/reverse?latitude=${place.lat}&longitude=${place.lon}&language=en&format=json`);const d=await r.json();if(d.name)place.name=d.name;if(d.country)place.country=d.country}catch{}loadWeather()},()=>alert("Location permission was denied. Please search for a city instead."))});
$("themeBtn").addEventListener("click",()=>{document.body.classList.toggle("light");$("themeBtn").textContent=document.body.classList.contains("light")?"☀":"☾"});
$("year").textContent=new Date().getFullYear();loadWeather();
