// App.jsx — root component and data orchestrator.

import { useRef, useState } from 'react';
import SearchBar from './components/SearchBar';
import LocationPicker from './components/LocationPicker';
import WeatherCard from './components/WeatherCard';
import TrendChart from './components/TrendChart';
import ForecastList from './components/ForecastList';
import InsightCard from './components/InsightCard';
import {
  searchLocations,
  fetchWeatherForLocation,
  processForecast,
  generateActivityInsight,
} from './services/weatherService';

export default function App() {
  const requestIdRef = useRef(0);
  const activityRef = useRef('general');
  const temperatureUnitRef = useRef('celsius');
  const [weatherData, setWeatherData] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [insight, setInsight] = useState(null);
  const [activity, setActivity] = useState('general');
  const [temperatureUnit, setTemperatureUnit] = useState('celsius');
  const [locationChoices, setLocationChoices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function loadWeatherForLocation(location, requestId) {
    const { current, forecast: rawForecast } = await fetchWeatherForLocation(location);
    if (requestId !== requestIdRef.current) return;

    const days = processForecast(rawForecast);
    setWeatherData(current);
    setForecast(days);
    setInsight(generateActivityInsight(
      days,
      activityRef.current,
      temperatureUnitRef.current,
    ));
    setLocationChoices([]);
  }

  async function handleSearch(city) {
    const requestId = ++requestIdRef.current;
    setLoading(true);
    setError('');
    setLocationChoices([]);

    try {
      const locations = await searchLocations(city);
      if (requestId !== requestIdRef.current) return;
      if (locations.length === 1) {
        await loadWeatherForLocation(locations[0], requestId);
      } else {
        setLocationChoices(locations);
      }
    } catch (err) {
      if (requestId === requestIdRef.current) setError(err.message);
    } finally {
      if (requestId === requestIdRef.current) setLoading(false);
    }
  }

  async function handleLocationSelect(location) {
    const requestId = ++requestIdRef.current;
    setLoading(true);
    setError('');
    setLocationChoices([]);

    try {
      await loadWeatherForLocation(location, requestId);
    } catch (err) {
      if (requestId === requestIdRef.current) setError(err.message);
    } finally {
      if (requestId === requestIdRef.current) setLoading(false);
    }
  }

  function handleActivityChange(nextActivity) {
    activityRef.current = nextActivity;
    setActivity(nextActivity);
    setInsight(generateActivityInsight(forecast, nextActivity, temperatureUnitRef.current));
  }

  function handleTemperatureUnitChange(event) {
    const nextUnit = event.target.value;
    temperatureUnitRef.current = nextUnit;
    setTemperatureUnit(nextUnit);
    if (forecast.length > 0) {
      setInsight(generateActivityInsight(forecast, activityRef.current, nextUnit));
    }
  }

  const showResults = Boolean(weatherData);
  const showEmpty = !weatherData && locationChoices.length === 0 && !loading && !error;

  return (
    <div className="app-shell">
      <header className="app-header">
        <a className="brand-lockup" href="#top" aria-label="Weather Trend home">
          <span className="brand-mark" aria-hidden="true">WT</span>
          <span className="brand-copy">
            <span className="brand-kicker">Weather, made useful</span>
            <h1>Weather <b>Trend</b></h1>
          </span>
        </a>

        <div className="header-controls">
          <SearchBar onSearch={handleSearch} loading={loading} />
          <div className="temperature-unit-control">
            <label htmlFor="temperature-unit">Temperature</label>
            <select
              id="temperature-unit"
              value={temperatureUnit}
              onChange={handleTemperatureUnitChange}
            >
              <option value="celsius">°C Celsius</option>
              <option value="fahrenheit">°F Fahrenheit</option>
            </select>
          </div>
        </div>
      </header>

      <main className="app-main" id="top">
        {error && (
          <div className="error-banner" role="alert">
            <span className="error-banner__mark" aria-hidden="true">!</span>
            <span>{error}</span>
          </div>
        )}

        {loading && (
          <div className="loading-state" role="status" aria-live="polite">
            <span className="loading-state__pulse" />
            <p>{weatherData
              ? 'Updating the forecast. Your last results are still available.'
              : 'Finding the location and forecast…'}</p>
          </div>
        )}

        {locationChoices.length > 0 && !loading && (
          <LocationPicker locations={locationChoices} onSelect={handleLocationSelect} />
        )}

        {showResults && (
          <div className="results">
            <WeatherCard
              city={weatherData.name}
              temp={Math.round(weatherData.main.temp * 10) / 10}
              condition={weatherData.weather[0].main}
              feelsLike={weatherData.main.feels_like}
              humidity={weatherData.main.humidity}
              windSpeed={weatherData.wind.speed}
              observedAt={weatherData.observedAt}
              temperatureUnit={temperatureUnit}
            />
            <ForecastList days={forecast} temperatureUnit={temperatureUnit} />
            <div className="planning-grid">
              <InsightCard
                insight={insight}
                activity={activity}
                onActivityChange={handleActivityChange}
              />
              <TrendChart days={forecast} temperatureUnit={temperatureUnit} />
            </div>
          </div>
        )}

        {showEmpty && (
          <section className="welcome-hero" aria-labelledby="welcome-title">
            <div className="welcome-hero__eyebrow">
              <span className="status-dot" />
              Forecast-led planning
            </div>
            <div className="welcome-hero__main">
              <div className="welcome-hero__copy">
                <span className="section-kicker">A better way to read the week</span>
                <h2 id="welcome-title">Make the forecast work for <em>your plans.</em></h2>
                <p className="welcome-hero__description">
                  See what is happening, compare the days ahead and find a better
                  window for the things you want to do outside.
                </p>
              </div>
              <div className="welcome-hero__steps" aria-label="How Weather Trend works">
                <div><span>01</span><strong>Find your place</strong><p>Search any city or town.</p></div>
                <div><span>02</span><strong>Read the week</strong><p>Compare rain, wind and temperature.</p></div>
                <div><span>03</span><strong>Choose your day</strong><p>Get guidance for your activity.</p></div>
              </div>
            </div>
            <p className="welcome-hero__footnote">Start with the city search above.</p>
          </section>
        )}
      </main>

      <footer className="app-footer">
        <span>Weather Trend</span>
        <span>Forecast data by Open-Meteo</span>
        <span>Plan with the forecast · {new Date().getFullYear()}</span>
      </footer>
    </div>
  );
}
