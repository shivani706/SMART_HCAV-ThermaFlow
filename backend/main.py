import asyncio
import sqlite3
import datetime
import io
import csv
import httpx
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

app = FastAPI(title="Smart HVAC Digital Twin Controller")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------
# 1. SQLITE TIME-SERIES DATABASE SETUP
# ---------------------------------------------------------
DB_FILE = "hvac_telemetry.db"

def init_db():
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS telemetry_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp TEXT,
            zone_id TEXT,
            zone_name TEXT,
            indoor_temp REAL,
            outdoor_temp REAL,
            setpoint REAL,
            occupancy INTEGER,
            mode TEXT,
            power_kw REAL
        )
    """)
    conn.commit()
    conn.close()

init_db()

def log_telemetry_batch(zones_snapshot, ambient_temp):
    try:
        conn = sqlite3.connect(DB_FILE)
        cursor = conn.cursor()
        now_iso = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        records = [
            (
                now_iso,
                z["id"],
                z["name"],
                z["temp"],
                ambient_temp,
                z["setpoint"],
                z["occ"],
                z["mode"],
                z["power_kw"]
            )
            for z in zones_snapshot
        ]
        cursor.executemany("""
            INSERT INTO telemetry_logs 
            (timestamp, zone_id, zone_name, indoor_temp, outdoor_temp, setpoint, occupancy, mode, power_kw)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, records)
        conn.commit()
        conn.close()
    except Exception as e:
        print(f"DB Logging Error: {e}")

# ---------------------------------------------------------
# 2. FACILITY ZONES INITIAL STATE & THERMAL CONSTANTS
# ---------------------------------------------------------
zones_db = [
    {
        "id": "Z-101",
        "name": "Conference Room A",
        "temp": 24.5,
        "setpoint": 22.0,
        "occ": 14,
        "mode": "Cooling",
        "power_kw": 3.1,
        "status": "Occupied",
        "c_air": 180.0,
        "r_wall": 1.8,
        "fault": {"has_fault": False, "type": "NONE", "message": "Nominal"}
    },
    {
        "id": "Z-102",
        "name": "Faculty Office 102",
        "temp": 26.2,
        "setpoint": 24.0,
        "occ": 0,
        "mode": "Eco-Standby",
        "power_kw": 0.35,
        "status": "Vacant",
        "c_air": 90.0,
        "r_wall": 2.5,
        "fault": {"has_fault": False, "type": "NONE", "message": "Nominal"}
    },
    {
        "id": "Z-103",
        "name": "Computer Lab 2",
        "temp": 23.8,
        "setpoint": 21.5,
        "occ": 28,
        "mode": "High Cool",
        "power_kw": 4.8,
        "status": "Occupied",
        "c_air": 250.0,
        "r_wall": 1.2,
        "fault": {"has_fault": False, "type": "NONE", "message": "Nominal"}
    },
    {
        "id": "Z-104",
        "name": "Seminar Hall",
        "temp": 25.0,
        "setpoint": 23.0,
        "occ": 3,
        "mode": "Ventilating",
        "power_kw": 1.1,
        "status": "Low Occupancy",
        "c_air": 320.0,
        "r_wall": 1.5,
        "fault": {"has_fault": False, "type": "NONE", "message": "Nominal"}
    }
]

weather_state = {
    "outdoor_temp": 26.8,
    "humidity": 60,
    "source": "Open-Meteo Live API",
    "last_sync": "Initializing"
}

class SetpointPayload(BaseModel):
    zone_name: str
    setpoint: float

# ---------------------------------------------------------
# 3. LIVE WEATHER INGESTION BACKGROUND WORKER
# ---------------------------------------------------------
async def fetch_live_weather_loop():
    api_url = "https://api.open-meteo.com/v1/forecast?latitude=26.2183&longitude=78.1828&current=temperature_2m,relative_humidity_2m"
    while True:
        try:
            async with httpx.AsyncClient(timeout=8.0) as client:
                res = await client.get(api_url)
                if res.status_code == 200:
                    data = res.json()
                    current = data.get("current", {})
                    weather_state["outdoor_temp"] = float(current.get("temperature_2m", 26.8))
                    weather_state["humidity"] = int(current.get("relative_humidity_2m", 60))
                    weather_state["last_sync"] = datetime.datetime.now().strftime("%H:%M:%S")
        except Exception as e:
            print(f"Weather Fetch Warning: {e}")
        await asyncio.sleep(600)

@app.on_event("startup")
async def startup_event():
    asyncio.create_task(fetch_live_weather_loop())

# ---------------------------------------------------------
# 4. FDD (FAULT DETECTION & DIAGNOSTICS) ENGINE
# ---------------------------------------------------------
def detect_zone_faults(z):
    delta = round(z["temp"] - z["setpoint"], 2)
    # Rule 1: High cooling demanded but thermal deviation persists over 2.5°C
    if delta >= 2.5 and z["mode"] in ["Max Cooling", "Cooling", "High Cool"]:
        return {
            "has_fault": True,
            "type": "THERMAL_INFILTRATION",
            "severity": "CRITICAL",
            "message": f"Window open / building envelope breach suspected in {z['name']} (ΔT: +{delta}°C)."
        }
    # Rule 2: Occupancy exceeds typical lab threshold
    if z["occ"] > 30:
        return {
            "has_fault": True,
            "type": "CAPACITY_OVERLOAD",
            "severity": "WARNING",
            "message": f"High density load ({z['occ']} pax) exceeding sensible heat threshold."
        }
    return {"has_fault": False, "type": "NONE", "severity": "NORMAL", "message": "Operating within ASHRAE 55 envelope"}

