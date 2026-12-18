import test from 'node:test';
import assert from 'node:assert/strict';
import {
  decodeWeatherCode,
  searchLocations,
  fetchWeatherForLocation,
  processForecast,
  generateInsight,
  convertTemperature,
  formatTemperature,
  formatTemperatureForAccessibility,
} from '../src/services/weatherService.js';

test('decodes common WMO weather codes', () => {
  assert.equal(decodeWeatherCode(0), 'Clear');
  assert.equal(decodeWeatherCode(2), 'Partly Cloudy');
  assert.equal(decodeWeatherCode(61), 'Rain');
  assert.equal(decodeWeatherCode(95), 'Thunderstorm');
  assert.equal(decodeWeatherCode(null), 'Unknown');
});

test('processes daily forecast values', () => {
  const days = processForecast({
    daily: {
      time: ['2026-12-16', '2026-12-17'],
      temperature_2m_max: [30.4, 28],
      temperature_2m_min: [18.2, 17],
      temperature_2m_mean: [24.3, 22.5],
      weather_code: [1, 61],
      precipitation_probability_max: [10, 75],
      wind_speed_10m_max: [14.6, 22],
    },
  });

  assert.equal(days.length, 2);
  assert.deepEqual(days[0], {
    date: '2026-12-16',
    temp: 24.3,
    tempMax: 30.4,
    tempMin: 18.2,
    condition: 'Partly Cloudy',
    rainProb: 10,
    windSpeedMax: 14.6,
  });
  assert.equal(days[1].rainProb, 75);
  assert.equal(days[1].condition, 'Rain');
});

test('uses high and low midpoint when daily mean is missing', () => {
  const [day] = processForecast({
    daily: {
      time: ['2026-12-16'],
      temperature_2m_max: [30],
      temperature_2m_min: [18],
      weather_code: [0],
    },
  });

  assert.equal(day.temp, 24);
  assert.equal(day.rainProb, null);
});

test('rejects a missing daily forecast', () => {
  assert.throws(() => processForecast({}), /did not return a daily forecast/);
});

test('prioritises a heat warning using the daily high', () => {
  const insight = generateInsight([{
    date: '2026-12-16',
    temp: 29,
    tempMax: 37,
    tempMin: 21,
    rainProb: 5,
    condition: 'Clear',
  }]);

  assert.match(insight.text, /Very hot conditions/);
  assert.match(insight.text, /37°C/);
});

test('does not recommend a day when every rain probability is high', () => {
  const insight = generateInsight([
    {
      date: '2026-12-16',
      temp: 24,
      tempMax: 29,
      tempMin: 19,
      rainProb: 85,
      condition: 'Rain',
    },
    {
      date: '2026-12-17',
      temp: 25,
      tempMax: 30,
      tempMin: 20,
      rainProb: 70,
      condition: 'Rain',
    },
  ]);

  assert.match(insight.text, /Rain is likely/);
  assert.match(insight.text, /85% chance of precipitation/);
  assert.doesNotMatch(insight.text, /Best day for outdoor plans/);
});

test('does not treat missing rain probability as zero rain', () => {
  const insight = generateInsight([{
    date: '2026-12-16',
    temp: 24,
    tempMax: 29,
    tempMin: 19,
    rainProb: null,
    condition: 'Clear',
  }]);

  assert.match(insight.text, /does not include precipitation probabilities/);
});


