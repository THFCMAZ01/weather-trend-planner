// LocationPicker.jsx
// Keeps ambiguous city results easy to distinguish without decorative controls.

export default function LocationPicker({ locations, onSelect }) {
  if (!Array.isArray(locations) || locations.length === 0) return null;

  return (
    <section className="location-picker" aria-labelledby="location-picker-title">
      <div className="location-picker__heading">
        <span className="section-kicker">Location results</span>
        <h2 id="location-picker-title">Choose the right place</h2>
        <p>More than one location matched that name.</p>
      </div>

      <div className="location-picker__list">
        {locations.map((location, index) => {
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
              <span className="location-picker__number">{String(index + 1).padStart(2, '0')}</span>
              <span className="location-picker__name">{location.name}</span>
              <span className="location-picker__region">
                {region || 'Region details unavailable'}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
