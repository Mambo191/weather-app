from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import httpx, os
from dotenv import load_dotenv

load_dotenv()

API_KEY = os.getenv("API_KEY")
api_url = f"https://api.openweathermap.org/data/2.5/weather?appid={API_KEY}&units=metric"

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
        response = await client.get(f"{api_url}&q={city_name}")
        if response.status_code == 200:
            return response.json()
        else:
            return {
                "context": "error occurred",
                "info": response.json()
            }