import React, { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import SolarSystem from "./SolarSystem";
import { getEventSummaries } from "../../services/sales/getDashboardMetrics";
import { EventSummary } from "../../types";

const VisualizerRoute: React.FC = () => {
  const [data, setData] = useState<EventSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await getEventSummaries();
        setData(res);
      } catch (e) {
        console.error("Failed to load cosmos data", e);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  if (loading) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-slate-950 text-indigo-500 gap-4">
        <Loader2 className="w-10 h-10 animate-spin" />
        <p className="text-sm font-mono uppercase tracking-widest text-slate-400">
          Initializing Cosmos Engine...
        </p>
      </div>
    );
  }

  return <SolarSystem data={data} />;
};

export default VisualizerRoute;
