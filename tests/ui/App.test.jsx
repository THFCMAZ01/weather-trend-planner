import { expect, it, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../../src/App.jsx';

vi.mock('react-chartjs-2', () => ({
  Line: () => <div role="img" aria-label="Temperature trend chart" />,
}));

function jsonResponse(payload) {
  return {
    ok: true,
    json: async () => payload,
  };
}

function makeWeatherResponse() {
  return {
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
      time: '2026-12-19T14:00',
    },
    daily: {
      time: [
        '2026-12-19',
        '2026-12-20',
        '2026-12-21',
        '2026-12-22',
        '2026-12-23',
        '2026-12-24',
        '2026-12-25',
      ],
      temperature_2m_max: [28, 29, 30, 27, 26, 28, 29],
      temperature_2m_min: [18, 19, 17, 16, 18, 19, 18],
      temperature_2m_mean: [23, 24, 23.5, 21.5, 22, 24, 23.5],
      weather_code: [1, 0, 2, 3, 1, 0, 2],
      precipitation_probability_max: [10, 15, 5, 20, 10, 15, 5],
      wind_speed_10m_max: [12, 15, 18, 10, 9, 14, 12],
    },
  };
}

const ndolaMatches = [
  {
    name: 'Ndola',
    latitude: -12.9587,
    longitude: 28.6366,
    admin1: 'Copperbelt',
    country: 'Zambia',
    country_code: 'ZM',
    timezone: 'Africa/Lusaka',
  },
  {
    name: 'Ndola',
    latitude: -13.4,
    longitude: 28.9,
    admin1: 'Other Region',
    country: 'Zambia',
    country_code: 'ZM',
    timezone: 'Africa/Lusaka',
  },
];

const lusakaLocation = {
  name: 'Lusaka',
  latitude: -15.4167,
  longitude: 28.2833,
  admin1: 'Lusaka Province',
  country: 'Zambia',
  country_code: 'ZM',
  timezone: 'Africa/Lusaka',
};

it('lets a user choose a matching city, inspect the forecast, change activity, and switch units', async () => {
  const user = userEvent.setup();
  const fetchMock = vi.fn()
    .mockResolvedValueOnce(jsonResponse({ results: ndolaMatches }))
    .mockResolvedValueOnce(jsonResponse(makeWeatherResponse()));

  vi.stubGlobal('fetch', fetchMock);
  render(<App />);

  await user.type(screen.getByRole('textbox', { name: 'City name' }), 'Ndola');
  await user.click(screen.getByRole('button', { name: 'Search weather' }));

  expect(await screen.findByRole('heading', { name: 'Choose the right place' })).toBeTruthy();

  await user.click(screen.getByRole('button', { name: /Copperbelt, Zambia/ }));

  expect(await screen.findByRole('heading', {
    name: 'Ndola, Copperbelt, Zambia',
  })).toBeTruthy();
  expect(screen.getByText('27.4°C')).toBeTruthy();
  expect(screen.getByText('Observed at 2:00 PM local time')).toBeTruthy();
  expect(screen.getByRole('heading', { name: 'The next seven days' })).toBeTruthy();
  expect(screen.getByRole('img', { name: 'Temperature trend chart' })).toBeTruthy();

  const activitySelect = screen.getByRole('combobox', {
    name: 'I am planning',
  });
  await user.selectOptions(activitySelect, 'walking');

  expect(screen.getByText(/Best day for walking:/i)).toBeTruthy();

  const unitsSelect = screen.getByRole('combobox', { name: 'Temperature' });
  await user.selectOptions(unitsSelect, 'fahrenheit');

  expect(screen.getByText('81.3°F')).toBeTruthy();
  expect(screen.getByLabelText('81.3 degrees Fahrenheit')).toBeTruthy();
  expect(screen.getAllByText('82°').length).toBeGreaterThan(0);
  expect(screen.getAllByText('°F').length).toBeGreaterThan(0);

  const requestedForecast = new URL(fetchMock.mock.calls[1][0]);
  expect(requestedForecast.searchParams.get('latitude')).toBe('-12.9587');
  expect(requestedForecast.searchParams.get('longitude')).toBe('28.6366');
});

it('uses the latest temperature unit when a forecast finishes loading', async () => {
  const user = userEvent.setup();
  let resolveForecast;
  const pendingForecast = new Promise((resolve) => {
    resolveForecast = resolve;
  });
  const fetchMock = vi.fn()
    .mockResolvedValueOnce(jsonResponse({ results: [lusakaLocation] }))
    .mockImplementationOnce(() => pendingForecast);

  vi.stubGlobal('fetch', fetchMock);
  render(<App />);

  await user.type(screen.getByRole('textbox', { name: 'City name' }), 'Lusaka');
  await user.click(screen.getByRole('button', { name: 'Search weather' }));

  await user.selectOptions(
    screen.getByRole('combobox', { name: 'Temperature' }),
    'fahrenheit',
  );

  await act(async () => {
    resolveForecast(jsonResponse(makeWeatherResponse()));
    await pendingForecast;
  });

  const recommendation = await screen.findByText(/Best day for outdoor plans:/i);
  expect(recommendation.textContent).toContain('°F');
  expect(recommendation.textContent).not.toContain('°C');
});


it('keeps the last successful forecast visible while a new search runs and when it fails', async () => {
  const user = userEvent.setup();
  let resolveSecondSearch;
  const pendingSearch = new Promise((resolve) => {
    resolveSecondSearch = resolve;
  });
  const fetchMock = vi.fn()
    .mockResolvedValueOnce(jsonResponse({ results: [lusakaLocation] }))
    .mockResolvedValueOnce(jsonResponse(makeWeatherResponse()))
    .mockImplementationOnce(() => pendingSearch);

  vi.stubGlobal('fetch', fetchMock);
  render(<App />);

  const cityInput = screen.getByRole('textbox', { name: 'City name' });
  await user.type(cityInput, 'Lusaka');
  await user.click(screen.getByRole('button', { name: 'Search weather' }));

  expect(await screen.findByRole('heading', {
    name: 'Lusaka, Lusaka Province, Zambia',
  })).toBeTruthy();
  expect(screen.getByText('27.4°C')).toBeTruthy();

  await user.clear(cityInput);
  await user.type(cityInput, 'Ndola');
  await user.click(screen.getByRole('button', { name: 'Search weather' }));

  expect(screen.getByText(/Updating the forecast/)).toBeTruthy();
  expect(screen.getByRole('heading', {
    name: 'Lusaka, Lusaka Province, Zambia',
  })).toBeTruthy();
  expect(screen.getByText('27.4°C')).toBeTruthy();

  await act(async () => {
    resolveSecondSearch(jsonResponse({ results: [] }));
    await pendingSearch;
  });

  const alert = await screen.findByRole('alert');
  expect(alert.textContent).toContain('No locations found for "Ndola"');
  expect(screen.getByRole('heading', {
    name: 'Lusaka, Lusaka Province, Zambia',
  })).toBeTruthy();
  expect(screen.getByText('27.4°C')).toBeTruthy();
  expect(screen.getByRole('heading', { name: 'The next seven days' })).toBeTruthy();
});
