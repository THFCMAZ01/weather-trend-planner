// SearchBar.jsx
// Compact location search designed to sit alongside the Weather Trend masthead.

import { useState } from 'react';

export default function SearchBar({ onSearch, loading }) {
  const [city, setCity] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    const trimmed = city.trim();
    if (!trimmed) return;
    onSearch(trimmed);
  }

  return (
    <form className="search-bar" onSubmit={handleSubmit} noValidate>
      <label className="search-bar__label" htmlFor="city-input">
        Explore a location
      </label>
      <div className="search-row">
        <span className="search-row__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none"><circle cx="10.8" cy="10.8" r="6.8" stroke="currentColor" strokeWidth="1.7"/><path d="M16 16L21 21" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg>
        </span>
        <input
          id="city-input"
          type="text"
          placeholder="Try Lusaka, Ndola or Nairobi"
          value={city}
          onChange={(event) => setCity(event.target.value)}
          autoComplete="off"
          autoCorrect="off"
          spellCheck="false"
          aria-label="City name"
        />
        <button
          type="submit"
          disabled={!city.trim()}
          aria-label={loading ? 'Search weather again' : 'Search weather'}
        >
          <span>{loading ? 'Search again' : 'Explore'}</span>
          <span className="search-row__arrow" aria-hidden="true">↗</span>
        </button>
      </div>
      {loading && (
        <p className="search-bar__status" role="status">
          <span className="search-bar__pulse" />
          A search is in progress. You can start another one.
        </p>
      )}
    </form>
  );
}
