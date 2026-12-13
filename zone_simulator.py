import asyncio
import json
import random
import paho.mqtt.client as mqtt

BROKER = "localhost"
PORT = 1883
TOPIC_TELEMETRY = "building/telemetry/zones"
TOPIC_COMMANDS = "building/control/setpoints"

# 4 Zones ka Initial State: Temp (°C), Target Setpoint (°C), Damper (% open)
zones = {
    "ZONE-101": {"temp": 23.2, "setpoint": 22.5, "damper": 50, "occ": 25, "thermal_cap": 120},
    "ZONE-102": {"temp": 24.8, "setpoint": 24.0, "damper": 15, "occ": 0,  "thermal_cap": 80},
    "ZONE-103": {"temp": 24.1, "setpoint": 22.0, "damper": 80, "occ": 12, "thermal_cap": 90},
    "ZONE-104": {"temp": 19.9, "setpoint": 20.0, "damper": 85, "occ": 2,  "thermal_cap": 60}
}

# Frontend / Controller se override commands receive karne ke liye
def on_message(client, userdata, msg):
    try:
        payload = json.loads(msg.payload.decode())
        zone_id = payload.get("zoneId")
        if zone_id in zones:
            if "setpointC" in payload:
                zones[zone_id]["setpoint"] = payload["setpointC"]
            if "damperPct" in payload:
                zones[zone_id]["damper"] = payload["damperPct"]
            print(f"[CMD RECV] Updated {zone_id}: {payload}")
    except Exception as e:
        print(f"Error parsing command: {e}")

# MQTT Client Setup (paho-mqtt v2 compatible)
client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2)
client.on_message = on_message
client.connect(BROKER, PORT, 60)
client.subscribe(TOPIC_COMMANDS)
client.loop_start()

async def simulate_physics():
    amb_temp = 32.0  # Outdoor ambient temperature (°C)
    dt = 1.0

    print("Virtual BACnet/Modbus Simulator streaming to MQTT on port 1883...")
    while True:
        payload = []
        for z_id, state in zones.items():
            # Thermal Heat Balance: Outdoor heat leak + People heat gain - Active HVAC cooling
            heat_leak = (amb_temp - state["temp"]) * 0.03
            internal_gain = state["occ"] * 0.02
            cooling_power = (state["damper"] / 100.0) * 1.2
            
            dT = (heat_leak + internal_gain - cooling_power) * (dt / state["thermal_cap"])
            state["temp"] = round(state["temp"] + dT, 2)
            
            payload.append({
                "zoneId": z_id,
                "tempC": state["temp"],
                "setpointC": state["setpoint"],
                "damperPct": state["damper"],
                "occupants": state["occ"],
                "co2": 420 + state["occ"] * 14 + random.randint(-5, 5)
            })
            
        client.publish(TOPIC_TELEMETRY, json.dumps(payload))
        print(f"[TELEMETRY PUBLISHED] 4 zones updated at ambient {amb_temp}°C")
        await asyncio.sleep(2)

if __name__ == "__main__":
    asyncio.run(simulate_physics())