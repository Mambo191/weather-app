import { fetchData, fetchForecastData } from "./data.js";

const METRICS = {
    temperature: {
        title: "Next 24 hours: temperature",
        chartTitle: "Temperature forecast for the next 24 hours",
        readCurrent: (weather) => weather.main.temp,
        readForecast: (entry) => entry.main.temp,
        format: (value) => `${Math.round(value)}°`
    },
    wind: {
        title: "Next 24 hours: wind speed",
        chartTitle: "Wind speed forecast for the next 24 hours",
        readCurrent: (weather) => weather.wind.speed * 3.6,
        readForecast: (entry) => entry.wind.speed * 3.6,
        format: (value) => `${Math.round(value)} km/h`
    },
    precipitation: {
        title: "Next 24 hours: precipitation",
        chartTitle: "Precipitation forecast for the next 24 hours",
        readCurrent: (weather) => (weather.rain?.["1h"] ?? 0) + (weather.snow?.["1h"] ?? 0),
        readForecast: (entry) => (entry.rain?.["3h"] ?? 0) + (entry.snow?.["3h"] ?? 0),
        format: (value) => `${value.toFixed(1)} mm`
    }
};

const CHART_LEFT = 12;
const CHART_RIGHT = 628;
const CHART_TOP = 18;
const CHART_BOTTOM = 96;

function getLocalDate(timestamp, timezoneOffset) {
    const date = new Date((timestamp + timezoneOffset) * 1000);
    return `${date.getUTCFullYear()}-${date.getUTCMonth()}-${date.getUTCDate()}`;
}

function formatLocalTime(timestamp, timezoneOffset) {
    const date = new Date((timestamp + timezoneOffset) * 1000);
    return `${String(date.getUTCHours()).padStart(2, "0")}:${String(date.getUTCMinutes()).padStart(2, "0")}`;
}

function formatPeriod(timestamp, timezoneOffset, todayKey, tomorrowKey) {
    const time = formatLocalTime(timestamp, timezoneOffset);
    const dateKey = getLocalDate(timestamp, timezoneOffset);
    if (dateKey === todayKey) {
        return time;
    }
    if (dateKey === tomorrowKey) {
        return `Tomorrow ${time}`;
    }

    const date = new Date((timestamp + timezoneOffset) * 1000);
    return `${["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][date.getUTCDay()]} ${time}`;
}

function getWeatherIcon(entry) {
    const condition = entry.weather?.[0]?.main?.toLowerCase();
    if (condition === "clear") return "☀";
    if (condition === "rain" || condition === "drizzle") return "☂";
    if (condition === "snow") return "❄";
    if (condition === "thunderstorm") return "⚡";
    return "☁";
}

function getChartPoints(currentValue, forecastEntries, metric, startTimestamp) {
    const endTimestamp = startTimestamp + 24 * 60 * 60;
    const forecastPoints = forecastEntries
        .filter((entry) => entry.dt > startTimestamp && entry.dt <= endTimestamp)
        .sort((first, second) => first.dt - second.dt)
        .map((entry) => ({
            hour: (entry.dt - startTimestamp) / 3600,
            value: metric.readForecast(entry)
        }));

    const points = [{ hour: 0, value: currentValue }, ...forecastPoints];
    const lastPoint = points[points.length - 1];
    if (lastPoint.hour < 24) {
        points.push({ hour: 24, value: lastPoint.value });
    }
    return points;
}

function drawChart(container, points, nowHour) {
    const fill = container.querySelector(".forecast-fill");
    const stroke = container.querySelector(".forecast-stroke");
    const currentDot = container.querySelector(".forecast-current-dot");
    const values = points.map((point) => point.value);
    const minValue = Math.min(...values);
    const maxValue = Math.max(...values);
    const range = Math.max(maxValue - minValue, Math.abs(maxValue) * 0.1, 1);
    const lowerBound = minValue - range * 0.12;
    const upperBound = maxValue + range * 0.12;
    const chartPoints = points.map((point) => ({
        hour: point.hour,
        x: CHART_LEFT + (point.hour / 24) * (CHART_RIGHT - CHART_LEFT),
        y: CHART_BOTTOM - ((point.value - lowerBound) / (upperBound - lowerBound)) * (CHART_BOTTOM - CHART_TOP)
    }));

    let path = `M ${chartPoints[0].x} ${chartPoints[0].y}`;
    for (let index = 1; index < chartPoints.length; index += 1) {
        const previous = chartPoints[index - 1];
        const next = chartPoints[index];
        const middleX = (previous.x + next.x) / 2;
        path += ` C ${middleX} ${previous.y}, ${middleX} ${next.y}, ${next.x} ${next.y}`;
    }

    const first = chartPoints[0];
    const last = chartPoints[chartPoints.length - 1];
    stroke.setAttribute("d", path);
    fill.setAttribute("d", `${path} L ${last.x} 116 L ${first.x} 116 Z`);

    let currentPoint = chartPoints[0];
    for (let index = 1; index < chartPoints.length; index += 1) {
        const next = chartPoints[index];
        if (nowHour <= next.hour) {
            const previous = chartPoints[index - 1];
            const progress = (nowHour - previous.hour) / (next.hour - previous.hour || 1);
            const easedProgress = progress * progress * (3 - 2 * progress);
            currentPoint = {
                x: previous.x + (next.x - previous.x) * progress,
                y: previous.y + (next.y - previous.y) * easedProgress
            };
            break;
        }
        currentPoint = next;
    }

    currentDot.setAttribute("cx", String(currentPoint.x));
    currentDot.setAttribute("cy", String(currentPoint.y));
}

