const CONDITION_IMAGES = {
    atmosphere: "atmosphere",
    ash: "atmosphere",
    clear: "clear",
    clouds: "clouds",
    drizzle: "drizzle",
    dust: "atmosphere",
    fog: "atmosphere",
    haze: "atmosphere",
    mist: "atmosphere",
    rain: "rain",
    sand: "atmosphere",
    smoke: "atmosphere",
    snow: "snow",
    squall: "rain",
    thunderstorm: "rain",
    tornado: "rain"
};

const CONDITION_ICONS = {
    thunderstorm: "⚡",
    drizzle: "🌦️",
    rain: "🌧️",
    snow: "❄️",
    atmosphere: "🌫️",
    ash: "🌫️",
    dust: "🌫️",
    fog: "🌫️",
    haze: "🌫️",
    mist: "🌫️",
    sand: "🌫️",
    smoke: "🌫️",
    squall: "🌬️",
    tornado: "🌪️",
    clear: "☀️",
    clouds: "☁️"
};

function normalizeCondition(condition) {
    return typeof condition === "string" ? condition.trim().toLowerCase() : "";
}

export function getConditionImageName(condition) {
    return CONDITION_IMAGES[normalizeCondition(condition)] ?? "clouds";
}

export function getConditionIcon(condition) {
    return CONDITION_ICONS[normalizeCondition(condition)] ?? "☁️";
}
