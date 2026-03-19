from fastapi import FastAPI
from pydantic import BaseModel
import os
import uvicorn

app = FastAPI(title="AI Risk Engine (Parametric Insurance)")


class PredictRequest(BaseModel):
    rainfall_mm: float
    temperature_c: float
    aqi: float


class PredictResponse(BaseModel):
    risk_score: float


def _cap01(x: float) -> float:
    return max(0.0, min(1.0, x))


@app.get("/health")
def health():
    return {"ok": True}


@app.post("/predict", response_model=PredictResponse)
def predict(req: PredictRequest):
    # These thresholds mirror backend defaults; tune for your deployment.
    HEAVY_RAIN_MM = 50.0
    HIGH_TEMP_C = 40.0
    HIGH_AQI = 150.0

    rain_norm = _cap01(req.rainfall_mm / HEAVY_RAIN_MM)
    temp_norm = _cap01(req.temperature_c / HIGH_TEMP_C)
    aqi_norm = _cap01(req.aqi / HIGH_AQI)

    # Weighted risk score: 0..100
    weighted = 0.45 * rain_norm + 0.30 * temp_norm + 0.25 * aqi_norm

    # Non-linear scaling to emphasize high disruption.
    # Example: weighted=0.8 => score ~ 86
    score = 100.0 * (weighted ** 0.85)

    return {"risk_score": round(score, 2)}


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "5050"))
    uvicorn.run(app, host="0.0.0.0", port=port)

