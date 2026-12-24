// ForecastList.jsx — a seven-day comparison, not a row of isolated cards.

import { convertTemperature } from '../services/weatherService';

function formatDay(dateString, index) {
  if (index === 0) return 'Today';
  if (typeof dateString !== 'string') return 'Forecast';
  const date = new Date(`${dateString}T12:00:00`);
  if (Number.isNaN(date.getTime())) return dateString;
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

function temperature(value, unit) {
  const converted = convertTemperature(value, unit);
  return Number.isFinite(converted) ? `${Math.round(converted)}°` : '—';
}

function wind(value) {
  return Number.isFinite(value) ? `${Math.round(value)} km/h` : '—';
}

export default function ForecastList({ days, temperatureUnit = 'celsius' }) {
  if (!Array.isArray(days) || days.length === 0) return null;

  const availableBounds = days
    .flatMap((day) => [day.tempMin, day.tempMax])
    .filter(Number.isFinite);
  const lowest = availableBounds.length ? Math.min(...availableBounds) : 0;
  const highest = availableBounds.length ? Math.max(...availableBounds) : 1;
  const span = Math.max(1, highest - lowest);
  const unit = temperatureUnit === 'fahrenheit' ? '°F' : '°C';

  return (
    <section className="forecast-section" aria-labelledby="forecast-title">
      <div className="forecast-section__heading">
        <div>
          <p className="section-kicker">Seven-day outlook</p>
          <h3 id="forecast-title">The next seven days</h3>
        </div>
        <p className="forecast-section__description">
          Compare the temperature range, rain chance and wind for each day.
        </p>
      </div>

      <div className="forecast-table" role="table" aria-label="Seven-day weather outlook">
        <div className="forecast-table__head" role="row">
          <span role="columnheader">Day</span>
          <span role="columnheader">Temperature {unit}</span>
          <span role="columnheader">Rain</span>
          <span role="columnheader">Wind</span>
        </div>

        {days.map((day, index) => {
          const hasRange = Number.isFinite(day.tempMin) && Number.isFinite(day.tempMax);
          const start = hasRange ? ((day.tempMin - lowest) / span) * 100 : 0;
          const end = hasRange ? ((day.tempMax - lowest) / span) * 100 : 0;
          const rangeWidth = Math.max(2, end - start);
          const rainKnown = Number.isFinite(day.rainProb);
          const rainLabel = rainKnown ? `${day.rainProb}%` : '—';
          const rainWidth = rainKnown ? `${day.rainProb}%` : '0%';

          return (
            <div
              className={index === 0 ? 'forecast-row forecast-row--today' : 'forecast-row'}
              role="row"
              key={day.date}
            >
              <div className="forecast-row__identity" role="cell">
                <strong>{formatDay(day.date, index)}</strong>
                <span>{day.condition}</span>
              </div>

              <div className="forecast-row__range" role="cell">
                <div className="forecast-range-values">
                  <strong>{temperature(day.tempMax, temperatureUnit)}</strong>
                  <span>{temperature(day.tempMin, temperatureUnit)}</span>
                </div>
                <div className="forecast-range-track" aria-hidden="true">
                  <span
                    className="forecast-range-track__fill"
                    style={{ left: `${start}%`, width: `${rangeWidth}%` }}
                  />
                </div>
              </div>

              <div className="forecast-row__rain" role="cell">
                <div className="forecast-value-heading">
                  <span className="forecast-mobile-label">Rain</span>
                  <strong>{rainLabel}</strong>
                </div>
                <div className="forecast-mini-track" aria-hidden="true">
                  <span style={{ width: rainWidth }} />
                </div>
              </div>

              <div className="forecast-row__wind" role="cell">
                <span className="forecast-mobile-label">Wind</span>
                <strong>{wind(day.windSpeedMax)}</strong>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
