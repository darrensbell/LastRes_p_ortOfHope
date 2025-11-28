import React from "react";
import { Ticket, PoundSterling, Layers } from "lucide-react";
import MetricCard from "../../../components/Cards/MetricCard";
import SmartInsight from "./SmartInsight";
import { formatNumber, formatCurrency } from "../../../utils/currency";

interface OverviewProps {
  metrics: {
    revenueChange: number;
    ticketsChange: number;
    globalOccupancy: number;
    occupancySold: number;
    occupancyCapacity: number;
  };
  totalRevenue: number;
  totalTickets: number;
  aiInsight: string | null;
  loadingAi: boolean;
}

export const OccupancyBar = ({
  percent,
  sold,
  capacity,
}: {
  percent: number;
  sold: number;
  capacity: number;
}) => (
  <div className="w-full mt-2">
    <div className="flex justify-between text-xs mb-1">
      <span className="text-slate-400">Utilization</span>
      <span className="font-bold text-slate-200">{percent}%</span>
    </div>
    <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden mb-1">
      <div
        className={`h-full rounded-full transition-all duration-1000 ${
          percent > 80
            ? "bg-emerald-500"
            : percent > 50
              ? "bg-indigo-500"
              : "bg-amber-500"
        }`}
        style={{ width: `${Math.min(percent, 100)}%` }}
      ></div>
    </div>
    <div className="text-[10px] text-slate-500 text-right">
      {formatNumber(sold)} / {formatNumber(capacity)}
    </div>
  </div>
);

const OverviewSection: React.FC<OverviewProps> = ({
  metrics,
  totalRevenue,
  totalTickets,
  aiInsight,
  loadingAi,
}) => {
  return (
    <>
      <div className="mb-8 flex items-baseline justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">
            Overview
          </h2>
          <p className="text-slate-400 mt-1">
            Performance metrics for the selected period.
          </p>
        </div>
      </div>

      <SmartInsight insight={aiInsight} loading={loadingAi} />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <MetricCard
          title="Period Revenue"
          value={formatCurrency(totalRevenue)}
          icon={PoundSterling}
          colorClass="bg-indigo-600"
          subValue="Gross Sales"
          trend={metrics.revenueChange >= 0 ? "up" : "down"}
          trendValue={`${Math.abs(metrics.revenueChange)}% vs prev`}
        />
        <MetricCard
          title="Tickets Sold"
          value={formatNumber(totalTickets)}
          icon={Ticket}
          colorClass="bg-emerald-500"
          subValue="Admissions"
          trend={metrics.ticketsChange >= 0 ? "up" : "down"}
          trendValue={`${Math.abs(metrics.ticketsChange)}% vs prev`}
        />
        <MetricCard
          title="Global Occupancy"
          value={`${metrics.globalOccupancy}%`}
          icon={Layers}
          colorClass="bg-blue-500"
          subValue={
            <OccupancyBar
              percent={metrics.globalOccupancy}
              sold={metrics.occupancySold}
              capacity={metrics.occupancyCapacity}
            />
          }
        />
      </div>
    </>
  );
};

export default OverviewSection;
