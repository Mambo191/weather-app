import { fetchData } from "./data.js";

async function renderAirCard() {
    let data = await fetchData();
    data = data.air_pollution;

    
}