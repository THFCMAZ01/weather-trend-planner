// ─────────────────────────────────────────────
// weatherService.js
// Uses Open-Meteo's geocoding and forecast APIs.
// No API key is required for this project.
// ─────────────────────────────────────────────

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const REQUEST_TIMEOUT_MS = 10_000;

function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

function roundToOneDecimal(value) {
  return Math.round(value * 10) / 10;
}

// Forecast values stay in Celsius internally so recommendation thresholds
// remain consistent. Convert only when presenting temperatures to the user.
export function convertTemperature(value, unit = 'celsius') {
  if (!isFiniteNumber(value)) return null;
  return unit === 'fahrenheit' ? (value * 9) / 5 + 32 : value;
}

export function formatTemperature(value, unit = 'celsius', digits = 0) {
  const converted = convertTemperature(value, unit);
  if (!isFiniteNumber(converted)) return '—';
  return `${converted.toFixed(digits)}°${unit === 'fahrenheit' ? 'F' : 'C'}`;
}

// Match the visible current-temperature value in screen-reader announcements.
export function formatTemperatureForAccessibility(value, unit = 'celsius') {
  const converted = convertTemperature(value, unit);
  if (!isFiniteNumber(converted)) return 'Temperature unavailable';

  const rounded = roundToOneDecimal(converted);
  const unitName = unit === 'fahrenheit' ? 'Fahrenheit' : 'Celsius';
  return `${rounded} degrees ${unitName}`;
}

// Keep network and response errors readable for the UI.
async function requestJson(url, serviceName) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    let response;

    try {
      response = await fetch(url, { signal: controller.signal });
    } catch {
      if (controller.signal.aborted) {
        throw new Error(
          `${serviceName} request timed out after ${REQUEST_TIMEOUT_MS / 1000} seconds. Please try again.`,
        );
      }

      throw new Error(
        `Unable to reach ${serviceName.toLowerCase()}. Check your internet connection and try again.`,
      );
    }

    if (!response.ok) {
      throw new Error(`${serviceName} is temporarily unavailable. Please try again.`);
    }

    try {
      return await response.json();
    } catch {
      if (controller.signal.aborted) {
        throw new Error(
          `${serviceName} request timed out after ${REQUEST_TIMEOUT_MS / 1000} seconds. Please try again.`,
        );
      }

      throw new Error(`${serviceName} returned an invalid response. Please try again.`);
    }
  } finally {
    clearTimeout(timeoutId);
  }
}

// STEP 1: Return several geocoding matches so the user can choose
// the intended city instead of silently using the first result.
export async function searchLocations(city) {
  const params = new URLSearchParams({
    name: city,
    count: '5',
    language: 'en',
    format: 'json',
  });

  const data = await requestJson(
    `${GEOCODING_URL}?${params}`,
    'The location search service',
  );

  if (!Array.isArray(data.results) || data.results.length === 0) {
    throw new Error(`No locations found for "${city}". Check the spelling and try again.`);
  }

  const locations = data.results
    .filter((location) => (
      location
      && typeof location.name === 'string'
      && location.name.trim()
      && isFiniteNumber(location.latitude)
      && isFiniteNumber(location.longitude)
    ))
    .map((location) => ({
      latitude: location.latitude,
      longitude: location.longitude,
      name: location.name,
      admin1: location.admin1 || null,
      country: location.country || null,
      countryCode: location.country_code || null,
      timezone: location.timezone || null,
    }));

  if (locations.length === 0) {
    throw new Error('The location search returned incomplete coordinates. Try another search.');
  }

  return locations;
}

// STEP 2: Fetch actual current conditions and daily forecast data separately.
async function getWeatherForecast(latitude, longitude) {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'is_day',
      'precipitation',
      'weather_code',
      'wind_speed_10m',
      'wind_direction_10m',
      'wind_gusts_10m',
    ].join(','),
    daily: [
      'temperature_2m_max',
      'temperature_2m_min',
      'temperature_2m_mean',
      'weather_code',
      'precipitation_probability_max',
      'wind_speed_10m_max',
    ].join(','),
    timezone: 'auto',
    forecast_days: '7',
    temperature_unit: 'celsius',
    wind_speed_unit: 'kmh',
    precipitation_unit: 'mm',
  });

  return requestJson(
    `${FORECAST_URL}?${params}`,
    'The weather forecast service',
  );
}

