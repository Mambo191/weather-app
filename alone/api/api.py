from fastapi import FastAPI
import httpx


api_key = "c366855a807a82c3e9fad9e597a4982e"
api_url = f"https://api.openweathermap.org/data/2.5/weather?appid={api_key}&units=metric"

app = FastAPI()


@app.get("/")
def read_root():
    return {"message": "Backend active"}

@app.get("/data")
async def get_data(city_name: str):
    async with httpx.AsyncClient() as client:
        response = await client.get(f"{api_url}&q={city_name}")
        if response.status_code == 200:
            return response.json()
        else:
            return {
                "context": "error occurred",
                "info": response.json()
            }