// InsightCard.jsx
// Activity-specific guidance presented as a clear editorial recommendation.

const ACTIVITIES = [
  { value: 'general', label: 'General outdoor plans' },
  { value: 'exercise', label: 'Outdoor exercise' },
  { value: 'walking', label: 'Walking' },
  { value: 'picnic', label: 'Picnic' },
];

export default function InsightCard({ insight, activity, onActivityChange }) {
  const activityLabel = ACTIVITIES.find((option) => option.value === activity)?.label
    ?? 'General outdoor plans';

  return (
    <section className="insight-card" aria-labelledby="activity-planner-title">
      <div className="section-heading insight-card__heading">
        <div>
          <span className="section-kicker">Activity planner</span>
          <h3 id="activity-planner-title">Plan around the weather</h3>
        </div>
      </div>

      <div className="activity-selector">
        <label htmlFor="activity-select">I am planning</label>
        <select
          id="activity-select"
          value={activity}
          onChange={(event) => onActivityChange(event.target.value)}
        >
          {ACTIVITIES.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="insight-card__recommendation" aria-live="polite">
        <span className="insight-card__recommendation-label">{activityLabel}</span>
        <p className="insight-card__text">{insight.text}</p>
      </div>

      <p className="insight-card__note">
        Based on the seven-day forecast. Guidance only, not a safety guarantee.
      </p>
    </section>
  );
}
