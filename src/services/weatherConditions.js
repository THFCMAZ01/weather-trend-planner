const CONDITION_TONES = {
  Clear: 'clear',
  'Partly Cloudy': 'partly',
  Overcast: 'cloudy',
  Cloudy: 'cloudy',
  Foggy: 'fog',
  Drizzle: 'rain',
  'Freezing Drizzle': 'rain',
  Rain: 'rain',
  'Freezing Rain': 'rain',
  Snow: 'snow',
  'Rain Showers': 'rain',
  'Snow Showers': 'snow',
  Thunderstorm: 'storm',
};

export function getConditionTone(condition) {
  return CONDITION_TONES[condition] ?? 'cloudy';
}
