// WeatherCard.jsx
// A clear, data-first reading of current conditions.

import {
  convertTemperature,
  formatTemperatureForAccessibility,
} from '../services/weatherService';
import { getConditionTone } from '../services/weatherConditions';
import AtmosphereMark from './AtmosphereMark';

function displayValue(value, suffix = '') {
  return Number.isFinite(value) ? `${Math.round(value * 10) / 10}${suffix}` : '—';
}

function formatObservation(value) {
  if (typeof value !== 'string') return 'Observation time unavailable';
  const match = value.match(/T(\\d{2}):(\\d{2})/);
  if (!match) return 'Observation time unavailable';

  const hour = Number(match[1]);
  const minute = match[2];
  const period = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 || 12;
  return `Observed at ${displayHour}:${minute} ${period} local time`;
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
  const tone = getConditionTone(condition);

  return (
    <section className={`weather-hero weather-hero--${tone}`} aria-label="Current weather">
      <div className="weather-hero__copy">
        <div className="weather-hero__overline">
          <span className="section-kicker">Current conditions</span>
          <span className="weather-hero__observed">{formatObservation(observedAt)}</span>
        </div>

        <h2 className="weather-hero__city">{city}</h2>

        <div className="weather-hero__reading">
          <span
            className="weather-hero__temperature"
            aria-label={formatTemperatureForAccessibility(temp, temperatureUnit)}
          >
            {displayValue(displayedTemp)}<sup>°{unitLabel}</sup>
          </span>
          <span className="weather-hero__condition">{condition}</span>
        </div>

        <div className="weather-metrics" aria-label="Additional weather details">
          <div className="weather-metric">
            <span className="weather-metric__label">Feels like</span>
            <strong>{displayValue(displayedFeelsLike, `°${unitLabel}`)}</strong>
          </div>
          <div className="weather-metric">
            <span className="weather-metric__label">Humidity</span>
            <strong>{displayValue(humidity, '%')}</strong>
          </div>
          <div className="weather-metric">
            <span className="weather-metric__label">Wind</span>
            <strong>{displayValue(windSpeed, ' km/h')}</strong>
          </div>
        </div>
      </div>

      <div className="weather-hero__art">
        <AtmosphereMark condition={condition} />
      </div>
    </section>
  );
}