# ---------------------------------------------------------
# 5. FIRST-PRINCIPLE THERMAL PHYSICS & DECISION LOGIC
# ---------------------------------------------------------
def recalculate_physics_and_rules(z, dt_sec=2.0):
    t_ambient = weather_state["outdoor_temp"]
    q_people = z["occ"] * 0.10  # 100W per person in kW
    q_conduction = (t_ambient - z["temp"]) / z["r_wall"]

    diff = round(z["temp"] - z["setpoint"], 2)
    q_hvac_cooling = 0.0

    if z["occ"] == 0:
        z["mode"] = "Eco-Standby"
        z["status"] = "Vacant"
        z["power_kw"] = 0.35
        q_hvac_cooling = 0.2
    elif diff > 2.0:
        z["mode"] = "Max Cooling"
        z["status"] = "Occupied"
        z["power_kw"] = 4.8
        q_hvac_cooling = 7.5
    elif diff > 0.4:
        z["mode"] = "Normal Cooling"
        z["status"] = "Occupied"
        z["power_kw"] = 3.1
        q_hvac_cooling = 4.5
    elif diff < -0.4:
        z["mode"] = "Comfort / Idle"
        z["status"] = "Balanced"
        z["power_kw"] = 0.6
        q_hvac_cooling = 0.0
    else:
        z["mode"] = "Optimal Comfort"
        z["status"] = "Balanced"
        z["power_kw"] = 1.2
        q_hvac_cooling = 2.0

    net_heat_gain = (q_conduction + q_people) - q_hvac_cooling
    temp_derivative = (net_heat_gain / z["c_air"]) * dt_sec
    z["temp"] = round(z["temp"] + temp_derivative, 2)
    z["fault"] = detect_zone_faults(z)

# ---------------------------------------------------------
# 6. REST & WEBSOCKET ENDPOINTS
# ---------------------------------------------------------
@app.get("/api/telemetry")
def get_current_telemetry():
    active_faults = [z["fault"] for z in zones_db if z.get("fault", {}).get("has_fault", False)]
    return {
        "weather": weather_state,
        "zones": zones_db,
        "total_power_kw": round(sum(z["power_kw"] for z in zones_db), 2),
        "active_faults": active_faults
    }

@app.get("/api/analytics/history")
def get_history_summary():
    try:
        conn = sqlite3.connect(DB_FILE)
        cursor = conn.cursor()
        cursor.execute("""
            SELECT strftime('%H:00', timestamp) as hr, avg(power_kw) 
            FROM telemetry_logs 
            GROUP BY hr 
            ORDER BY timestamp DESC 
            LIMIT 12
        """)
        rows = cursor.fetchall()
        conn.close()
        return [{"hour": r[0], "avg_kw": round(r[1], 2)} for r in rows]
    except Exception:
        return []

@app.get("/api/analytics/export-csv")
def export_telemetry_csv():
    conn = sqlite3.connect(DB_FILE)
    cursor = conn.cursor()
    cursor.execute("""
        SELECT timestamp, zone_id, zone_name, indoor_temp, outdoor_temp, setpoint, occupancy, mode, power_kw 
        FROM telemetry_logs 
        ORDER BY id DESC 
        LIMIT 500
    """)
    rows = cursor.fetchall()
    conn.close()

    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow([
        "Timestamp", "Zone ID", "Zone Name", "Indoor Temp (C)", 
        "Outdoor Temp (C)", "Setpoint (C)", "Occupancy", "Operating Mode", "Power Draw (kW)"
    ])
    writer.writerows(rows)
    output.seek(0)

    response = StreamingResponse(iter([output.getvalue()]), media_type="text/csv")
    response.headers["Content-Disposition"] = "attachment; filename=hvac_telemetry_audit.csv"
    return response

@app.post("/api/zones/setpoint")
def update_setpoint(payload: SetpointPayload):
    for z in zones_db:
        if z["name"] == payload.zone_name or z["id"] == payload.zone_name:
            z["setpoint"] = round(payload.setpoint, 1)
            recalculate_physics_and_rules(z, dt_sec=0.0)
            return {"status": "SUCCESS", "zone": z}
    return {"status": "ERROR", "message": "Zone not found"}

@app.websocket("/ws/telemetry")
async def websocket_telemetry(websocket: WebSocket):
    await websocket.accept()
    log_counter = 0
    try:
        while True:
            for z in zones_db:
                recalculate_physics_and_rules(z, dt_sec=2.0)

            active_faults = [z["fault"] for z in zones_db if z.get("fault", {}).get("has_fault", False)]
            payload = {
                "weather": weather_state,
                "zones": zones_db,
                "active_faults": active_faults,
                "timestamp": datetime.datetime.now().strftime("%H:%M:%S")
            }
            await websocket.send_json(payload)

            log_counter += 1
            if log_counter >= 3:
                log_telemetry_batch(zones_db, weather_state["outdoor_temp"])
                log_counter = 0

            await asyncio.sleep(2)
    except WebSocketDisconnect:
        pass
    #python -m uvicorn main:app --reload --port 8000
    #cd frontend npm run dev
