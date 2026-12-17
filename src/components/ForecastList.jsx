// ForecastList.jsx
// A compact seven-day overview using the daily values returned by Open-Meteo.

const CONDITION_ICONS = {
  Clear: '☀️',
  'Partly Cloudy': '⛅',
  Overcast: '☁️',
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

function formatDay(dateString) {
  if (typeof dateString !== 'string') return 'Forecast';

  const date = new Date(`${dateString}T12:00:00`);
  if (Number.isNaN(date.getTime())) return dateString;

  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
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
      <div className="forecast-section__heading">
        <h3 className="section-title" id="forecast-title">7-day outlook</h3>
        <p>Daily temperatures and precipitation chances</p>
      </div>

      <div className="forecast-grid">
        {days.map((day) => {
          const icon = CONDITION_ICONS[day.condition] ?? '🌡️';
          const rainDescription = Number.isFinite(day.rainProb)
            ? `${day.rainProb}%`
            : 'Unavailable';

          return (
            <article className="forecast-day" key={day.date}>
              <h4 className="forecast-day__date">{formatDay(day.date)}</h4>
              <span className="forecast-day__icon" aria-hidden="true">{icon}</span>
              <p className="forecast-day__condition">{day.condition}</p>

              <div className="forecast-day__temperatures" aria-label="Daily temperature range">
                <strong>{displayTemperature(day.tempMax, temperatureUnit)}</strong>
                <span>{displayTemperature(day.tempMin, temperatureUnit)}</span>
              </div>

              <div className="forecast-day__rain">
                <span aria-hidden="true">☂</span>
                <span>Rain: {rainDescription}</span>
              </div>
              <p className="forecast-day__wind">
                Wind: {Number.isFinite(day.windSpeedMax)
                  ? `${Math.round(day.windSpeedMax)} km/h`
                  : '—'}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