// WMO weather code to a human-readable condition.
// Reference: https://open-meteo.com/en/docs
export function decodeWeatherCode(code) {
  if (!Number.isInteger(code)) return 'Unknown';
  if (code === 0) return 'Clear';
  if (code === 1 || code === 2) return 'Partly Cloudy';
  if (code === 3) return 'Overcast';
  if (code >= 45 && code <= 48) return 'Foggy';
  if (code >= 51 && code <= 55) return 'Drizzle';
  if (code >= 56 && code <= 57) return 'Freezing Drizzle';
  if (code >= 61 && code <= 65) return 'Rain';
  if (code >= 66 && code <= 67) return 'Freezing Rain';
  if (code >= 71 && code <= 77) return 'Snow';
  if (code >= 80 && code <= 82) return 'Rain Showers';
  if (code >= 85 && code <= 86) return 'Snow Showers';
  if (code >= 95 && code <= 99) return 'Thunderstorm';
  return 'Unknown';
}

// STEP 2: Fetch weather for the location explicitly selected by the user.
// Current conditions come from Open-Meteo's current object, not a forecast hour.
export async function fetchWeatherForLocation(location) {
  if (
    !location
    || !isFiniteNumber(location.latitude)
    || !isFiniteNumber(location.longitude)
    || typeof location.name !== 'string'
  ) {
    throw new Error('Choose a valid location before requesting its weather.');
  }

  const raw = await getWeatherForecast(location.latitude, location.longitude);
  const current = raw.current;

  if (!current || !isFiniteNumber(current.temperature_2m)) {
    throw new Error('Current weather data is unavailable for this location. Please try again.');
  }

  const cityName = [location.name, location.admin1, location.country]
    .filter(Boolean)
    .filter((part, index, parts) => parts.indexOf(part) === index)
    .join(', ');

  return {
    current: {
      name: cityName,
      main: {
        temp: current.temperature_2m,
        feels_like: current.apparent_temperature,
        humidity: current.relative_humidity_2m,
      },
      weather: [
        {
          main: decodeWeatherCode(current.weather_code),
        },
      ],
      wind: {
        speed: current.wind_speed_10m,
        direction: current.wind_direction_10m,
        gust: current.wind_gusts_10m,
      },
      precipitation: current.precipitation,
      isDay: current.is_day === 1,
      observedAt: current.time,
    },
    forecast: raw,
  };
}

// Convert Open-Meteo's daily arrays into the small, consistent shape used
// by the chart and insight components.
export function processForecast(forecastData) {
  const daily = forecastData?.daily;

  if (!daily || !Array.isArray(daily.time) || daily.time.length === 0) {
    throw new Error('The weather service did not return a daily forecast. Please try again.');
  }

  const days = daily.time.map((date, index) => {
    const tempMax = daily.temperature_2m_max?.[index];
    const tempMin = daily.temperature_2m_min?.[index];
    const tempMean = daily.temperature_2m_mean?.[index];

    // Use the API's daily mean when available; otherwise derive a midpoint
    // from the high and low so the existing temperature chart still works.
    const fallbackMean = isFiniteNumber(tempMax) && isFiniteNumber(tempMin)
      ? (tempMax + tempMin) / 2
      : (isFiniteNumber(tempMax) ? tempMax : tempMin);

    const temp = isFiniteNumber(tempMean) ? tempMean : fallbackMean;
    const rawRainProbability = daily.precipitation_probability_max?.[index];
    const rainProb = isFiniteNumber(rawRainProbability)
      ? Math.min(100, Math.max(0, Math.round(rawRainProbability)))
      : null;

    return {
      date,
      temp: isFiniteNumber(temp) ? roundToOneDecimal(temp) : null,
      tempMax: isFiniteNumber(tempMax) ? roundToOneDecimal(tempMax) : null,
      tempMin: isFiniteNumber(tempMin) ? roundToOneDecimal(tempMin) : null,
      condition: decodeWeatherCode(daily.weather_code?.[index]),
      rainProb,
      windSpeedMax: isFiniteNumber(daily.wind_speed_10m_max?.[index])
        ? roundToOneDecimal(daily.wind_speed_10m_max[index])
        : null,
    };
  });

  const usableDays = days.filter((day) => day.date && isFiniteNumber(day.temp));

  if (usableDays.length === 0) {
    throw new Error('The weather service returned incomplete daily temperatures. Please try again.');
  }

  return usableDays;
}

