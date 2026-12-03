import { fetchData } from "../data.js";

const REFRESH_RATE = 10 * 60 * 1000;
let sunriseTimestamp;
let sunsetTimestamp;
let positionRefreshInterval;

function updateSunPosition() {
    if (!Number.isFinite(sunriseTimestamp) || !Number.isFinite(sunsetTimestamp)) {
        return;
    }

    const now = Date.now();
    const sunrise = sunriseTimestamp;
    const sunset = sunsetTimestamp;
    const dot = document.getElementById("sunDot");
    const path = document.getElementById("sunArc");
    const progressPath = document.getElementById("sunArcProgress");
    const fillClip = document.getElementById("sun-arc-fill-clip-rect");
    const graphic = dot?.parentElement;
    const matrix = path?.getScreenCTM();

    if (!path || !progressPath || !fillClip || !dot || !graphic || !matrix || !path.ownerSVGElement) {
        throw new Error("The sunrise graphic elements are missing or unavailable.");
    }

    const totalLength = path.getTotalLength();
    let progress = 0;

    if (now <= sunrise) {
        progress = 0;
    } else if (now >= sunset) {
        progress = 1;
    } 
    else {
        const daylightDuration = sunset - sunrise;
        const elapsed = now - sunrise;
        progress = elapsed / daylightDuration;
    }

    const point = path.getPointAtLength(totalLength * progress);
    progressPath.style.strokeDasharray = `${totalLength * progress} ${totalLength}`;
    fillClip.style.width = `${Math.max(0, point.x - 16)}px`;

    const svgPoint = path.ownerSVGElement.createSVGPoint();
    svgPoint.x = point.x;
    svgPoint.y = point.y;
    const screenPoint = svgPoint.matrixTransform(matrix);
    const graphicBounds = graphic.getBoundingClientRect();

    dot.style.left = `${screenPoint.x - graphicBounds.left}px`;
    dot.style.top = `${screenPoint.y - graphicBounds.top}px`;
}

window.addEventListener("resize", updateSunPosition);

export async function renderSunGraphic(cityName) {
    const data = await fetchData(cityName);
    const TIMEZONE = data.weather.timezone;
    const FLIP_NOTATION = 12 * 60 * 60;
    const TIME_ADJUST = FLIP_NOTATION - TIMEZONE;
    sunriseTimestamp = data.weather.sys.sunrise * 1000;
    sunsetTimestamp = data.weather.sys.sunset * 1000;
    const sunTime = {
        sunrise: new Date((data.weather.sys.sunrise + TIME_ADJUST) * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        sunset: new Date((data.weather.sys.sunset +  TIME_ADJUST) * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    document.querySelector(".sunrise-time").textContent = sunTime.sunrise;
    document.querySelector(".sunset-time").textContent = sunTime.sunset;
    updateSunPosition();

    window.clearInterval(positionRefreshInterval);
    positionRefreshInterval = window.setInterval(updateSunPosition, REFRESH_RATE);
}