test('searches multiple location matches and keeps their region details', async () => {
  const originalFetch = globalThis.fetch;
  let requestedUrl;

  globalThis.fetch = async (url) => {
    requestedUrl = new URL(url);
    return {
      ok: true,
      json: async () => ({
        results: [
          {
            name: 'Springfield',
            latitude: 39.78,
            longitude: -89.64,
            admin1: 'Illinois',
            country: 'United States',
            country_code: 'US',
            timezone: 'America/Chicago',
          },
          {
            name: 'Springfield',
            latitude: 42.10,
            longitude: -72.59,
            admin1: 'Massachusetts',
            country: 'United States',
            country_code: 'US',
            timezone: 'America/New_York',
          },
          {
            name: 'Invalid result',
            latitude: null,
            longitude: 12,
            country: 'Nowhere',
          },
        ],
      }),
    };
  };

  try {
    const locations = await searchLocations('Springfield');

    assert.equal(requestedUrl.searchParams.get('count'), '5');
    assert.equal(locations.length, 2);
    assert.equal(locations[0].admin1, 'Illinois');
    assert.equal(locations[1].admin1, 'Massachusetts');
    assert.equal(locations[0].countryCode, 'US');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('reports when a city search has no matches', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => ({
    ok: true,
    json: async () => ({ results: [] }),
  });

  try {
    await assert.rejects(
      searchLocations('NotARealPlace'),
      /No locations found/,
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('rejects invalid coordinates before requesting a forecast', async () => {
  await assert.rejects(
    fetchWeatherForLocation({ name: 'Unknown', latitude: null, longitude: 10 }),
    /Choose a valid location/,
  );
});


test('fetches weather for the selected coordinates and maps current conditions', async () => {
  const originalFetch = globalThis.fetch;
  let requestedUrl;

  globalThis.fetch = async (url) => {
    requestedUrl = new URL(url);

    return {
      ok: true,
      json: async () => ({
        current: {
          temperature_2m: 27.4,
          apparent_temperature: 29.1,
          relative_humidity_2m: 62,
          weather_code: 2,
          wind_speed_10m: 12.8,
          wind_direction_10m: 140,
          wind_gusts_10m: 20.5,
          precipitation: 0,
          is_day: 1,
          time: '2026-12-16T14:00',
        },
        daily: { time: ['2026-12-16'] },
      }),
    };
  };

  try {
    const result = await fetchWeatherForLocation({
      name: 'Lusaka',
      admin1: 'Lusaka Province',
      country: 'Zambia',
      latitude: -15.4167,
      longitude: 28.2833,
    });

    assert.equal(requestedUrl.searchParams.get('latitude'), '-15.4167');
    assert.equal(requestedUrl.searchParams.get('longitude'), '28.2833');
    assert.equal(result.current.name, 'Lusaka, Lusaka Province, Zambia');
    assert.equal(result.current.main.temp, 27.4);
    assert.equal(result.current.main.feels_like, 29.1);
    assert.equal(result.current.main.humidity, 62);
    assert.equal(result.current.weather[0].main, 'Partly Cloudy');
    assert.equal(result.current.wind.speed, 12.8);
    assert.equal(result.current.observedAt, '2026-12-16T14:00');
    assert.deepEqual(result.forecast.daily.time, ['2026-12-16']);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('reports a network error when location search cannot reach its service', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => {
    throw new TypeError('Network unavailable');
  };

  try {
    await assert.rejects(
      searchLocations('Lusaka'),
      /Unable to reach the location search service/,
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('reports an unavailable forecast service for a non-success HTTP response', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => ({
    ok: false,
    status: 503,
  });

  try {
    await assert.rejects(
      fetchWeatherForLocation({
        name: 'Lusaka',
        latitude: -15.4167,
        longitude: 28.2833,
      }),
      /The weather forecast service is temporarily unavailable/,
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('reports an invalid response when the geocoding service returns malformed JSON', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => ({
    ok: true,
    json: async () => {
      throw new SyntaxError('Unexpected token');
    },
  });

  try {
    await assert.rejects(
      searchLocations('Lusaka'),
      /The location search service returned an invalid response/,
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('rejects a forecast response without a numeric current temperature', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => ({
    ok: true,
    json: async () => ({
      current: { temperature_2m: 'warm' },
    }),
  });

  try {
    await assert.rejects(
      fetchWeatherForLocation({
        name: 'Lusaka',
        latitude: -15.4167,
        longitude: 28.2833,
      }),
      /Current weather data is unavailable/,
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});


test('times out when a service request does not respond', async () => {
  const originalFetch = globalThis.fetch;
  const originalSetTimeout = globalThis.setTimeout;
  const originalClearTimeout = globalThis.clearTimeout;

  globalThis.setTimeout = (callback) => {
    queueMicrotask(callback);
    return 1;
  };
  globalThis.clearTimeout = () => {};
  globalThis.fetch = async (_url, { signal }) => new Promise((_resolve, reject) => {
    signal.addEventListener('abort', () => reject(new Error('Request aborted')), {
      once: true,
    });
  });

  try {
    await assert.rejects(
      searchLocations('Lusaka'),
      /location search service request timed out after 10 seconds/,
    );
  } finally {
    globalThis.fetch = originalFetch;
    globalThis.setTimeout = originalSetTimeout;
    globalThis.clearTimeout = originalClearTimeout;
  }
});


test('recommends a suitable day for outdoor exercise using activity limits', async () => {
  const { generateActivityInsight } = await import('../src/services/weatherService.js');
  const insight = generateActivityInsight([
    {
      date: '2026-12-16',
      temp: 24,
      tempMax: 31,
      tempMin: 18,
      rainProb: 10,
      windSpeedMax: 12,
      condition: 'Clear',
    },
    {
      date: '2026-12-17',
      temp: 22,
      tempMax: 27,
      tempMin: 16,
      rainProb: 5,
      windSpeedMax: 10,
      condition: 'Partly Cloudy',
    },
  ], 'exercise');

  assert.match(insight.text, /Best day for outdoor exercise/);
  assert.match(insight.text, /Dec 17/);
});

test('uses stricter rain limits for a picnic than for walking', async () => {
  const { generateActivityInsight } = await import('../src/services/weatherService.js');
  const forecast = [{
    date: '2026-12-16',
    temp: 24,
    tempMax: 28,
    tempMin: 18,
    rainProb: 30,
    windSpeedMax: 12,
    condition: 'Partly Cloudy',
  }];

  const walking = generateActivityInsight(forecast, 'walking');
  const picnic = generateActivityInsight(forecast, 'picnic');

  assert.match(walking.text, /Best day for walking/);
  assert.match(picnic.text, /No day meets the preferred conditions for a picnic/);
  assert.match(picnic.text, /rain probability is 30%/);
});

test('does not recommend outdoor exercise during thunderstorms', async () => {
  const { generateActivityInsight } = await import('../src/services/weatherService.js');
  const insight = generateActivityInsight([{
    date: '2026-12-16',
    temp: 24,
    tempMax: 28,
    tempMin: 18,
    rainProb: 5,
    windSpeedMax: 10,
    condition: 'Thunderstorm',
  }], 'exercise');

  assert.match(insight.text, /No day meets the preferred conditions/);
  assert.match(insight.text, /thunderstorm conditions/);
});

test('requires complete forecast measurements for activity recommendations', async () => {
  const { generateActivityInsight } = await import('../src/services/weatherService.js');
  const insight = generateActivityInsight([{
    date: '2026-12-16',
    temp: 24,
    tempMax: 28,
    tempMin: 18,
    rainProb: null,
    windSpeedMax: 10,
    condition: 'Clear',
  }], 'walking');

  assert.match(insight.text, /not enough forecast detail/);
});

test('keeps the original general recommendation for the general activity', async () => {
  const { generateActivityInsight } = await import('../src/services/weatherService.js');
  const days = [{
    date: '2026-12-16',
    temp: 24,
    tempMax: 28,
    tempMin: 18,
    rainProb: 10,
    windSpeedMax: 12,
    condition: 'Clear',
  }];

  assert.deepEqual(
    generateActivityInsight(days, 'general'),
    generateInsight(days),
  );
});


test('converts Celsius to Fahrenheit and formats the selected unit', () => {
  assert.equal(convertTemperature(0, 'fahrenheit'), 32);
  assert.equal(convertTemperature(100, 'fahrenheit'), 212);
  assert.equal(convertTemperature(32, 'celsius'), 32);
  assert.equal(convertTemperature(null, 'fahrenheit'), null);
  assert.equal(formatTemperature(20, 'celsius'), '20°C');
  assert.equal(formatTemperature(20, 'fahrenheit'), '68°F');
  assert.equal(formatTemperature(20.25, 'fahrenheit', 1), '68.5°F');
});

test('formats recommendation temperatures in the selected unit without changing Celsius rules', () => {
  const insight = generateInsight([{
    date: '2026-12-16',
    temp: 29,
    tempMax: 37,
    tempMin: 21,
    rainProb: 5,
    condition: 'Clear',
  }], 'fahrenheit');

  assert.match(insight.text, /99°F/);
  assert.doesNotMatch(insight.text, /37°C/);
});


test('formats accessible current temperatures in the selected unit', () => {
  assert.equal(
    formatTemperatureForAccessibility(27.4, 'celsius'),
    '27.4 degrees Celsius',
  );
  assert.equal(
    formatTemperatureForAccessibility(27.4, 'fahrenheit'),
    '81.3 degrees Fahrenheit',
  );
  assert.equal(
    formatTemperatureForAccessibility(null, 'fahrenheit'),
    'Temperature unavailable',
  );
});

