// App.jsx — root component and data orchestrator
// Manages search, location selection, and weather results.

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
    <div className="app">
      <header className="app-header">
        <div className="app-header__top">
          <div className="brand-lockup">
            <span className="brand-mark" aria-hidden="true">WT</span>
            <div>
              <p className="brand-kicker">Weather intelligence</p>
              <h1 className="app-header__title">Weather Trend</h1>
            </div>
          </div>
          <div className="temperature-unit-control">
            <label htmlFor="temperature-unit">Units</label>
            <select id="temperature-unit" value={temperatureUnit} onChange={handleTemperatureUnitChange}>
              <option value="celsius">°C Celsius</option>
              <option value="fahrenheit">°F Fahrenheit</option>
            </select>
          </div>
        </div>
        <p className="app-header__subtitle">Understand the forecast. Make better plans.</p>
      </header>

      <main>
        <SearchBar onSearch={handleSearch} loading={loading} />

        {error && (
          <div className="error-banner" role="alert">
            ⚠️&nbsp; {error}
          </div>
        )}

        {loading && (
          <div className="loading-state" aria-live="polite">
            <div className="loading-dots" aria-hidden="true">
              <span /><span /><span />
            </div>
            <p>{weatherData
              ? 'Updating forecast… Your last successful forecast remains visible.'
              : 'Finding location and fetching weather data…'}</p>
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
              temperatureUnit={temperatureUnit}
            />
            <ForecastList days={forecast} temperatureUnit={temperatureUnit} />
            <TrendChart days={forecast} temperatureUnit={temperatureUnit} />
            <InsightCard
              insight={insight}
              activity={activity}
              onActivityChange={handleActivityChange}
            />
          </div>
        )}

        {showEmpty && (
          <div className="empty-state">
            <span className="empty-state__icon">🌍</span>
            <p>Enter a city above to view its 7-day weather forecast</p>
          </div>
        )}
      </main>

      <footer className="app-footer">
        Weather data by Open-Meteo · Forecast planning · {new Date().getFullYear()}
      </footer>
    </div>
  );
}