// ── generateInsight ──
// Recommendations use daily high/low temperatures and maximum daily
// precipitation probability. Unknown precipitation data is never treated
// as a 0% chance of rain.
export function generateInsight(days, temperatureUnit = 'celsius') {
  if (!Array.isArray(days) || days.length === 0) {
    return {
      icon: '⚠️',
      text: 'A weather recommendation is unavailable because forecast data is missing.',
    };
  }

  const hotDay = days.find((day) => {
    const dailyHigh = isFiniteNumber(day.tempMax) ? day.tempMax : day.temp;
    return isFiniteNumber(dailyHigh) && dailyHigh > 35;
  });

  if (hotDay) {
    const dailyHigh = isFiniteNumber(hotDay.tempMax) ? hotDay.tempMax : hotDay.temp;
    return {
      icon: '🔥',
      text: `Very hot conditions are expected on ${formatDate(hotDay.date)} — up to ${formatTemperature(dailyHigh, temperatureUnit)}. Stay hydrated and avoid prolonged sun exposure.`,
    };
  }

  const coldDay = days.find((day) => {
    const dailyLow = isFiniteNumber(day.tempMin) ? day.tempMin : day.temp;
    return isFiniteNumber(dailyLow) && dailyLow < 5;
  });

  if (coldDay) {
    const dailyLow = isFiniteNumber(coldDay.tempMin) ? coldDay.tempMin : coldDay.temp;
    return {
      icon: '🥶',
      text: `Cold conditions are expected on ${formatDate(coldDay.date)} — down to ${formatTemperature(dailyLow, temperatureUnit)}. Dress in layers and stay warm.`,
    };
  }

  const rainyDay = days.find((day) => isFiniteNumber(day.rainProb) && day.rainProb > 60);

  if (rainyDay) {
    return {
      icon: '🌧️',
      text: `Rain is likely on ${formatDate(rainyDay.date)} — up to a ${rainyDay.rainProb}% chance of precipitation. Consider an indoor alternative.`,
    };
  }

  const unsuitableConditions = new Set([
    'Thunderstorm',
    'Freezing Rain',
    'Snow',
    'Snow Showers',
  ]);

  const suitableDays = days.filter((day) => (
    isFiniteNumber(day.rainProb)
    && day.rainProb < 40
    && !unsuitableConditions.has(day.condition)
    && (!isFiniteNumber(day.tempMax) || day.tempMax <= 35)
    && (!isFiniteNumber(day.tempMin) || day.tempMin >= 5)
  ));

  const scoreDay = (day) => {
    const temperatureComfort = Math.abs(day.temp - 24);
    const rainPenalty = day.rainProb * 0.1;
    const windPenalty = isFiniteNumber(day.windSpeedMax)
      ? Math.max(0, day.windSpeedMax - 20) * 0.05
      : 0;

    return temperatureComfort + rainPenalty + windPenalty;
  };

  const bestDay = [...suitableDays].sort((a, b) => scoreDay(a) - scoreDay(b))[0];

  if (bestDay) {
    return {
      icon: '✅',
      text: `Best day for outdoor plans: ${formatDate(bestDay.date)} — ${formatTemperatureRange(bestDay, temperatureUnit)}, ${bestDay.condition.toLowerCase()}, and a ${bestDay.rainProb}% chance of rain.`,
    };
  }

  const daysWithRainData = days.filter((day) => isFiniteNumber(day.rainProb));

  if (daysWithRainData.length > 0) {
    const lowestRainDay = [...daysWithRainData]
      .sort((a, b) => a.rainProb - b.rainProb)[0];

    return {
      icon: 'ℹ️',
      text: `No day clearly meets the preferred outdoor conditions. ${formatDate(lowestRainDay.date)} has the lowest forecast rain probability at ${lowestRainDay.rainProb}%. Check the forecast again before making plans.`,
    };
  }

  return {
    icon: 'ℹ️',
    text: 'The forecast does not include precipitation probabilities, so a reliable outdoor-day recommendation cannot be made yet.',
  };
}


// Activity profiles keep the recommendation criteria explicit and testable.
// Limits are practical guidance, not a guarantee of safety or comfort.
const ACTIVITY_RULES = {
  exercise: {
    label: 'outdoor exercise',
    preferredTemperature: 22,
    minimumLow: 8,
    maximumHigh: 30,
    maximumRainProbability: 30,
    maximumWindSpeed: 25,
  },
  walking: {
    label: 'walking',
    preferredTemperature: 22,
    minimumLow: 5,
    maximumHigh: 33,
    maximumRainProbability: 40,
    maximumWindSpeed: 35,
  },
  picnic: {
    label: 'a picnic',
    preferredTemperature: 25,
    minimumLow: 12,
    maximumHigh: 32,
    maximumRainProbability: 20,
    maximumWindSpeed: 20,
  },
};

const SEVERE_WEATHER_CONDITIONS = new Set([
  'Thunderstorm',
  'Freezing Rain',
  'Snow',
  'Snow Showers',
]);

const WET_WEATHER_CONDITIONS = new Set([
  'Drizzle',
  'Freezing Drizzle',
  'Rain',
  'Rain Showers',
  'Freezing Rain',
]);

