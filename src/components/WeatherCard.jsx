// WeatherCard.jsx
// Editorial hero for current conditions, paired with a condition-aware SVG scene.

import {
  convertTemperature,
  formatTemperatureForAccessibility,
} from '../services/weatherService';
import { WeatherScene, getConditionTone } from './WeatherVisual';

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
  const unitLabel = temperatureUnit === 'fahrenheit' ? 'F' : 'C';
  const tone = getConditionTone(condition);
  const convertedFeelsLike = temperatureUnit === 'fahrenheit'
    ? (feelsLike * 9) / 5 + 32
    : feelsLike;

  return (
    <section className={`weather-hero weather-hero--${tone}`} aria-label="Current weather">
      <div className="weather-hero__copy">
        <div className="weather-hero__overline">
          <span className="eyebrow"><i /> Live conditions</span>
          <span className="eyebrow-index">01 / RIGHT NOW</span>
        </div>

        <div className="weather-hero__location">
          <span className="weather-hero__pin" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none"><path d="M19 10C19 15 12 21 12 21S5 15 5 10a7 7 0 1 1 14 0Z" stroke="currentColor" strokeWidth="1.7"/><circle cx="12" cy="10" r="2.3" stroke="currentColor" strokeWidth="1.7"/></svg>
          </span>
          <h2 className="weather-hero__city">{city}</h2>
        </div>

        <div className="weather-hero__reading">
          <span
            className="weather-hero__temperature"
            aria-label={formatTemperatureForAccessibility(temp, temperatureUnit)}
          >
            {displayValue(displayedTemp)}°
          </span>
          <div className="weather-hero__condition-block">
            <span className="weather-hero__unit">{unitLabel}</span>
            <span className="weather-hero__condition">{condition}</span>
          </div>
        </div>

        <p className="weather-hero__summary">
          {Number.isFinite(convertedFeelsLike)
            ? `Feels like ${displayValue(convertedFeelsLike)}°${unitLabel} outside.`
            : 'Current conditions for your location.'}
        </p>

        <div className="weather-metrics" aria-label="Additional weather details">
          <div className="weather-metric">
            <span className="weather-metric__label">Feels like</span>
            <strong>{displayValue(convertedFeelsLike, `°${unitLabel}`)}</strong>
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

        <p className="weather-hero__observed">{formatObservation(observedAt)}</p>
      </div>

      <div className="weather-hero__art">
        <WeatherScene condition={condition} large />
        <span className="weather-hero__art-caption">THE SKY, RIGHT NOW <b>↗</b></span>
      </div>
    </section>
  );
}
