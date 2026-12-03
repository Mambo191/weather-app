# Weather Apps: Tutorial Version and My Extension

This repository contains two versions of a weather app:

- [`by-tutorial/`](./by-tutorial/) is the smaller app I followed while learning from the tutorial.
- [`alone/`](./alone/) is my expanded weather dashboard, built on that learning and developed through my own feature and design decisions.

## Tutorial reference

The tutorial I followed is here:

- [Watch the weather app tutorial on YouTube](https://www.youtube.com/watch?v=MIYQR-Ybrn4&list=PLjwm_8O3suyOgDS_Z8AWbbq3zpCmR-WE9)
- URL: <https://www.youtube.com/watch?v=MIYQR-Ybrn4&list=PLjwm_8O3suyOgDS_Z8AWbbq3zpCmR-WE9>

## Comparing the apps

| Area | `by-tutorial` | `alone` |
|---|---|---|
| Goal | A focused learning project that demonstrates the basics of a weather lookup. | A more complete dashboard that presents several kinds of weather information together. |
| Layout | One centered card with a city search, current temperature, condition icon, humidity, and wind speed. | A multi-section dashboard with current-weather and air-quality cards, a forecast chart, a tomorrow card, daily predictions, and a details panel. |
| Forecast data | Shows current conditions for the searched city. | Shows current conditions and air quality, the next 24 hours, tomorrow's forecast, and upcoming daily forecasts. |
| Interactions | Search by city and update the current-weather card. | Search with city validation, switch between light and dark themes, and change the hourly chart between temperature, wind, and precipitation. |
| Data flow | The browser JavaScript requests current weather directly from OpenWeatherMap. | The browser requests data from the FastAPI service in `alone/api/api.py`, which retrieves current weather, air quality, and forecast data. |
| Code organization | A small `index.html`, `style.css`, and `script.js` make the flow easy to follow. | JavaScript is divided into feature modules under `alone/scripts/`; CSS is split into focused files under `alone/styles/`. |
| Loading and updates | Keeps the experience simple and focused on a single lookup. | Shows a loading state for the initial dashboard load and updates the dashboard periodically without reloading the whole page. |

The tutorial version was a useful starting point for understanding how a search input, an API request, and a weather card fit together. The `alone` version takes that foundation further: it has more data, more interactions, a different dashboard layout, and a backend that keeps the weather-provider requests out of the browser code.

## How I used AI

I used AI as a coding assistant while shaping and extending the `alone` app. I gave it specific tasks, reviewed the result in the project, and followed up with corrections or refinements when something did not look or behave as intended. Examples of the work I used it to help with include:

- Turning the basic page into a dashboard with a consistent colour palette and weather-condition illustrations.
- Splitting the CSS and JavaScript into smaller files organized by feature.
- Connecting current conditions, air quality, hourly forecasts, tomorrow's weather, daily predictions, the summary, and sunrise/sunset visuals to real data.
- Improving city search validation, the initial loading experience, and subtle periodic updates.
- Refining dashboard details such as the interactive air-quality scale, wind information, forecast controls, and the sun marker and arc.
- Tracing data loading through the app and centralizing initialization so the dashboard shares the same fetched data instead of each section making its own requests.
- Explaining `run.js` so I could better understand how the page initializes, handles searches, and refreshes.

AI was most useful when I treated it as an iterative helper: I described a concrete change, checked how it worked in the app, and then gave more focused feedback. I also used it to help investigate issues rather than accepting a proposed fix without checking it. The weather data itself comes from OpenWeatherMap through the app's API; AI was used during development, not to generate the forecasts.

## Project structure

```text
weather/
|-- by-tutorial/       # Tutorial-based single-card app
|-- alone/
|   |-- api/           # FastAPI weather-data endpoints
|   |-- scripts/       # Dashboard logic split into JavaScript modules
|   |-- styles/        # Dashboard styles split into CSS files
|   |-- images/        # Weather and dashboard artwork
|   `-- index.html
`-- README.md
```

## Visual comparison

### Tutorial version

![Screenshot of the tutorial weather app showing its city search, current temperature, humidity, and wind speed](./previews/by-tutorial.png)

### My dashboard

![Screenshot of the expanded weather dashboard showing current weather, air quality, hourly forecast, sunrise and sunset, and daily predictions](./previews/alone.png)