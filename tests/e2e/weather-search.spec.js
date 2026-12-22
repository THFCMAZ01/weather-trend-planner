import { expect, test } from '@playwright/test';

const forecastResponse = {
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
    time: '2026-12-20T14:00',
  },
  daily: {
    time: [
      '2026-12-20',
      '2026-12-21',
      '2026-12-22',
      '2026-12-23',
      '2026-12-24',
      '2026-12-25',
      '2026-12-26',
    ],
    temperature_2m_max: [28, 29, 30, 27, 26, 28, 29],
    temperature_2m_min: [18, 19, 17, 16, 18, 19, 18],
    temperature_2m_mean: [23, 24, 23.5, 21.5, 22, 24, 23.5],
    weather_code: [1, 0, 2, 3, 1, 0, 2],
    precipitation_probability_max: [10, 15, 5, 20, 10, 15, 5],
    wind_speed_10m_max: [12, 15, 18, 10, 9, 14, 12],
  },
};

test('searches for a city and displays current conditions and the seven-day outlook', async ({ page }) => {
  let geocodingRequests = 0;
  let forecastRequests = 0;

  await page.route('https://geocoding-api.open-meteo.com/**', async (route) => {
    geocodingRequests += 1;
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        results: [
          {
            name: 'Ndola',
            latitude: -12.9587,
            longitude: 28.6366,
            admin1: 'Copperbelt',
            country: 'Zambia',
            country_code: 'ZM',
            timezone: 'Africa/Lusaka',
          },
        ],
      }),
    });
  });

  await page.route('https://api.open-meteo.com/**', async (route) => {
    forecastRequests += 1;
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(forecastResponse),
    });
  });

  await page.goto('/');

  await expect(page.getByRole('heading', { name: 'Weather Trend' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'The weather is part of the plan.' })).toBeVisible();
  await expect(page.locator('.prism-composition--clear')).toBeVisible();

  await page.getByRole('textbox', { name: 'City name' }).fill('Ndola');
  await page.getByRole('button', { name: 'Search weather' }).click();

  await expect(page.getByRole('heading', {
    name: 'Ndola, Copperbelt, Zambia',
  })).toBeVisible();
  await expect(page.getByLabel('Current weather')).toContainText('27.4°C');
  await expect(page.getByRole('heading', { name: '7-day outlook' })).toBeVisible();
  await expect(page.getByText('Activity planner')).toBeVisible();
  await expect(page.locator('.prism-composition--partly')).toBeVisible();

  // Check that the redesigned dashboard remains inside a narrow mobile viewport.
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByLabel('Current weather')).toBeVisible();
  await expect(page.getByRole('heading', { name: '7-day outlook' })).toBeVisible();
  const mobileDiagnostics = await page.evaluate(() => {
    const viewportWidth = window.innerWidth;
    return [...document.querySelectorAll('body *')]
      .map((element) => {
        const rect = element.getBoundingClientRect();
        const style = window.getComputedStyle(element);
        return {
          tag: element.tagName.toLowerCase(),
          className: typeof element.className === 'string' ? element.className : '',
          id: element.id,
          left: Math.round(rect.left),
          right: Math.round(rect.right),
          width: Math.round(rect.width),
          scrollWidth: element.scrollWidth,
          clientWidth: element.clientWidth,
          overflowX: style.overflowX,
        };
      })
      .filter((item) => item.right > viewportWidth + 1 && item.width > 0)
      .sort((a, b) => b.right - a.right)
      .slice(0, 18);
  });
  console.log('MOBILE_OVERFLOW_DIAGNOSTIC', JSON.stringify(mobileDiagnostics));
  const mobileScrollWidth = await page.locator('body').evaluate((element) => element.scrollWidth);
  expect(mobileScrollWidth).toBeLessThanOrEqual(390);

  await expect.poll(() => geocodingRequests).toBe(1);
  await expect.poll(() => forecastRequests).toBe(1);
});
