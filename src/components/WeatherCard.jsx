// WeatherCard.jsx
// Displays current conditions and a few useful live weather measurements.

import {
  convertTemperature,
  formatTemperatureForAccessibility,
} from '../services/weatherService';

const CONDITION_ICONS = {
  Clear: '☀️',
  'Partly Cloudy': '⛅',
  Overcast: '☁️',
  Cloudy: '☁️',
  Foggy: '🌫️',
  Drizzle: '🌦️',
  'Freezing Drizzle': '🌨️',
  Rain: '🌧️',
  'Freezing Rain': '🌨️',
  Snow: '❄️',
  'Rain Showers': '🌧️',
  'Snow Showers': '🌨️',
  Thunderstorm: '⛈️',
};

function displayValue(value, suffix = '') {
  return Number.isFinite(value) ? `${Math.round(value * 10) / 10}${suffix}` : '—';
}

export default function WeatherCard({
  city,
  temp,
  condition,
  feelsLike,
  humidity,
  windSpeed,
  temperatureUnit = 'celsius',
}) {
  const icon = CONDITION_ICONS[condition] ?? '🌡️';
  const displayedTemp = convertTemperature(temp, temperatureUnit);

  return (
    <section className="weather-card" aria-label="Current weather">
      <div className="weather-card__eyebrow">Current weather</div>
      <div className="weather-card__header">
        <span className="weather-card__icon" aria-hidden="true">{icon}</span>
        <h2 className="weather-card__city">{city}</h2>
      </div>

      <div className="weather-card__body">
        <span
          className="weather-card__temp"
          aria-label={formatTemperatureForAccessibility(temp, temperatureUnit)}
        >
          {displayValue(displayedTemp)}°{temperatureUnit === 'fahrenheit' ? 'F' : 'C'}
        </span>
        <span className="weather-card__condition">{condition}</span>
      </div>

      <div className="weather-card__metrics" aria-label="Additional weather details">
        <div className="weather-card__metric">
          <span className="weather-card__metric-label">Feels like</span>
          <strong>{displayValue(temperatureUnit === 'fahrenheit' ? (feelsLike * 9) / 5 + 32 : feelsLike, temperatureUnit === 'fahrenheit' ? '°F' : '°C')}</strong>
        </div>
        <div className="weather-card__metric">
          <span className="weather-card__metric-label">Humidity</span>
          <strong>{displayValue(humidity, '%')}</strong>
        </div>
        <div className="weather-card__metric">
          <span className="weather-card__metric-label">Wind</span>
          <strong>{displayValue(windSpeed, ' km/h')}</strong>
        </div>
      </div>
    </section>
  );
}
