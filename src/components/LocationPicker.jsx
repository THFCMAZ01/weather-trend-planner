// LocationPicker.jsx
// Lets users choose the intended result when a city name has several matches.

export default function LocationPicker({ locations, onSelect }) {
  if (!Array.isArray(locations) || locations.length === 0) return null;

  return (
    <section className="location-picker" aria-labelledby="location-picker-title">
      <div className="location-picker__heading">
        <h2 id="location-picker-title">Choose a location</h2>
        <p>We found several matches. Select the city and region you meant.</p>
      </div>

      <div className="location-picker__list">
        {locations.map((location) => {
          const region = [location.admin1, location.country]
            .filter(Boolean)
            .join(', ');

          return (
            <button
              className="location-picker__option"
              type="button"
              key={`${location.latitude},${location.longitude}`}
              onClick={() => onSelect(location)}
            >
              <span className="location-picker__name">{location.name}</span>
              <span className="location-picker__region">
                {region || 'Region details unavailable'}
              </span>
              <span className="location-picker__arrow" aria-hidden="true">→</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