function renderPeriods(periods, entries, metric, timezoneOffset, todayKey, tomorrowKey) {
    periods.replaceChildren();

    entries.slice(0, 4).forEach((entry) => {
        const item = document.createElement("div");
        const icon = document.createElement("span");
        icon.className = "forecast-weather";
        if (entry.weather?.[0]?.main === "Clear") {
            icon.classList.add("sunny");
        }
        icon.setAttribute("aria-hidden", "true");
        icon.textContent = getWeatherIcon(entry);

        const value = document.createElement("strong");
        value.textContent = metric.format(metric.readForecast(entry));

        const time = document.createElement("span");
        time.textContent = formatPeriod(entry.dt, timezoneOffset, todayKey, tomorrowKey);

        item.append(icon, value, time);
        periods.append(item);
    });
}

function renderTomorrowCard(card, entries, timezoneOffset, tomorrowKey) {
    const tomorrowEntries = entries.filter((entry) => getLocalDate(entry.dt, timezoneOffset) === tomorrowKey);
    if (tomorrowEntries.length === 0) {
        card.hidden = true;
        return;
    }

    const maxTemp = Math.max(...tomorrowEntries.map((entry) => entry.main.temp_max));
    const minTemp = Math.min(...tomorrowEntries.map((entry) => entry.main.temp_min));
    const conditions = new Map();
    tomorrowEntries.forEach((entry) => {
        const description = entry.weather?.[0]?.description ?? "Variable conditions";
        conditions.set(description, (conditions.get(description) ?? 0) + 1);
    });
    const mostCommonCondition = [...conditions.entries()].sort((first, second) => second[1] - first[1])[0][0];
    const dayLabel = card.querySelector(".tomorrow-copy .eyebrow");
    const temperature = card.querySelector(".tomorrow-temp");
    const condition = card.querySelector(".tomorrow-condition");

    dayLabel.textContent = "TOMORROW";
    temperature.replaceChildren(
        document.createTextNode(`${Math.round(maxTemp)}° / ${Math.round(minTemp)}°`),
        Object.assign(document.createElement("span"), { textContent: "C" })
    );
    condition.textContent = mostCommonCondition;
    card.hidden = false;
}

export async function renderForecast(cityName = "New York") {
    const section = document.querySelector(".forecast-section");
    const chart = section?.querySelector(".temperature-forecast");
    const periods = section?.querySelector(".forecast-periods");
    const status = section?.querySelector(".forecast-status");
    const title = section?.querySelector("#forecast-title");
    const localTime = section?.querySelector(".forecast-local-time");
    const tomorrowCard = section?.querySelector(".tomorrow-card");
    const controls = section?.querySelectorAll(".control-button[data-metric]");

    if (!section || !chart || !periods || !status || !title || !localTime || !tomorrowCard || !controls?.length) {
        throw new Error("Forecast elements are missing from the page.");
    }

    status.hidden = false;
    status.textContent = "Loading forecast...";
    tomorrowCard.hidden = true;

    try {
        const [currentData, forecastData] = await Promise.all([
            fetchData(cityName),
            fetchForecastData(cityName)
        ]);
        const weather = currentData?.weather;
        const forecastEntries = forecastData?.list;
        const timezoneOffset = forecastData?.city?.timezone;
        if (currentData?.context || forecastData?.error || !weather?.main || !weather?.wind
            || !Array.isArray(forecastEntries) || !Number.isFinite(timezoneOffset)) {
            throw new Error("The weather service returned incomplete forecast data.");
        }

        const chartStartTime = Math.floor(Date.now() / 1000);
        const todayKey = getLocalDate(chartStartTime, timezoneOffset);
        const tomorrowKey = getLocalDate(chartStartTime + 86400, timezoneOffset);
        const upcomingEntries = forecastEntries.filter((entry) => entry.dt >= chartStartTime);
        renderTomorrowCard(tomorrowCard, forecastEntries, timezoneOffset, tomorrowKey);

        const updateForecast = (metricName) => {
            const metric = METRICS[metricName];
            const currentTime = Math.floor(Date.now() / 1000);
            const currentValue = metric.readCurrent(weather);
            const chartPoints = getChartPoints(currentValue, forecastEntries, metric, chartStartTime);

            title.textContent = metric.title;
            chart.querySelector("#forecast-chart-title").textContent = metric.chartTitle;
            localTime.textContent = `Local time ${formatLocalTime(currentTime, timezoneOffset)}`;
            section.dataset.metric = metricName;
            const elapsedHours = Math.min(Math.max((currentTime - chartStartTime) / 3600, 0), 24);
            drawChart(chart, chartPoints, elapsedHours);
            renderPeriods(periods, upcomingEntries, metric, timezoneOffset, todayKey, tomorrowKey);
        };

        controls.forEach((button) => {
            button.addEventListener("click", () => {
                controls.forEach((control) => {
                    const selected = control === button;
                    control.classList.toggle("selected", selected);
                    control.setAttribute("aria-pressed", String(selected));
                });
                updateForecast(button.dataset.metric);
            });
        });

        updateForecast("temperature");
        status.hidden = true;
        window.setInterval(() => {
            const selectedMetric = section.dataset.metric || "temperature";
            updateForecast(selectedMetric);
        }, 60_000);
    } catch (error) {
        status.textContent = "Forecast data is unavailable. Please try again later.";
        console.error("Unable to load forecast data:", error);
    }
}
