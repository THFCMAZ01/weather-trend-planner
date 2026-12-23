// WeatherCard.jsx — current conditions as a concise, readable summary.

import {
  convertTemperature,
  formatTemperatureForAccessibility,
} from '../services/weatherService';

function displayValue(value, suffix = '') {
  return Number.isFinite(value) ? `${Math.round(value * 10) / 10}${suffix}` : '—';
}

function formatObservation(value) {
  if (typeof value !== 'string') return 'Observation time unavailable';
  const match = value.match(/T(\\d{2}):(\\d{2})/);
  if (!match) return 'Observation time unavailable';
  const hour = Number(match[1]);
  const period = hour >= 12 ? 'PM' : 'AM';
  return `Observed at ${hour % 12 || 12}:${match[2]} ${period} local time`;
}

export default function WeatherCard({
  city,
  temp,
  condition,
  feelsLike,
  humidity,
  windSpeed,
  observedAt,
  temperatureUnit = 'celsius',
}) {
  const displayedTemp = convertTemperature(temp, temperatureUnit);
  const displayedFeelsLike = convertTemperature(feelsLike, temperatureUnit);
  const unitLabel = temperatureUnit === 'fahrenheit' ? 'F' : 'C';

  return (
    <section className="weather-hero" aria-label="Current weather">
      <div className="weather-hero__main">
        <div className="weather-hero__identity">
          <p className="section-kicker">Current conditions</p>
          <h2 className="weather-hero__city">{city}</h2>
          <p className="weather-hero__condition">{condition}</p>
          <p className="weather-hero__context">
            Current conditions at your selected location.
          </p>
        </div>

        <div className="weather-hero__reading">
          <span
            className="weather-hero__temperature"
            aria-label={formatTemperatureForAccessibility(temp, temperatureUnit)}
          >
            {displayValue(displayedTemp)}°{unitLabel}
          </span>
          <span className="weather-hero__observed">{formatObservation(observedAt)}</span>
        </div>
      </div>

      <dl className="weather-metrics" aria-label="Current weather details">
        <div className="weather-metric">
          <dt>Feels like</dt>
          <dd>{displayValue(displayedFeelsLike, `°${unitLabel}`)}</dd>
        </div>
        <div className="weather-metric">
          <dt>Humidity</dt>
          <dd>{displayValue(humidity, '%')}</dd>
        </div>
        <div className="weather-metric">
          <dt>Wind speed</dt>
          <dd>{displayValue(windSpeed, ' km/h')}</dd>
        </div>
      </dl>
    </section>
  );
}
