import React, { useState, useEffect } from "react";

// --- SUB-COMPONENT: SIDEBAR ---
function Sidebar({ activeTab, setActiveTab, sidebarOpen, setSidebarOpen, activeFaultsCount }) {
  const navItems = [
    { id: "dashboard", label: "Digital Twin", icon: "🎛️", color: "from-cyan-500 to-blue-600" },
    { id: "analytics", label: "Energy Analytics", icon: "📈", color: "from-emerald-500 to-teal-600" },
    { id: "diagnostics", label: "FDD Diagnostics", icon: "🛡️", color: "from-amber-500 to-rose-600" },
    { id: "settings", label: "Building Specs", icon: "⚙️", color: "from-indigo-500 to-purple-600" },
  ];

  return (
    <aside className={`${sidebarOpen ? "w-64" : "w-20"} transition-all duration-300 bg-[#0B0F19]/90 backdrop-blur-xl border-r border-slate-700/60 flex flex-col justify-between shrink-0 z-20 shadow-2xl`}>
      <div>
        <div className="h-20 flex items-center justify-between px-5 border-b border-slate-700/50 bg-slate-900/40">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-10 h-10 rounded-xl bg-linear-to-tr from-cyan-400 via-blue-500 to-indigo-600 flex items-center justify-center font-black text-white shadow-lg shadow-cyan-500/30 shrink-0">
              TF
            </div>
            {sidebarOpen && (
              <div>
                <div className="font-extrabold text-base tracking-tight text-white flex items-center gap-1.5">
                  ThermaFlow
                  <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                </div>
                <div className="text-[10px] text-cyan-300 font-mono tracking-widest uppercase font-bold">SUPERVISORY BMS</div>
              </div>
            )}
          </div>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="text-slate-400 hover:text-cyan-300 p-1.5 rounded-lg hover:bg-slate-800/80 text-xs hidden md:block cursor-pointer transition-colors"
          >
            {sidebarOpen ? "◀" : "▶"}
          </button>
        </div>

        {sidebarOpen && (
          <div className="p-3.5 mx-3 my-4 rounded-xl bg-linear-to-br from-cyan-950/40 via-slate-900/60 to-indigo-950/40 border border-cyan-500/20 text-xs shadow-inner">
            <div className="text-[10px] uppercase font-mono text-cyan-400/80 font-bold tracking-wider">Facility Context</div>
            <div className="font-bold text-slate-100 mt-0.5 truncate">MITS Complex Campus</div>
            <div className="text-[10px] text-emerald-400 font-mono mt-1 flex items-center gap-1.5 font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400 animate-pulse" /> Dual Channel I/O Active
            </div>
          </div>
        )}

        <nav className="p-3 space-y-1.5">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3.5 px-3.5 py-3 rounded-xl font-semibold text-xs transition-all cursor-pointer relative ${
                  isActive
                    ? "bg-linear-to-r from-cyan-500/20 via-blue-500/15 to-transparent text-white border-l-4 border-cyan-400 shadow-lg shadow-cyan-950/50"
                    : "text-slate-400 hover:text-slate-100 hover:bg-slate-800/50"
                }`}
              >
                <span className="text-base">{item.icon}</span>
                {sidebarOpen && <span>{item.label}</span>}
                {item.id === "diagnostics" && activeFaultsCount > 0 && (
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 absolute right-3 top-4 shadow-md shadow-rose-500 animate-ping" />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-slate-700/60 bg-slate-900/40">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-linear-to-br from-indigo-500 to-purple-600 flex items-center justify-center font-bold text-xs text-white shadow-md shadow-indigo-500/30 shrink-0">
            OP
          </div>
          {sidebarOpen && (
            <div className="overflow-hidden">
              <div className="text-xs font-bold text-white truncate">Shivani & Vanshika</div>
              <div className="text-[10px] text-cyan-400/90 font-mono truncate">Lead Engineers</div>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}

// --- SUB-COMPONENT: TOP APP BAR ---
function TopBar({ activeTab, connected, time, triggerMasterOverride, totalPower }) {
  return (
    <header className="h-20 bg-[#090D17]/80 backdrop-blur-md border-b border-slate-700/50 px-6 flex items-center justify-between shrink-0 shadow-lg">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="text-slate-400 font-semibold">FACILITY</span>
          <span className="text-cyan-500 font-bold">/</span>
          <span className="text-cyan-300 px-2.5 py-0.5 rounded-full bg-cyan-950/80 border border-cyan-500/40 font-bold uppercase tracking-wider">
            {activeTab}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Clock Badge */}
        <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-900/80 border border-slate-700/60 font-mono text-xs shadow-inner">
          <span className={`w-2 h-2 rounded-full ${connected ? "bg-emerald-400 shadow-sm shadow-emerald-400 animate-pulse" : "bg-rose-500"}`} />
          <span className="text-slate-400 hidden sm:inline font-semibold">TICK:</span>
          <span className="text-cyan-200 font-bold">{time || "--:--:--"}</span>
        </div>

        {/* Master Action Buttons */}
        <div className="hidden md:flex items-center gap-2.5">
          <button
            onClick={() => triggerMasterOverride("ECO")}
            className="px-4 py-2 rounded-xl bg-linear-to-r from-amber-500/20 to-orange-500/20 hover:from-amber-500/30 hover:to-orange-500/30 text-amber-300 border border-amber-500/50 font-mono text-xs font-bold cursor-pointer transition-all active:scale-95 shadow-md shadow-amber-950/30"
          >
            ⚡ Campus Setback
          </button>
          <button
            onClick={() => triggerMasterOverride("RESET")}
            className="px-4 py-2 rounded-xl bg-linear-to-r from-cyan-500/20 to-blue-500/20 hover:from-cyan-500/30 hover:to-blue-500/30 text-cyan-300 border border-cyan-500/50 font-mono text-xs font-bold cursor-pointer transition-all active:scale-95 shadow-md shadow-cyan-950/30"
          >
            ⟲ Nominal Bounds
          </button>
        </div>

        {/* Total Load KPI */}
        <div className="px-4 py-2 rounded-xl bg-linear-to-r from-cyan-950/70 to-blue-950/70 border border-cyan-400/40 font-mono flex items-center gap-2.5 shadow-md shadow-cyan-950/40">
          <span className="text-[10px] text-cyan-300 uppercase font-bold tracking-wider">Facility Load:</span>
          <span className="text-sm font-extrabold text-cyan-300 tracking-tight">{totalPower} <span className="text-[11px] font-normal text-slate-300">kW</span></span>
        </div>
      </div>
    </header>
  );
}

// --- SUB-COMPONENT: ZONE CARD ---
function ZoneCard({ zone, isFocused, isBreached, changeSetpoint, toggleBreach }) {
  const delta = (Number(zone.temp) - Number(zone.setpoint)).toFixed(1);
  const isCooling = (zone.mode || "").includes("Cool");
  const isEco = zone.mode === "Eco-Standby";
  const hasFault = zone.fault && zone.fault.has_fault;

  return (
    <div
      className={`flex flex-col justify-between p-5 rounded-2xl transition-all duration-300 relative overflow-hidden backdrop-blur-md shadow-xl ${
        hasFault
          ? "border-2 border-rose-500 bg-linear-to-b from-rose-950/50 via-slate-900/90 to-slate-950 shadow-rose-950/50 animate-pulse"
          : isFocused
          ? "border-2 border-cyan-400 bg-linear-to-b from-cyan-950/40 via-slate-900/90 to-slate-950 shadow-cyan-950/50 scale-[1.02]"
          : "border border-slate-700/60 bg-linear-to-b from-slate-900/70 to-slate-950/90 hover:border-cyan-500/40 hover:shadow-cyan-950/30"
      }`}
    >
      <div>
        <div className="flex justify-between items-start gap-2">
          <div>
            <span className="text-[10px] font-mono font-bold text-cyan-400 bg-cyan-950/80 px-2 py-0.5 rounded-md border border-cyan-800/40">
              {zone.id} · C:{zone.c_air}
            </span>
            <h3 className="text-sm font-extrabold text-white mt-1.5 truncate max-w-37.5">{zone.name}</h3>
          </div>
          <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold border shadow-sm ${
            hasFault ? "bg-rose-500/30 text-rose-200 border-rose-500" :
            isEco ? "bg-purple-950/60 text-purple-300 border-purple-500/40" :
            isCooling ? "bg-cyan-500/20 text-cyan-300 border-cyan-400/50" :
            "bg-emerald-500/20 text-emerald-300 border-emerald-400/50"
          }`}>
            {hasFault ? "FAULT" : zone.status}
          </span>
        </div>

        {/* Temperature & Setpoint Matrix Display */}
        <div className="mt-5 p-4 rounded-xl bg-slate-950/80 border border-slate-800 shadow-inner flex items-center justify-between">
          <div>
            <div className="text-[9px] uppercase font-mono text-slate-400 font-bold tracking-wider">Internal Temp</div>
            <div className="text-3xl font-black font-mono text-transparent bg-clip-text bg-linear-to-r from-white via-slate-100 to-cyan-200 mt-0.5">
              {zone.temp}°C
            </div>
            <div className={`text-[10px] font-mono font-bold mt-1 ${Number(delta) > 1.0 ? "text-amber-400" : "text-emerald-400"}`}>
              Δ {Number(delta) > 0 ? `+${delta}` : delta}°C offset
            </div>
          </div>

          <div className="text-right">
            <div className="text-[9px] uppercase font-mono text-slate-400 font-bold tracking-wider">Target</div>
            <div className="flex items-center gap-1.5 mt-1 bg-slate-900 p-1 rounded-xl border border-slate-700/70">
              <button
                onClick={() => changeSetpoint(zone.name, -0.5)}
                className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-cyan-500 text-slate-200 hover:text-black flex items-center justify-center font-black text-sm cursor-pointer transition-all active:scale-90"
              >
                −
              </button>
              <span className="font-mono font-extrabold text-sm text-cyan-300 w-10 text-center">{zone.setpoint}°</span>
              <button
                onClick={() => changeSetpoint(zone.name, 0.5)}
                className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-cyan-500 text-slate-200 hover:text-black flex items-center justify-center font-black text-sm cursor-pointer transition-all active:scale-90"
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* Compressor Output Bar with Gradient Fill */}
        <div className="mt-4 space-y-1.5">
          <div className="flex justify-between text-[11px] font-mono">
            <span className="text-slate-400 font-medium">Cooling Draw</span>
            <span className="text-cyan-300 font-bold">{zone.power_kw} kW</span>
          </div>
          <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden p-0.5 border border-slate-800">
            <div
              style={{ width: `${Math.min(100, (Number(zone.power_kw) / 5.0) * 100)}%` }}
              className={`h-full rounded-full transition-all duration-500 shadow-sm ${
                hasFault ? "bg-linear-to-r from-amber-500 to-rose-500 shadow-rose-500" :
                isEco ? "bg-linear-to-r from-indigo-500 to-purple-500" :
                isCooling ? "bg-linear-to-r from-cyan-400 to-blue-500 shadow-cyan-400" :
                "bg-linear-to-r from-emerald-400 to-teal-500"
              }`}
            />
          </div>
        </div>

        {/* Envelope Stress-Test Actuator */}
        <div className="mt-4 pt-3 border-t border-slate-800/80">
          <button
            onClick={() => toggleBreach(zone.id, zone.name)}
            className={`w-full py-2 px-3 rounded-xl font-mono text-[11px] font-bold flex items-center justify-between border cursor-pointer transition-all ${
              isBreached
                ? "bg-rose-500/20 text-rose-300 border-rose-500/60 shadow-lg shadow-rose-950/40"
                : "bg-slate-950/80 text-slate-400 border-slate-800 hover:border-cyan-500/40 hover:text-cyan-300"
            }`}
          >
            <span>Simulate Envelope Breach</span>
            <span className={`text-[9px] px-2 py-0.5 rounded-md font-extrabold ${isBreached ? "bg-rose-500 text-black animate-pulse" : "bg-slate-800 text-slate-400"}`}>
              {isBreached ? "LEAK ACTIVE" : "SEALED"}
            </span>
          </button>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-800/80 flex justify-between text-xs font-mono text-slate-400">
        <span>Mode: <strong className="text-cyan-200">{zone.mode}</strong></span>
        <span>Occ: <strong className="text-amber-300">{zone.occ} pax</strong></span>
      </div>
    </div>
  );
}

