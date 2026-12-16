// InsightCard.jsx
// Props:
//   insight: { icon: string, text: string }
//   activity: selected recommendation profile
//   onActivityChange: callback for selecting an activity

const ACTIVITIES = [
  { value: 'general', label: 'General outdoor plans' },
  { value: 'exercise', label: 'Outdoor exercise' },
  { value: 'walking', label: 'Walking' },
  { value: 'picnic', label: 'Picnic' },
];

export default function InsightCard({ insight, activity, onActivityChange }) {
  return (
    <section className="insight-card" aria-labelledby="activity-planner-title">
      <div className="insight-card__label">Activity planner</div>

      <div className="activity-selector">
        <label htmlFor="activity-select">What are you planning?</label>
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

      <h3 className="insight-card__heading" id="activity-planner-title">
        {activity === 'general'
          ? 'Weather insight'
          : `Recommendation for ${ACTIVITIES.find((option) => option.value === activity)?.label.toLowerCase()}`}
      </h3>

      <div className="insight-card__content" aria-live="polite">
        <span className="insight-card__icon" aria-hidden="true">
          {insight.icon}
        </span>
        <p className="insight-card__text">{insight.text}</p>
      </div>

      <p className="activity-selector__note">
        Recommendations use the seven-day forecast and are guidance, not a safety guarantee.
      </p>
    </section>
  );
}