function getActivityViolations(day, profile, activity, temperatureUnit) {
  const violations = [];

  if (SEVERE_WEATHER_CONDITIONS.has(day.condition)) {
    violations.push(`the forecast shows ${day.condition.toLowerCase()} conditions`);
  }

  if (day.tempMax > profile.maximumHigh) {
    violations.push(
      `the high reaches ${formatTemperature(day.tempMax, temperatureUnit)} (preferred limit: ${formatTemperature(profile.maximumHigh, temperatureUnit)})`,
    );
  }

  if (day.tempMin < profile.minimumLow) {
    violations.push(
      `the overnight low falls to ${formatTemperature(day.tempMin, temperatureUnit)} (preferred minimum: ${formatTemperature(profile.minimumLow, temperatureUnit)})`,
    );
  }

  if (day.rainProb > profile.maximumRainProbability) {
    violations.push(
      `rain probability is ${day.rainProb}% (preferred limit: ${profile.maximumRainProbability}%)`,
    );
  }

  if (day.windSpeedMax > profile.maximumWindSpeed) {
    violations.push(
      `wind reaches ${day.windSpeedMax} km/h (preferred limit: ${profile.maximumWindSpeed} km/h)`,
    );
  }

  if (activity === 'picnic' && WET_WEATHER_CONDITIONS.has(day.condition)) {
    violations.push(`the forecast condition is ${day.condition.toLowerCase()}`);
  }

  return violations;
}

// Return a recommendation for the selected activity. General outdoor plans
// continue to use the original recommendation rules for backwards compatibility.
export function generateActivityInsight(days, activity = 'general', temperatureUnit = 'celsius') {
  if (activity === 'general' || !ACTIVITY_RULES[activity]) {
    return generateInsight(days, temperatureUnit);
  }

  if (!Array.isArray(days) || days.length === 0) {
    return {
      icon: '⚠️',
      text: 'An activity recommendation is unavailable because forecast data is missing.',
    };
  }

  const profile = ACTIVITY_RULES[activity];
  const completeDays = days.filter((day) => (
    isFiniteNumber(day.tempMax)
    && isFiniteNumber(day.tempMin)
    && isFiniteNumber(day.rainProb)
    && isFiniteNumber(day.windSpeedMax)
  ));

  if (completeDays.length === 0) {
    return {
      icon: 'ℹ️',
      text: `There is not enough forecast detail to recommend a day for ${profile.label}. Daily high and low temperatures, rain probability and wind speed are all needed.`,
    };
  }

  const evaluatedDays = completeDays.map((day) => ({
    day,
    violations: getActivityViolations(day, profile, activity, temperatureUnit),
  }));

  const suitableDays = evaluatedDays
    .filter((item) => item.violations.length === 0)
    .sort((a, b) => {
      const getScore = (day) => {
        const averageTemperature = isFiniteNumber(day.temp)
          ? day.temp
          : (day.tempMax + day.tempMin) / 2;

        return (
          Math.abs(averageTemperature - profile.preferredTemperature)
          + (day.rainProb * 0.08)
          + (day.windSpeedMax * 0.04)
          + (WET_WEATHER_CONDITIONS.has(day.condition) ? 4 : 0)
        );
      };

      return getScore(a.day) - getScore(b.day);
    });

  if (suitableDays.length > 0) {
    const bestDay = suitableDays[0].day;

    return {
      icon: '✅',
      text: `Best day for ${profile.label}: ${formatDate(bestDay.date)} — ${formatTemperatureRange(bestDay, temperatureUnit)}, ${bestDay.condition.toLowerCase()}, a ${bestDay.rainProb}% chance of rain, and winds up to ${bestDay.windSpeedMax} km/h.`,
    };
  }

  // Prefer the day that breaks the fewest activity preferences.
  // Keep forecast order when two days have the same number of violations.
  const closestDay = [...evaluatedDays]
    .sort((a, b) => a.violations.length - b.violations.length)[0];

  return {
    icon: 'ℹ️',
    text: `No day meets the preferred conditions for ${profile.label}. The closest option is ${formatDate(closestDay.day.date)}, but ${closestDay.violations.join('; ')}. Consider a more flexible or indoor plan.`,
  };
}

function formatDate(dateString) {
  if (typeof dateString !== 'string') return 'the selected day';

  const date = new Date(`${dateString}T12:00:00`);
  if (Number.isNaN(date.getTime())) return dateString;

  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
}

function formatTemperatureRange(day, temperatureUnit = 'celsius') {
  if (isFiniteNumber(day.tempMin) && isFiniteNumber(day.tempMax)) {
    return `${formatTemperature(day.tempMin, temperatureUnit)}–${formatTemperature(day.tempMax, temperatureUnit)}`;
  }

  return formatTemperature(day.temp, temperatureUnit);
}
