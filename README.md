# Weather Trend Planner

A React application that turns a city search into a current-weather summary, a seven-day forecast, and a practical outdoor-planning insight.

The application uses the [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api) to find locations and the [Open-Meteo Forecast API](https://open-meteo.com/en/docs) to retrieve weather data. No API key is required for the current public endpoints used by this project.

## Features

- Search for a city by name.
- Choose the intended city when the search returns multiple matching locations.
- View current temperature, apparent ("feels like") temperature, relative humidity, wind speed, and weather condition.
- View a seven-day outlook with daily high and low temperatures, weather condition, precipitation probability, and maximum wind speed.
- Explore the daily mean temperature trend in a line chart.
- Read a weather insight that highlights heat, cold, rain, or a potentially suitable day for outdoor plans.
- Responsive layout for desktop and mobile screens.

## Weather data and recommendation logic

Weather values are provided by Open-Meteo. The application requests current conditions separately from daily forecast values; it does not use a fixed forecast hour as a substitute for current weather.

The outdoor-planning insight uses simple, transparent heuristics in `src/services/weatherService.js`:

- A daily high above 35°C triggers a heat warning.
- A daily low below 5°C triggers a cold warning.
- A daily precipitation probability above 60% triggers a rain warning.
- A potential outdoor day must have a known precipitation probability below 40%, avoid the app's severe-weather exclusions, and stay within the configured temperature limits.
- Remaining suitable days are ranked using temperature comfort, rain probability, and a wind penalty.

These are general planning hints, not severe-weather alerts or guarantees. Forecasts can change, and users should check current local conditions before making decisions. Missing precipitation-probability data is treated as unknown rather than as a 0% chance of rain.

## Tech stack

- React
- Vite
- JavaScript (ES modules)
- Chart.js with `react-chartjs-2`
- Open-Meteo Geocoding and Forecast APIs
- Node.js built-in test runner (`node:test`)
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

- `npm run lint` checks the source with ESLint.
- `npm test` runs the weather-service unit tests with Node's built-in test runner.
- `npm run build` creates the production build in `dist/`.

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
│   └── weatherService.test.js
├── PROMPTS.md
├── index.html
├── package.json
└── vite.config.js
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
