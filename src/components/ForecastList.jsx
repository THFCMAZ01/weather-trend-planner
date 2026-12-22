// ForecastList.jsx
// A scannable, seven-day outlook with no decorative weather illustrations.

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
  return `${Math.round(converted)}°`;
}

export default function ForecastList({ days, temperatureUnit = 'celsius' }) {
  if (!Array.isArray(days) || days.length === 0) return null;

  const unitLabel = temperatureUnit === 'fahrenheit' ? 'F' : 'C';

  return (
    <section className="forecast-section" aria-labelledby="forecast-title">
      <div className="section-heading forecast-section__heading">
        <div>
          <span className="section-kicker">The week ahead</span>
          <h3 id="forecast-title">Seven day outlook</h3>
        </div>
        <p>Daily highs, lows and the chance of rain.</p>
      </div>

      <div className="forecast-rail">
        {days.map((day, index) => {
          const rainDescription = Number.isFinite(day.rainProb)
            ? `${day.rainProb}%`
            : '—';
          const windDescription = Number.isFinite(day.windSpeedMax)
            ? `${Math.round(day.windSpeedMax)} km/h`
            : '—';

          return (
            <article
              className={`forecast-day${index === 0 ? ' forecast-day--today' : ''}`}
              key={day.date}
            >
              <div className="forecast-day__top">
                <h4 className="forecast-day__date">{formatDay(day.date, index)}</h4>
                {index === 0 && <span className="forecast-day__today">Today</span>}
              </div>

              <p className="forecast-day__condition">{day.condition}</p>

              <div className="forecast-day__temperatures" aria-label="Daily temperature range">
                <strong>{displayTemperature(day.tempMax, temperatureUnit)}</strong>
                <span>{displayTemperature(day.tempMin, temperatureUnit)}</span>
                <small>°{unitLabel}</small>
              </div>

              <div className="forecast-day__details">
                <span className="forecast-day__rain">
                  <i aria-hidden="true" />
                  Rain {rainDescription}
                </span>
                <span>Wind {windDescription}</span>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