// --- SUB-COMPONENT: MODAL ---
function InspectionModal({ activeZoneObj, setInspectModalOpen, changeSetpoint }) {
  if (!activeZoneObj) return null;
  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-linear-to-b from-slate-900 via-slate-950 to-slate-950 border-2 border-cyan-500/60 rounded-3xl max-w-md w-full p-6 shadow-2xl shadow-cyan-950/80 space-y-5">
        <div className="flex justify-between items-start">
          <div>
            <span className="text-[10px] font-mono text-cyan-400 uppercase tracking-widest font-extrabold bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-800/50">
              {activeZoneObj.id} TELEMETRY DEEP-DIVE
            </span>
            <h3 className="text-xl font-black text-white mt-1.5">{activeZoneObj.name}</h3>
          </div>
          <button
            onClick={() => setInspectModalOpen(false)}
            className="text-slate-400 hover:text-white text-lg font-bold p-1 cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 font-mono text-xs">
          <div className="p-3.5 rounded-2xl bg-slate-950/90 border border-slate-800 shadow-inner">
            <span className="text-[10px] text-slate-400 font-bold uppercase">CURRENT TEMP</span>
            <div className="text-2xl font-black text-white mt-1">{activeZoneObj.temp}°C</div>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-950/90 border border-slate-800 shadow-inner">
            <span className="text-[10px] text-cyan-400 font-bold uppercase">SETPOINT TARGET</span>
            <div className="text-2xl font-black text-cyan-300 mt-1">{activeZoneObj.setpoint}°C</div>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-950/90 border border-slate-800 shadow-inner">
            <span className="text-[10px] text-amber-400 font-bold uppercase">COMPRESSOR LOAD</span>
            <div className="text-2xl font-black text-amber-300 mt-1">{activeZoneObj.power_kw} kW</div>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-950/90 border border-slate-800 shadow-inner">
            <span className="text-[10px] text-emerald-400 font-bold uppercase">AIR CAPACITANCE</span>
            <div className="text-2xl font-black text-emerald-300 mt-1">{activeZoneObj.c_air} kJ/K</div>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => {
              changeSetpoint(activeZoneObj.name, -1.0);
              setInspectModalOpen(false);
            }}
            className="flex-1 py-3 rounded-2xl bg-linear-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-mono text-xs font-black cursor-pointer shadow-lg shadow-cyan-950/60 active:scale-95 transition-all"
          >
            Direct Chilling (−1.0°C)
          </button>
          <button
            onClick={() => setInspectModalOpen(false)}
            className="px-5 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-mono text-xs font-bold cursor-pointer transition-all"
          >
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
}

