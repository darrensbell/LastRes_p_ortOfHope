import React, { useEffect, useState } from "react";
import { Activity, Wifi, WifiOff } from "lucide-react";
import { getSystemStatus } from "../../services/admin/getSystemStatus";

const SystemStatusPill: React.FC = () => {
  const [latency, setLatency] = useState<number | null>(null);
  const [online, setOnline] = useState(true);

  useEffect(() => {
    const check = async () => {
      const status = await getSystemStatus();
      setLatency(status.latencyMs);
      setOnline(status.isConnected);
    };
    check();
    const timer = setInterval(check, 30000);
    return () => clearInterval(timer);
  }, []);

  if (!online) {
    return (
      <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-bold animate-pulse">
        <WifiOff className="w-3 h-3" />
        <span>OFFLINE</span>
      </div>
    );
  }

  const isGood = latency !== null && latency < 200;

  return (
    <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 border border-white/5 text-xs font-medium">
      <div className={`relative flex h-2 w-2`}>
        <span
          className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isGood ? "bg-emerald-400" : "bg-amber-400"}`}
        ></span>
        <span
          className={`relative inline-flex rounded-full h-2 w-2 ${isGood ? "bg-emerald-500" : "bg-amber-500"}`}
        ></span>
      </div>
      <span className="text-slate-400">
        System Operational
        {latency && <span className="ml-1 opacity-50">({latency}ms)</span>}
      </span>
    </div>
  );
};

export default SystemStatusPill;
