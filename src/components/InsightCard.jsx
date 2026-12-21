// InsightCard.jsx
// Activity-specific planning recommendation in the Weather Trend visual system.

const ACTIVITIES = [
  { value: 'general', label: 'General outdoor plans' },
  { value: 'exercise', label: 'Outdoor exercise' },
  { value: 'walking', label: 'Walking' },
  { value: 'picnic', label: 'Picnic' },
];

export default function InsightCard({ insight, activity, onActivityChange }) {
  const activityLabel = ACTIVITIES.find((option) => option.value === activity)?.label
    ?? 'General outdoor plans';
  const isPositive = insight.icon === '✅';

  return (
    <section className="insight-card" aria-labelledby="activity-planner-title">
      <div className="insight-card__topline">
        <span className="section-heading__index">03 / MAKE A PLAN</span>
        <span className="insight-card__status">{isPositive ? 'GOOD WINDOW FOUND' : 'FORECAST GUIDANCE'}</span>
      </div>

      <div className="insight-card__title-row">
        <div>
          <p className="insight-card__kicker">Weather intelligence</p>
          <h3 id="activity-planner-title">Make the most of it.</h3>
        </div>
        <span className="insight-card__symbol" aria-hidden="true">{isPositive ? '↗' : '✳'}</span>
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
        <span className="insight-card__icon" aria-hidden="true">{insight.icon}</span>
        <div>
          <span className="insight-card__recommendation-label">{activityLabel}</span>
          <p className="insight-card__text">{insight.text}</p>
        </div>
      </div>

      <p className="insight-card__note">
        Built from the seven-day forecast. A planning aid, not a safety guarantee.
      </p>
    </section>
  );
}