// --- MAIN APP COMPONENT ---
export default function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [zones, setZones] = useState([]);
  const [weather, setWeather] = useState({
    outdoor_temp: 26.8,
    humidity: 60,
    source: "Open-Meteo Live API",
    last_sync: "--:--:--"
  });
  const [activeFaults, setActiveFaults] = useState([]);
  const [connected, setConnected] = useState(false);
  const [time, setTime] = useState("");
  const [selectedZoneId, setSelectedZoneId] = useState("Z-101");
  const [chartMode, setChartMode] = useState("comparison");
  const [windowBreach, setWindowBreach] = useState({});
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [inspectModalOpen, setInspectModalOpen] = useState(false);

  const [logs, setLogs] = useState([
    { time: "SYS", event: "SYSTEM_BOOT", desc: "Supervisory BMS Core active with 2R-2C thermal differential engine" },
    { time: "SYS", event: "API_INGEST", desc: "Open-Meteo weather endpoint bound to live coordinates" }
  ]);

  useEffect(() => {
    let ws = null;
    let fallbackInterval = null;

    const connectWS = () => {
      try {
        ws = new WebSocket("ws://localhost:8000/ws/telemetry");
        ws.onopen = () => setConnected(true);
        ws.onmessage = (evt) => {
          try {
            const data = JSON.parse(evt.data);
            if (data.zones) setZones(data.zones);
            if (data.weather) setWeather(data.weather);
            if (data.active_faults) setActiveFaults(data.active_faults);
            if (data.timestamp) setTime(data.timestamp);
          } catch (e) {
            console.error(e);
          }
        };
        ws.onclose = () => {
          setConnected(false);
          setTimeout(connectWS, 3000);
        };
        ws.onerror = () => {
          setConnected(false);
          ws?.close();
        };
      } catch (err) {
        setConnected(false);
      }
    };

    connectWS();

    fallbackInterval = setInterval(async () => {
      try {
        const res = await fetch("http://localhost:8000/api/telemetry");
        if (res.ok) {
          const data = await res.json();
          if (data.zones && data.zones.length > 0) {
            setZones(data.zones);
            setWeather(data.weather);
            if (data.active_faults) setActiveFaults(data.active_faults);
            setConnected(true);
            setTime(new Date().toLocaleTimeString());
          }
        }
      } catch (e) {
        // Backend offline
      }
    }, 2500);

    return () => {
      if (ws) ws.close();
      if (fallbackInterval) clearInterval(fallbackInterval);
    };
  }, []);

  const changeSetpoint = async (zone_name, delta) => {
    const target = zones.find((z) => z.name === zone_name || z.id === zone_name);
    if (!target) return;
    const newTarget = parseFloat((target.setpoint + delta).toFixed(1));

    setZones((prev) =>
      prev.map((z) => (z.name === zone_name || z.id === zone_name ? { ...z, setpoint: newTarget } : z))
    );

    setLogs((prev) => [
      {
        time: new Date().toLocaleTimeString(),
        event: "ACTUATION",
        desc: `${target.id} target updated to ${newTarget}°C. Thermal derivative adjusted.`
      },
      ...prev.slice(0, 8)
    ]);

    try {
      await fetch("http://localhost:8000/api/zones/setpoint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ zone_name, setpoint: newTarget }),
      });
    } catch (e) {
      console.error(e);
    }
  };

  const toggleBreach = (zoneId, zoneName) => {
    const nextState = !windowBreach[zoneId];
    setWindowBreach((prev) => ({ ...prev, [zoneId]: nextState }));

    if (nextState) {
      changeSetpoint(zoneName, -3.0);
      setLogs((prev) => [
        {
          time: new Date().toLocaleTimeString(),
          event: "ENVELOPE_LEAK",
          desc: `Thermal infiltration leak injected in ${zoneId}. FDD alert triggered.`
        },
        ...prev.slice(0, 8)
      ]);
    } else {
      changeSetpoint(zoneName, +3.0);
      setLogs((prev) => [
        {
          time: new Date().toLocaleTimeString(),
          event: "ENVELOPE_SEALED",
          desc: `${zoneId} infiltration breach resolved. Thermal equilibrium restored.`
        },
        ...prev.slice(0, 8)
      ]);
    }
  };

  const triggerMasterOverride = (mode) => {
    if (mode === "ECO") {
      zones.forEach((z) => changeSetpoint(z.name, 4.0));
      setLogs((prev) => [
        {
          time: new Date().toLocaleTimeString(),
          event: "GLOBAL_SETBACK",
          desc: "CAMPUS EVACUATION: All zones shifted to Eco-Standby (+4°C bias)."
        },
        ...prev.slice(0, 8)
      ]);
    } else if (mode === "RESET") {
      zones.forEach((z) => changeSetpoint(z.name, -2.0));
      setLogs((prev) => [
        {
          time: new Date().toLocaleTimeString(),
          event: "GLOBAL_RESET",
          desc: "COMFORT RESTORED: All zones aligned to ASHRAE-55 baseline."
        },
        ...prev.slice(0, 8)
      ]);
    }
  };

  const safeZones = Array.isArray(zones) && zones.length > 0 ? zones : [];
  const totalPower = safeZones.reduce((acc, z) => acc + (Number(z.power_kw) || 0), 0).toFixed(2);
  const totalOccupants = safeZones.reduce((acc, z) => acc + (Number(z.occ) || 0), 0);
  const activeCooling = safeZones.filter((z) => (z.mode || "").includes("Cool")).length;
  const activeZoneObj = safeZones.find((z) => z.id === selectedZoneId) || safeZones[0] || {};

  return (
    <div className="flex h-screen bg-[#070A12] text-slate-100 font-sans overflow-hidden">
      
      {/* 1. SIDEBAR */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        activeFaultsCount={activeFaults.length}
      />

      {/* 2. MAIN APPLICATION CONTENT */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        
        {/* Glow Spheres for Background Aesthetics */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

        {/* TOP BAR */}
        <TopBar
          activeTab={activeTab}
          connected={connected}
          time={time}
          triggerMasterOverride={triggerMasterOverride}
          totalPower={totalPower}
        />

        {/* SCROLLABLE VIEWPORT */}
        <main className="flex-1 overflow-y-auto p-6 space-y-6 relative z-10">
          
          {/* FDD Dynamic Banner */}
          {activeFaults.length > 0 && (
            <div className="p-4 rounded-2xl bg-linear-to-r from-rose-950/80 via-slate-900/90 to-rose-950/80 border-2 border-rose-500 flex items-center justify-between shadow-2xl shadow-rose-950/60 animate-pulse">
              <div className="flex items-center gap-3.5">
                <span className="px-2.5 py-1 rounded-lg bg-rose-500 text-black font-black font-mono text-[10px] uppercase shadow-md shadow-rose-500">
                  CRITICAL FDD
                </span>
                <span className="text-xs font-mono text-rose-200">
                  <strong className="text-white font-bold">{activeFaults.length} Anomaly Flagged:</strong> {activeFaults[0]?.message}
                </span>
              </div>
              <button
                onClick={() => setActiveTab("diagnostics")}
                className="text-[11px] font-mono font-bold text-rose-300 hover:text-white px-3 py-1 rounded-lg bg-rose-900/50 border border-rose-500/40 cursor-pointer transition-colors"
              >
                Inspect Diagnostic Matrix →
              </button>
            </div>
          )}

          {/* TAB 1: DASHBOARD */}
          {activeTab === "dashboard" && (
            <div className="space-y-6">
              {/* Vibrant Colored KPI Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Weather Ingestion Card */}
                <div className="p-5 rounded-2xl bg-linear-to-br from-sky-950/60 via-slate-900/80 to-blue-950/40 border border-sky-500/40 shadow-xl shadow-sky-950/30 relative overflow-hidden">
                  <div className="flex justify-between items-start text-xs font-bold text-sky-400 uppercase font-mono">
                    <span>Live Weather</span>
                    <span className="text-[9px] px-2 py-0.5 rounded-full bg-sky-900/80 border border-sky-400/50 text-white">OPEN-METEO</span>
                  </div>
                  <div className="text-3xl font-black font-mono text-white mt-2">
                    {weather.outdoor_temp}°C <span className="text-xs font-normal text-slate-300">RH: {weather.humidity}%</span>
                  </div>
                  <div className="text-[11px] text-sky-200/70 mt-1 font-mono">Gwalior Conduction Load Ingested</div>
                </div>

                {/* Differential Physics Card */}
                <div className="p-5 rounded-2xl bg-linear-to-br from-emerald-950/60 via-slate-900/80 to-teal-950/40 border border-emerald-500/40 shadow-xl shadow-emerald-950/30">
                  <div className="text-xs font-bold text-emerald-400 uppercase font-mono">Thermal Dynamics</div>
                  <div className="text-3xl font-black font-mono text-emerald-300 mt-2">2R-2C Model</div>
                  <div className="text-[11px] text-emerald-200/70 mt-1 font-mono">Conduction & Sensible Matrix</div>
                </div>

                {/* Modulating Compressors Card */}
                <div className="p-5 rounded-2xl bg-linear-to-br from-cyan-950/60 via-slate-900/80 to-indigo-950/40 border border-cyan-500/40 shadow-xl shadow-cyan-950/30">
                  <div className="text-xs font-bold text-cyan-400 uppercase font-mono">Cooling Output</div>
                  <div className="text-3xl font-black font-mono text-cyan-300 mt-2">{activeCooling} / 4 Zones Active</div>
                  <div className="text-[11px] text-cyan-200/70 mt-1 font-mono">Closed-loop PID throttled</div>
                </div>

                {/* Occupancy Card */}
                <div className="p-5 rounded-2xl bg-linear-to-br from-purple-950/60 via-slate-900/80 to-indigo-950/40 border border-purple-500/40 shadow-xl shadow-purple-950/30">
                  <div className="text-xs font-bold text-purple-400 uppercase font-mono">Occupant Density</div>
                  <div className="text-3xl font-black font-mono text-purple-200 mt-2">{totalOccupants} <span className="text-sm font-normal text-slate-300">pax</span></div>
                  <div className="text-[11px] text-purple-200/70 mt-1 font-mono">100W/person metabolic heat</div>
                </div>
              </div>

              {/* 2D Interactive Building Floor Plan Layout */}
              <div className="bg-slate-900/60 backdrop-blur-md border border-slate-700/60 rounded-3xl p-6 space-y-4 shadow-xl">
                <div className="flex justify-between items-center">
                  <div>
                    <h2 className="text-sm font-extrabold font-mono uppercase text-white flex items-center gap-2">
                      <span className="text-cyan-400">🏢</span> Facility Floor Plan Layout (Click sector to inspect)
                    </h2>
                    <p className="text-xs text-slate-400">Interactive live thermal zoning map</p>
                  </div>
                  <span className="text-xs font-mono font-bold text-cyan-300 bg-cyan-950 px-3 py-1 rounded-xl border border-cyan-500/30">
                    Inspecting: {activeZoneObj.name}
                  </span>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-1">
                  {safeZones.map((z) => {
                    const isSelected = z.id === selectedZoneId;
                    const hasFault = z.fault && z.fault.has_fault;
                    const isEco = z.mode === "Eco-Standby";
                    return (
                      <div
                        key={z.id}
                        onClick={() => {
                          setSelectedZoneId(z.id);
                          setInspectModalOpen(true);
                        }}
                        className={`p-4 rounded-2xl border transition-all duration-300 cursor-pointer relative shadow-lg ${
                          isSelected
                            ? "bg-linear-to-b from-cyan-950/80 to-slate-900 border-cyan-400 shadow-cyan-950/60 scale-[1.03]"
                            : hasFault
                            ? "bg-linear-to-b from-rose-950/70 to-slate-900 border-rose-500/80 shadow-rose-950/40"
                            : "bg-slate-950/80 border-slate-800 hover:border-cyan-500/50 hover:bg-slate-900"
                        }`}
                      >
                        <div className="flex justify-between items-center text-xs font-mono">
                          <span className="font-extrabold text-cyan-400">{z.id}</span>
                          <span className={`font-black ${hasFault ? "text-rose-400 animate-pulse" : isEco ? "text-purple-400" : "text-emerald-400"}`}>
                            {z.temp}°C
                          </span>
                        </div>
                        <div className="text-xs font-bold text-white mt-1.5 truncate">{z.name}</div>
                        <div className="flex justify-between text-[10px] font-mono text-slate-400 mt-2 font-semibold">
                          <span>{z.occ} Occupants</span>
                          <span className="text-cyan-300">{z.power_kw} kW</span>
                        </div>
                        {isSelected && <div className="absolute bottom-0 left-0 right-0 h-1 bg-linear-to-r from-cyan-400 to-blue-500" />}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Facility Zone Control Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                {safeZones.map((zone) => (
                  <ZoneCard
                    key={zone.id || zone.name}
                    zone={zone}
                    isFocused={zone.id === selectedZoneId}
                    isBreached={!!windowBreach[zone.id]}
                    changeSetpoint={changeSetpoint}
                    toggleBreach={toggleBreach}
                  />
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: ANALYTICS */}
          {activeTab === "analytics" && (
            <div className="space-y-6">
              <div className="bg-slate-900/60 backdrop-blur-md border border-slate-700/60 rounded-3xl p-6 space-y-4 shadow-xl">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                  <div>
                    <h2 className="text-lg font-black text-white tracking-tight">Hourly Energy Consumption Profile</h2>
                    <p className="text-xs text-slate-400">First-Principle dynamic model vs traditional static schedule</p>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <div className="bg-slate-950 p-1 rounded-2xl border border-slate-800 flex font-mono text-xs">
                      <button
                        onClick={() => setChartMode("comparison")}
                        className={`px-3.5 py-1.5 rounded-xl transition-all font-bold cursor-pointer ${
                          chartMode === "comparison" ? "bg-linear-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-950" : "text-slate-400"
                        }`}
                      >
                        Comparison View
                      </button>
                      <button
                        onClick={() => setChartMode("savings")}
                        className={`px-3.5 py-1.5 rounded-xl transition-all font-bold cursor-pointer ${
                          chartMode === "savings" ? "bg-linear-to-r from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-950" : "text-slate-400"
                        }`}
                      >
                        Net Conserved Delta
                      </button>
                    </div>

                    <a
                      href="http://localhost:8000/api/analytics/export-csv"
                      download="hvac_telemetry_audit.csv"
                      className="px-4 py-2 rounded-xl bg-linear-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-mono text-xs font-bold flex items-center gap-2 shadow-lg shadow-cyan-950/60 cursor-pointer active:scale-95 transition-all"
                    >
                      <span>↓</span> Export Audit (CSV)
                    </a>
                  </div>
                </div>

                <div className="pt-6 grid grid-cols-6 sm:grid-cols-12 gap-3 items-end h-56 border-b border-slate-800 pb-3 font-mono text-[10px] text-slate-400">
                  {[
                    { hr: "08:00", trad: 70, smart: 45 },
                    { hr: "09:00", trad: 85, smart: 60 },
                    { hr: "10:00", trad: 95, smart: 70 },
                    { hr: "11:00", trad: 100, smart: 72 },
                    { hr: "12:00", trad: 95, smart: 65 },
                    { hr: "13:00", trad: 80, smart: 40 },
                    { hr: "14:00", trad: 90, smart: 65 },
                    { hr: "15:00", trad: 95, smart: 70 },
                    { hr: "16:00", trad: 90, smart: 60 },
                    { hr: "17:00", trad: 75, smart: 45 },
                    { hr: "18:00", trad: 65, smart: 25 },
                    { hr: "19:00", trad: 50, smart: 15 }
                  ].map((bar, i) => {
                    const saved = bar.trad - bar.smart;
                    return (
                      <div key={i} className="flex flex-col items-center gap-1.5 h-full justify-end group">
                        <div className="w-full flex justify-center items-end gap-1.5 h-44">
                          {chartMode === "comparison" ? (
                            <>
                              <div style={{ height: `${bar.trad}%` }} className="w-3 sm:w-4 bg-slate-700 rounded-t-md shadow-sm" />
                              <div style={{ height: `${bar.smart}%` }} className="w-3 sm:w-4 bg-linear-to-t from-cyan-500 to-blue-400 rounded-t-md shadow-sm shadow-cyan-500/50" />
                            </>
                          ) : (
                            <div style={{ height: `${saved * 2.2}%` }} className="w-5 sm:w-7 bg-linear-to-t from-emerald-500 to-teal-400 rounded-t-md shadow-md shadow-emerald-500/50" />
                          )}
                        </div>
                        <span className="font-bold">{bar.hr}</span>
                      </div>
                    );
                  })}
                </div>

                <div className="flex justify-between items-center text-xs text-slate-300 font-mono pt-1">
                  <span>External Ingestion Basis: <strong className="text-cyan-300">{weather.outdoor_temp}°C (Open-Meteo)</strong></span>
                  <span className="text-emerald-400 font-bold bg-emerald-950/60 px-3 py-1 rounded-xl border border-emerald-500/30">Net Energy Conserved: ~28.4%</span>
                </div>
              </div>

              {/* SQLite Audit Snapshot */}
              <div className="bg-slate-900/60 backdrop-blur-md border border-slate-700/60 rounded-3xl p-6 space-y-4 shadow-xl">
                <h2 className="text-lg font-black text-white tracking-tight">Time-Series Telemetry Table (`hvac_telemetry.db`)</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left font-mono text-xs border border-slate-800 rounded-xl overflow-hidden">
                    <thead className="bg-slate-950 text-cyan-300 uppercase text-[10px] font-bold">
                      <tr>
                        <th className="p-3 border-b border-slate-800">Zone ID</th>
                        <th className="p-3 border-b border-slate-800">Zone Name</th>
                        <th className="p-3 border-b border-slate-800">Indoor Temp</th>
                        <th className="p-3 border-b border-slate-800">Outdoor Ingest</th>
                        <th className="p-3 border-b border-slate-800">Target Setpoint</th>
                        <th className="p-3 border-b border-slate-800">Occupancy</th>
                        <th className="p-3 border-b border-slate-800">Load</th>
                        <th className="p-3 border-b border-slate-800">State</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 text-slate-300">
                      {safeZones.map((z) => (
                        <tr key={z.id} className="hover:bg-slate-800/40 transition-colors">
                          <td className="p-3 text-cyan-400 font-bold">{z.id}</td>
                          <td className="p-3 font-semibold text-white">{z.name}</td>
                          <td className="p-3 text-cyan-300 font-bold">{z.temp}°C</td>
                          <td className="p-3 text-sky-400">{weather.outdoor_temp}°C</td>
                          <td className="p-3">{z.setpoint}°C</td>
                          <td className="p-3 font-bold text-amber-300">{z.occ} pax</td>
                          <td className="p-3 text-amber-400 font-bold">{z.power_kw} kW</td>
                          <td className="p-3 font-semibold text-emerald-400">{z.mode}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: DIAGNOSTICS */}
          {activeTab === "diagnostics" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-slate-900/60 backdrop-blur-md border border-slate-700/60 rounded-3xl p-6 space-y-4 shadow-xl">
                <h2 className="text-lg font-black text-white tracking-tight">Supervisory Rule Decision Matrix</h2>
                <p className="text-xs text-slate-400">Deterministic discrete-logic rules executed on every tick</p>
                <div className="overflow-x-auto">
                  <table className="w-full text-left font-mono text-xs border border-slate-800 rounded-xl overflow-hidden">
                    <thead className="bg-slate-950 text-cyan-300 uppercase text-[10px] font-bold">
                      <tr>
                        <th className="p-3 border-b border-slate-800">Thermal Offset</th>
                        <th className="p-3 border-b border-slate-800">Occupancy</th>
                        <th className="p-3 border-b border-slate-800">Mode</th>
                        <th className="p-3 border-b border-slate-800">Power</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 text-slate-300">
                      <tr>
                        <td className="p-3 text-slate-400">Any Offset</td>
                        <td className="p-3 text-rose-400 font-bold">N = 0 (Vacant)</td>
                        <td className="p-3 text-purple-300 font-bold">Eco-Standby</td>
                        <td className="p-3 text-amber-400 font-bold">0.35 kW</td>
                      </tr>
                      <tr>
                        <td className="p-3 text-slate-400">ΔT &gt; +2.0°C</td>
                        <td className="p-3 text-emerald-400 font-bold">N &gt; 0</td>
                        <td className="p-3 text-cyan-300 font-bold">Max Cooling</td>
                        <td className="p-3 text-amber-400 font-bold">4.80 kW</td>
                      </tr>
                      <tr>
                        <td className="p-3 text-slate-400">+0.4°C &lt; ΔT ≤ 2.0°C</td>
                        <td className="p-3 text-emerald-400 font-bold">N &gt; 0</td>
                        <td className="p-3 text-cyan-400 font-bold">Normal Cooling</td>
                        <td className="p-3 text-amber-400 font-bold">3.10 kW</td>
                      </tr>
                      <tr>
                        <td className="p-3 text-slate-400">-0.4°C ≤ ΔT ≤ +0.4°C</td>
                        <td className="p-3 text-emerald-400 font-bold">N &gt; 0</td>
                        <td className="p-3 text-emerald-400 font-bold">Optimal Comfort</td>
                        <td className="p-3 text-amber-400 font-bold">1.20 kW</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="bg-slate-900/60 backdrop-blur-md border border-slate-700/60 rounded-3xl p-6 space-y-4 shadow-xl">
                <div className="flex justify-between items-center">
                  <h2 className="text-lg font-black text-white tracking-tight">Supervisory Audit Pipeline</h2>
                  <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                    REALTIME I/O
                  </span>
                </div>
                <div className="space-y-2.5 font-mono text-xs max-h-96 overflow-y-auto pr-1">
                  {logs.map((log, idx) => (
                    <div key={idx} className="p-3.5 rounded-xl bg-slate-950/90 border border-slate-800 flex items-start gap-3 shadow-inner">
                      <span className="text-[10px] text-cyan-400/70 font-bold whitespace-nowrap mt-0.5">{log.time}</span>
                      <div>
                        <span className="text-[10px] px-2 py-0.5 rounded font-black bg-cyan-950 text-cyan-300 border border-cyan-800/50">
                          {log.event}
                        </span>
                        <p className="text-slate-200 mt-1.5 text-[11px] leading-relaxed">{log.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: SETTINGS */}
          {activeTab === "settings" && (
            <div className="bg-slate-900/60 backdrop-blur-md border border-slate-700/60 rounded-3xl p-6 space-y-6 shadow-xl">
              <div>
                <h2 className="text-lg font-black text-white tracking-tight">Building Thermodynamic Coefficients</h2>
                <p className="text-xs text-slate-400">First-Principle 2R-2C model parameterization</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-linear-to-br from-cyan-950/40 to-slate-950 border border-cyan-500/30 space-y-2 shadow-lg">
                  <div className="text-sm font-bold text-cyan-300 font-mono">Room Air Thermal Capacitance (C_air)</div>
                  <p className="text-xs text-slate-300 leading-relaxed">Specifies energy required to alter zone air temperature: 90 kJ/K (Faculty Office) to 320 kJ/K (Seminar Hall).</p>
                </div>

                <div className="p-5 rounded-2xl bg-linear-to-br from-indigo-950/40 to-slate-950 border border-indigo-500/30 space-y-2 shadow-lg">
                  <div className="text-sm font-bold text-indigo-300 font-mono">Exterior Envelope Conduction (R_wall)</div>
                  <p className="text-xs text-slate-300 leading-relaxed">Thermal resistance of exterior facade walls: 1.2 to 2.5 K/kW depending on fenestration and concrete insulation.</p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800 text-xs text-slate-400 font-mono">
                Project Developers: Shivani Raghuwanshi (BTCS24O1124) · Vanshika Wamankar (BTCS24O1146)[cite: 1]
              </div>
            </div>
          )}

        </main>
      </div>

      {/* 3. MODAL */}
      {inspectModalOpen && (
        <InspectionModal
          activeZoneObj={activeZoneObj}
          setInspectModalOpen={setInspectModalOpen}
          changeSetpoint={changeSetpoint}
        />
      )}

    </div>
  );
}