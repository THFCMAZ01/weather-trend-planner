import test from 'node:test';
import assert from 'node:assert/strict';
import {
  decodeWeatherCode,
  searchLocations,
  fetchWeatherForLocation,
  processForecast,
  generateInsight,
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
