# Weather Trend Planner

**Live preview:** [Open Weather Trend Planner](https://weather-trend-planner-git-design-for-5f049c-thfcmaz01s-projects.vercel.app/)

A React application that turns a city search into a current-weather summary, a seven-day forecast, and a practical outdoor-planning insight.

The application uses the [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api) to find locations and the [Open-Meteo Forecast API](https://open-meteo.com/en/docs) to retrieve weather data. No API key is required for the current public endpoints used by this project.

## Features

- Search for a city by name.
- Choose the intended city when the search returns multiple matching locations.
- View current temperature, apparent ("feels like") temperature, relative humidity, wind speed, and weather condition.
- View a seven-day outlook with daily high and low temperatures, weather condition, precipitation probability, and maximum wind speed.
- Explore the daily mean temperature trend in a line chart.
- Choose general outdoor plans, walking, outdoor exercise, or a picnic to receive an activity-specific recommendation based on the seven-day forecast.
- Responsive layout for desktop and mobile screens.

## Weather data and recommendation logic

Weather values are provided by Open-Meteo. The application requests current conditions separately from daily forecast values; it does not use a fixed forecast hour as a substitute for current weather.

The activity planner uses simple, transparent heuristics in `src/services/weatherService.js`. Users can choose one of four planning profiles:

| Activity | Daily low | Daily high | Maximum rain probability | Maximum wind |
| --- | ---: | ---: | ---: | ---: |
| General outdoor plans | Uses the general insight rules | Uses the general insight rules | Below 40% for a suitable day | Included in ranking |
| Walking | 5°C | 33°C | 40% | 35 km/h |
| Outdoor exercise | 8°C | 30°C | 30% | 25 km/h |
| Picnic | 12°C | 32°C | 20% | 20 km/h |

For activity-specific profiles, a day must have complete daily high, low, rain-probability, and wind-speed values. Days with thunderstorms, freezing rain, snow, or snow showers are excluded. Picnic recommendations also exclude forecast drizzle and rain conditions. Suitable days are ranked by how close their average temperature is to the profile's preferred temperature, with small penalties for rain probability and wind. If no day meets the preferred conditions, the app explains why the closest option does not qualify.

The general insight retains its separate heat, cold, and rain guidance. Its original thresholds are a daily high above 35°C for a heat warning, a daily low below 5°C for a cold warning, and daily precipitation probability above 60% for a rain warning.

These are planning preferences, not severe-weather alerts, medical advice, or guarantees of safety or comfort. Forecasts can change, and users should check current local conditions before making decisions. Missing precipitation-probability data is treated as unknown rather than as a 0% chance of rain.

## Tech stack

- React
- Vite
- JavaScript (ES modules)
- Chart.js with `react-chartjs-2`
- Open-Meteo Geocoding and Forecast APIs
- Node.js built-in test runner (`node:test`) for weather-service tests
- Vitest, React Testing Library, user-event, and jsdom for React UI interaction tests
- Playwright for browser-based end-to-end testing
- ESLint

## Getting started

### Requirements

- Node.js 22 (the repository's CI workflow uses Node.js 22)
- npm

### Install dependencies

```bash
git clone https://github.com/THFCMAZ01/weather-trend-planner.git
cd weather-trend-planner
npm install
```

### Run locally

```bash
npm run dev
```

Vite prints the local development URL in the terminal.

## Quality checks

Run the same main checks used by GitHub Actions:

```bash
npm run lint
npm test
npm run build
```

- `npm run lint` checks the source and test files with ESLint.
- `npm test` runs the weather-service unit tests with Node's built-in test runner, followed by the React UI interaction tests with Vitest.
- `npm run test:ui` runs only the UI interaction tests once.
- `npm run test:ui:watch` starts Vitest in watch mode while developing tests.
- `npm run test:e2e` launches the app in a local Vite server and runs the Playwright browser tests. The first local run may require `npx playwright install chromium`.
- `npm run build` creates the production build in `dist/`.

The UI tests use jsdom to exercise user interactions and application state. They do not replace testing the rendered layout in a real browser or on physical devices.

## Project structure

```text
weather-trend-planner/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── ForecastList.jsx
│   │   ├── InsightCard.jsx
│   │   ├── LocationPicker.jsx
│   │   ├── SearchBar.jsx
│   │   ├── TrendChart.jsx
│   │   └── WeatherCard.jsx
│   ├── services/
│   │   └── weatherService.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── tests/
│   ├── ui/
│   │   └── App.test.jsx
│   ├── setup.js
│   └── weatherService.test.js
├── PROMPTS.md
├── index.html
├── package.json
├── vite.config.js
└── vitest.config.js
```

## Deployment

The repository includes a `vercel.json` rewrite so client-side routes can fall back to the Vite `index.html` entry point. To deploy with Vercel, import this GitHub repository and use the standard Vite settings:

- Build command: `npm run build`
- Output directory: `dist`

The project is a frontend application and does not require a separate application server for its current functionality.

## Academic transparency

`PROMPTS.md` records the AI prompts documented during the original project work. Keep that file updated when adding material AI-assisted work, in line with the project's academic requirements.

## Data source

Weather and geocoding data: [Open-Meteo](https://open-meteo.com/). Review the provider's documentation for field definitions, forecast limitations, and applicable usage terms.
