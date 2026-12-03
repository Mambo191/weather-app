from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import httpx, os
from dotenv import load_dotenv

load_dotenv()

API_KEY = os.getenv("API_KEY")
API_CURR_WEATHER_URL = f"https://api.openweathermap.org/data/2.5/weather?appid={API_KEY}&units=metric"
API_CURR_AP_URL = f"http://api.openweathermap.org/data/2.5/air_pollution?appid={API_KEY}"
API_WEATHER_FOR_URL = f"https://api.openweathermap.org/data/2.5/forecast?units=metric&appid={API_KEY}"

TIME_OUT = 20

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["GET"],
    allow_headers=["*"]
)


@app.get("/")
def read_root():
    return {"message": "Backend active"}

@app.get("/data")
async def get_data(city_name: str = "Toronto"):
    async with httpx.AsyncClient() as client:
        response = await client.get(f"{API_CURR_WEATHER_URL}&q={city_name}", timeout=TIME_OUT)
        if response.status_code == 200:
            curr_weather_data = response.json()
            lat = curr_weather_data.get("coord").get("lat")
            lon = curr_weather_data.get("coord").get("lon")
            response = await client.get(f"{API_CURR_AP_URL}&lat={lat}&lon={lon}", timeout=TIME_OUT)
            curr_ap_data = response.json()
            return {
                "weather": curr_weather_data,
                "air_pollution": curr_ap_data
            }
        else:
            return {
                "context": "error occurred",
                "info": response.json()
            }

@app.get("/forecast-data")
async def get_data(city_name: str = "Toronto"):
    async with httpx.AsyncClient() as client:
        response = await client.get(f"{API_WEATHER_FOR_URL}&q={city_name}", timeout=TIME_OUT)
        if response.status_code == 200:
            return response.json()
        else:
            return {
                "error": "Something has occured",
                "info": response.json()
            }