// SearchBar.jsx
// Props:
//   onSearch(city: string) — called on valid submit
//   loading: boolean       — indicates that a request is currently running

import { useState } from 'react';

export default function SearchBar({ onSearch, loading }) {
  const [city, setCity] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = city.trim();
    if (!trimmed) return;
    onSearch(trimmed);
  }

  return (
    <form className="search-bar" onSubmit={handleSubmit} noValidate>
      <label className="search-bar__label" htmlFor="city-input">
        Enter city
      </label>
      <div className="search-row">
        <input
          id="city-input"
          type="text"
          placeholder="e.g. Lusaka, London, Nairobi"
          value={city}
          onChange={(e) => setCity(e.target.value)}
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
          {loading && <span className="spinner" aria-hidden="true" />}
          {loading ? 'Search again' : 'Search'}
        </button>
      </div>
      {loading && (
        <p className="search-bar__status" role="status">
          A search is already running. You can start another search.
        </p>
      )}
    </form>
  );
}
