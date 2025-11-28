import React, { useMemo } from "react";
import {
  Ticket,
  PoundSterling,
  Tag,
  CalendarDays,
  Clock,
  AlertCircle,
  Target,
  ArrowDownRight,
  ArrowUpRight,
  Layers,
} from "lucide-react";
import MetricCard from "../../../components/Cards/MetricCard";
import { EventDetailData } from "../../../types";
import { formatCurrency, formatNumber } from "../../../utils/currency";

interface Props {
  data: EventDetailData;
  firstPerfDate?: string | null;
}

const EventKPIs: React.FC<Props> = ({ data, firstPerfDate }) => {
  // --- 1. CALCULATE YESTERDAY'S STATS ---
  const yesterdayStats = useMemo(() => {
    // We try to find "Yesterday" based on the most recent date in the history,
    // assuming the report might be run on historical data or live data.
    // If live, we look for real yesterday.
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split("T")[0];

    // Find in sales history
    const yestRecord = data.salesHistory.find(
      (d) => d.transaction_date === yesterdayStr,
    );

    return {
      revenue: Number(yestRecord?.total_gross_value || 0),
      tickets: Number(yestRecord?.total_tickets_sold || 0),
    };
  }, [data.salesHistory]);

  // --- 2. CALCULATE TARGETS & INVENTORY ---
  const targets = useMemo(() => {
    // Summing up capacity and targets from all shows in this event
    const totalCapacity = data.shows.reduce(
      (acc, s) => acc + (s.venue_total_capacity || 0),
      0,
    );
    const totalRevenueTarget = data.shows.reduce(
      (acc, s) => acc + (Number(s.revenue_target) || 0),
      0,
    );

    const totalSold = Number(data.summary.total_tickets_sold || 0);
    const totalRevenue = Number(data.summary.total_gross_value || 0);

    const ticketsLeft = Math.max(0, totalCapacity - totalSold);
    const revenueNeeded = Math.max(0, totalRevenueTarget - totalRevenue);

    // Required Yield: (Revenue Needed) / (Tickets Left)
    // If we have no tickets left, yield is 0 or N/A
    const requiredYield = ticketsLeft > 0 ? revenueNeeded / ticketsLeft : 0;

    return {
      totalCapacity,
      totalRevenueTarget,
      ticketsLeft,
      revenueNeeded,
      requiredYield,
    };
  }, [data.shows, data.summary]);

  // --- 3. CALCULATE DAYS TO SHOW ---
  const showDateStatus = useMemo(() => {
    if (!firstPerfDate) return { value: "-", label: "Date TBC" };

    const start = new Date(firstPerfDate);
    const now = new Date();
    start.setHours(0, 0, 0, 0);
    now.setHours(0, 0, 0, 0);

    const diffTime = start.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays > 0) {
      return { value: diffDays, label: "Days to Opening" };
    } else if (diffDays === 0) {
      return { value: 0, label: "Opening Night" };
    } else {
      return { value: diffDays, label: "Days Since Opening" };
    }
  }, [firstPerfDate]);

  return (
    <div className="mb-8 break-inside-avoid">
      {/* ROW A: THE BANK (5 Cards) */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-4">
        {/* 1. Total Revenue */}
        <MetricCard
          title="Total Revenue"
          value={formatCurrency(data.summary.total_gross_value)}
          icon={PoundSterling}
          colorClass="bg-indigo-600"
          subValue={<span className="text-emerald-400 font-bold">Gross</span>}
        />

        {/* 2. Paid Tickets */}
        <MetricCard
          title="Paid Tickets"
          value={formatNumber(data.summary.total_tickets_sold)}
          icon={Ticket}
          colorClass="bg-indigo-600"
          subValue={<span className="text-slate-400">Vol</span>}
        />

        {/* 3. ATP (Global) */}
        <MetricCard
          title="Avg Ticket Price"
          value={formatCurrency(data.summary.average_ticket_price)}
          icon={Tag}
          colorClass="bg-indigo-600"
          subValue={<span className="text-slate-400">Life of Run</span>}
        />

        {/* 4. Yesterday Revenue */}
        <MetricCard
          title="Revenue Yesterday"
          value={formatCurrency(yesterdayStats.revenue)}
          icon={Clock}
          colorClass="bg-violet-600" // Distinct color for "Yesterday"
          subValue={
            yesterdayStats.revenue > 0 ? (
              <span className="text-emerald-400 text-xs flex items-center">
                Banked <ArrowUpRight className="w-3 h-3" />
              </span>
            ) : (
              <span className="text-slate-500">No Sales</span>
            )
          }
        />

        {/* 5. Yesterday Tickets */}
        <MetricCard
          title="Tickets Yesterday"
          value={formatNumber(yesterdayStats.tickets)}
          icon={Ticket}
          colorClass="bg-violet-600"
          subValue={<span className="text-violet-300">Volume</span>}
        />
      </div>

      {/* ROW B: THE TARGET (4 Cards) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* 1. Days till Show */}
        <MetricCard
          title="Days Till Show"
          value={showDateStatus.value}
          icon={CalendarDays}
          colorClass="bg-slate-700"
          subValue={
            <span className="text-slate-400">{showDateStatus.label}</span>
          }
        />

        {/* 2. Inventory Remaining */}
        <MetricCard
          title="Tickets Left"
          value={formatNumber(targets.ticketsLeft)}
          icon={Layers}
          colorClass="bg-slate-700"
          subValue={
            <span className="text-slate-400 text-xs">
              {Math.round(
                (Number(data.summary.total_tickets_sold) /
                  (targets.totalCapacity || 1)) *
                  100,
              )}
              % Sold
            </span>
          }
        />

        {/* 3. Remaining Box Office */}
        <MetricCard
          title="Remaining Box Office"
          value={formatCurrency(targets.revenueNeeded)}
          icon={Target}
          colorClass="bg-slate-700"
          subValue={
            targets.revenueNeeded <= 0 ? (
              <span className="text-emerald-400 font-bold flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> Target Met!
              </span>
            ) : (
              <span className="text-amber-400 font-medium">To Hit Budget</span>
            )
          }
        />

        {/* 4. Average Asking Price Remaining */}
        <MetricCard
          title="Avg Asking Price Remaining"
          value={formatCurrency(targets.requiredYield)}
          icon={Tag}
          colorClass="bg-slate-700"
          subValue={
            targets.requiredYield > (data.summary.average_ticket_price || 0) ? (
              <span className="text-red-400 font-bold text-xs flex items-center gap-1">
                <ArrowUpRight className="w-3 h-3" /> Above Current ATP
              </span>
            ) : (
              <span className="text-emerald-400 font-bold text-xs flex items-center gap-1">
                <ArrowDownRight className="w-3 h-3" /> Achievable
              </span>
            )
          }
        />
      </div>
    </div>
  );
};

export default EventKPIs;
