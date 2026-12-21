// ForecastList.jsx
// Seven-day outlook presented as a continuous forecast rail.

import { WeatherGlyph } from './WeatherVisual';

function formatDay(dateString, index) {
  if (index === 0) return 'Today';
  if (typeof dateString !== 'string') return 'Forecast';

  const date = new Date(`${dateString}T12:00:00`);
  if (Number.isNaN(date.getTime())) return dateString;

  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    day: 'numeric',
  });
}

function displayTemperature(value, unit) {
  if (!Number.isFinite(value)) return '—';
  const converted = unit === 'fahrenheit' ? (value * 9) / 5 + 32 : value;
  return `${Math.round(converted)}°${unit === 'fahrenheit' ? 'F' : 'C'}`;
}

export default function ForecastList({ days, temperatureUnit = 'celsius' }) {
  if (!Array.isArray(days) || days.length === 0) return null;

  return (
    <section className="forecast-section" aria-labelledby="forecast-title">
      <div className="section-heading forecast-section__heading">
        <div>
          <span className="section-heading__index">02 / THE WEEK AHEAD</span>
          <h3 id="forecast-title">Seven day outlook</h3>
        </div>
        <p>Small shifts in the sky. A clearer view of your week.</p>
      </div>

      <div className="forecast-rail">
        {days.map((day, index) => {
          const rainDescription = Number.isFinite(day.rainProb)
            ? `${day.rainProb}%`
            : '—';

          return (
            <article className={`forecast-day${index === 0 ? ' forecast-day--today' : ''}`} key={day.date}>
              <div className="forecast-day__top">
                <h4 className="forecast-day__date">{formatDay(day.date, index)}</h4>
                {index === 0 && <span className="forecast-day__today">NOW</span>}
              </div>
              <WeatherGlyph condition={day.condition} />
              <p className="forecast-day__condition">{day.condition}</p>
              <div className="forecast-day__temperatures" aria-label="Daily temperature range">
                <strong>{displayTemperature(day.tempMax, temperatureUnit)}</strong>
                <span>{displayTemperature(day.tempMin, temperatureUnit)}</span>
              </div>
              <div className="forecast-day__details">
                <span><i className="forecast-day__rain-mark" /> {rainDescription}</span>
                <span>{Number.isFinite(day.windSpeedMax) ? `${Math.round(day.windSpeedMax)} km/h` : 'Wind —'}</span>
              </div>
            </article>
          );
        })}
      </div>
      <div className="forecast-legend">
        <span><b className="legend-dot legend-dot--rain" /> Rain probability</span>
        <span><b className="legend-dot legend-dot--wind" /> Maximum wind speed</span>
      </div>
    </section>
  );
}
