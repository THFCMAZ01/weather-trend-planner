// App.jsx — root component and data orchestrator.

import { useRef, useState } from 'react';
import SearchBar from './components/SearchBar';
import LocationPicker from './components/LocationPicker';
import WeatherCard from './components/WeatherCard';
import TrendChart from './components/TrendChart';
import ForecastList from './components/ForecastList';
import InsightCard from './components/InsightCard';
import { WeatherScene } from './components/WeatherVisual';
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

    // An older request must not replace data from a newer search or selection.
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
      if (requestId === requestIdRef.current) {
        setError(err.message);
      }
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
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
      if (requestId === requestIdRef.current) {
        setError(err.message);
      }
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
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
  const showEmpty = !weatherData
    && locationChoices.length === 0
    && !loading
    && !error;

  return (
    <div className="app-shell">
      <header className="app-header">
        <a className="brand-lockup" href="#top" aria-label="Weather Trend home">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 42 42" fill="none">
              <circle cx="21" cy="21" r="18" stroke="currentColor" strokeWidth="1.2" />
              <path d="M10 25C14 19 18 16 23 15C27 14 31 16 33 19" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M10 29C16 25 22 24 31 26" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              <circle cx="28.5" cy="12.5" r="3.5" fill="#EFB86E" />
            </svg>
          </span>
          <span className="brand-copy">
            <span className="brand-kicker">A CLEARER READ ON THE SKY</span>
            <h1>Weather <b>Trend</b></h1>
          </span>
        </a>

        <div className="header-tools">
          <span className="header-edition">FORECAST STUDIO <i>·</i> 01</span>
          <div className="temperature-unit-control">
            <label htmlFor="temperature-unit">Units</label>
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

      <div className="search-band" id="top">
        <div className="search-band__caption">
          <span>FIND YOUR FORECAST</span>
          <p>Where are you headed?</p>
        </div>
        <SearchBar onSearch={handleSearch} loading={loading} />
      </div>

      <main className="app-main">
        {error && (
          <div className="error-banner" role="alert">
            <span className="error-banner__mark">!</span>
            <span>{error}</span>
          </div>
        )}

        {loading && (
          <div className="loading-state" role="status" aria-live="polite">
            <span className="loading-state__pulse" />
            <p>{weatherData
              ? 'Updating your forecast. Your last successful results are still here.'
              : 'Reading the sky and finding your forecast…'}</p>
          </div>
        )}

        {locationChoices.length > 0 && !loading && (
          <LocationPicker
            locations={locationChoices}
            onSelect={handleLocationSelect}
          />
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
            <div className="welcome-hero__copy">
              <span className="welcome-hero__eyebrow"><i /> THE WEATHER DESK / FIELD NOTES NO. 01</span>
              <h2 id="welcome-title">Make room for <em>the outside.</em></h2>
              <p className="welcome-hero__description">
                A clearer read on today and the days ahead. Find the weather, understand the pattern,
                and choose your moment.
              </p>
              <div className="welcome-hero__rule" />
              <div className="welcome-hero__foot">
                <span>01 — CURRENT CONDITIONS</span>
                <span>02 — SEVEN DAY OUTLOOK</span>
                <span>03 — BETTER PLANS</span>
              </div>
            </div>
            <div className="welcome-hero__visual">
              <WeatherScene condition="Clear" large />
              <div className="welcome-hero__visual-note">
                <span>THE SKY IS ALWAYS IN MOTION</span>
                <b>EST. ON THE EVERYDAY ↗</b>
              </div>
              <span className="welcome-hero__serial">WT / 001</span>
            </div>
          </section>
        )}
      </main>

      <footer className="app-footer">
        <span>Weather Trend</span>
        <span>Forecast data by Open-Meteo</span>
        <span>Made for better days outside · {new Date().getFullYear()}</span>
      </footer>
    </div>
  );
}
