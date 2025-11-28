import React from "react";
import { DashboardData } from "../../../types";
import { Ticket, PoundSterling, Layers } from "lucide-react";

// Components
import MetricCard from "../../../components/Cards/MetricCard";
import SmartInsight from "../parts/SmartInsight";
import SalesTrendChart from "../parts/SalesTrendChart";
import SalesVelocityGauge from "../parts/SalesVelocityGauge";
import TopEventsChart from "../parts/TopEventsChart";
import WeeklyPacingChart from "../parts/WeeklyPacingChart";
import EventYieldScatter from "../parts/EventYieldScatter";
import ParetoRevenueChart from "../parts/ParetoRevenueChart";
import SalesChannelChart from "../parts/SalesChannelChart";
import PriceBandChart from "../parts/PriceBandChart";
import BasketSizeChart from "../parts/BasketSizeChart";
import DayOfWeekChart from "../parts/DayOfWeekChart";
import BookingLeadTimeChart from "../parts/BookingLeadTimeChart";
import HourlySalesChart from "../parts/HourlySalesChart";
import LastWeekPerformanceTable from "../parts/LastWeekPerformanceTable";
import RecentTransactionsTable from "../parts/RecentTransactionsTable";
import RedFlagInbox from "../parts/RedFlagInbox";
import TheNut from "../parts/TheNut";
import PortfolioHeatmap from "../parts/PortfolioHeatmap";
import { formatNumber, formatCurrency } from "../../../utils/currency";
import { OccupancyBar } from "../parts/OverviewSection";

interface WidgetProps {
  data: DashboardData | null;
  meta?: any;
}

export interface WidgetDefinition {
  id: string;
  name: string;
  colSpan: "full" | "2" | "1";
  component: React.FC<WidgetProps>;
}

const SafeRender: React.FC<{ data: any; children: React.ReactNode }> = ({
  data,
  children,
}) => {
  if (!data) return null;
  return <>{children}</>;
};

export const WIDGET_REGISTRY: Record<string, WidgetDefinition> = {
  // --- KPI CARDS ---
  smart_insight: {
    id: "smart_insight",
    name: "AI Smart Insight",
    colSpan: "full",
    component: ({ meta }) => (
      <SmartInsight insight={meta?.aiInsight} loading={meta?.loadingAi} />
    ),
  },

  card_revenue: {
    id: "card_revenue",
    name: "Revenue KPI",
    colSpan: "1",
    component: ({ data }) => (
      <SafeRender data={data}>
        <MetricCard
          title="PERIOD REVENUE"
          value={formatCurrency(
            data
              ? data.trends.reduce(
                  (acc, curr) => acc + (Number(curr.total_gross_value) || 0),
                  0,
                )
              : 0,
          )}
          icon={PoundSterling}
          colorClass="bg-indigo-600"
          subValue="GROSS SALES"
          trend={data!.metrics.revenueChange >= 0 ? "up" : "down"}
          trendValue={`${Math.abs(data!.metrics.revenueChange)}% vs prev`}
          status={data!.metrics.revenueChange >= 0 ? "good" : "bad"}
        />
      </SafeRender>
    ),
  },

  card_tickets: {
    id: "card_tickets",
    name: "Tickets KPI",
    colSpan: "1",
    component: ({ data }) => (
      <SafeRender data={data}>
        <MetricCard
          title="TICKETS SOLD"
          value={formatNumber(
            data
              ? data.trends.reduce(
                  (acc, curr) => acc + (Number(curr.total_tickets_sold) || 0),
                  0,
                )
              : 0,
          )}
          icon={Ticket}
          colorClass="bg-emerald-500"
          subValue="ADMISSIONS"
          trend={data!.metrics.ticketsChange >= 0 ? "up" : "down"}
          trendValue={`${Math.abs(data!.metrics.ticketsChange)}% vs prev`}
          status={data!.metrics.ticketsChange >= 0 ? "good" : "neutral"}
        />
      </SafeRender>
    ),
  },

  card_occupancy: {
    id: "card_occupancy",
    name: "Occupancy KPI",
    colSpan: "1",
    component: ({ data }) => (
      <SafeRender data={data}>
        <MetricCard
          title="GLOBAL OCCUPANCY"
          value={`${data!.metrics.globalOccupancy}%`}
          icon={Layers}
          colorClass="bg-blue-500"
          subValue={
            <OccupancyBar
              percent={data!.metrics.globalOccupancy}
              sold={data!.metrics.occupancySold}
              capacity={data!.metrics.occupancyCapacity}
            />
          }
          status={data!.metrics.globalOccupancy < 50 ? "bad" : "good"}
        />
      </SafeRender>
    ),
  },

  // --- NEW WIDGETS ---
  widget_nut: {
    id: "widget_nut",
    name: "The Nut (Recoupment)",
    colSpan: "1",
    component: ({ data }) => (
      <SafeRender data={data}>
        <TheNut
          revenue={data!.trends.reduce(
            (acc, curr) => acc + (Number(curr.total_gross_value) || 0),
            0,
          )}
          target={5000000}
        />
      </SafeRender>
    ),
  },

  widget_heatmap: {
    id: "widget_heatmap",
    name: "Portfolio Heatmap",
    colSpan: "1",
    component: ({ data }) => (
      <SafeRender data={data}>
        <PortfolioHeatmap data={data!.summary} />
      </SafeRender>
    ),
  },

  inbox_red_flag: {
    id: "inbox_red_flag",
    name: "Red Flag Inbox",
    colSpan: "1",
    component: ({ data }) => (
      <SafeRender data={data}>
        <RedFlagInbox data={data} />
      </SafeRender>
    ),
  },

  // --- CHARTS ---
  chart_sales_trend: {
    id: "chart_sales_trend",
    name: "Sales Trend Chart",
    colSpan: "2",
    component: ({ data }) => (
      <SafeRender data={data}>
        <SalesTrendChart data={data!.trends} />
      </SafeRender>
    ),
  },
  gauge_velocity: {
    id: "gauge_velocity",
    name: "Sales Velocity",
    colSpan: "1",
    component: ({ data }) => (
      <SafeRender data={data}>
        <SalesVelocityGauge data={data!.salesVelocity} />
      </SafeRender>
    ),
  },
  chart_top_events: {
    id: "chart_top_events",
    name: "Top 5 Events",
    colSpan: "2",
    component: ({ data }) => (
      <SafeRender data={data}>
        <TopEventsChart data={data!.summary} />
      </SafeRender>
    ),
  },
  chart_weekly_pacing: {
    id: "chart_weekly_pacing",
    name: "Weekly Pacing",
    colSpan: "1",
    component: ({ data }) => (
      <SafeRender data={data}>
        <WeeklyPacingChart data={data!.weeklyPacing} />
      </SafeRender>
    ),
  },
  chart_yield_scatter: {
    id: "chart_yield_scatter",
    name: "Yield Scatter",
    colSpan: "1",
    component: ({ data }) => (
      <SafeRender data={data}>
        <EventYieldScatter data={data!.yieldScatter} />
      </SafeRender>
    ),
  },
  chart_pareto: {
    id: "chart_pareto",
    name: "Pareto Curve",
    colSpan: "1",
    component: ({ data }) => (
      <SafeRender data={data}>
        <ParetoRevenueChart data={data!.pareto} />
      </SafeRender>
    ),
  },
  chart_channels: {
    id: "chart_channels",
    name: "Sales Channels",
    colSpan: "1",
    component: ({ data }) => (
      <SafeRender data={data}>
        <SalesChannelChart data={data!.channels} />
      </SafeRender>
    ),
  },
  chart_price_bands: {
    id: "chart_price_bands",
    name: "Price Bands",
    colSpan: "1",
    component: ({ data }) => (
      <SafeRender data={data}>
        <PriceBandChart data={data!.priceBands} />
      </SafeRender>
    ),
  },
  chart_basket_size: {
    id: "chart_basket_size",
    name: "Basket Size",
    colSpan: "1",
    component: ({ data }) => (
      <SafeRender data={data}>
        <BasketSizeChart data={data!.basketSizes} />
      </SafeRender>
    ),
  },
  chart_day_of_week: {
    id: "chart_day_of_week",
    name: "Day of Week Heatmap",
    colSpan: "1",
    component: ({ data }) => (
      <SafeRender data={data}>
        <DayOfWeekChart data={data!.trends} />
      </SafeRender>
    ),
  },
  chart_lead_time: {
    id: "chart_lead_time",
    name: "Booking Lead Time",
    colSpan: "1",
    component: ({ data }) => (
      <SafeRender data={data}>
        <BookingLeadTimeChart data={data!.leadTimes} />
      </SafeRender>
    ),
  },
  chart_hourly: {
    id: "chart_hourly",
    name: "Hourly Heatmap",
    colSpan: "1",
    component: ({ data }) => (
      <SafeRender data={data}>
        <HourlySalesChart data={data!.hourlySales} />
      </SafeRender>
    ),
  },
  table_recent_performance: {
    id: "table_recent_performance",
    name: "Last 7 Days Table",
    colSpan: "full",
    component: ({ data }) => (
      <SafeRender data={data}>
        <LastWeekPerformanceTable data={data!.trends} />
      </SafeRender>
    ),
  },
  table_transactions: {
    id: "table_transactions",
    name: "Recent Transactions",
    colSpan: "full",
    component: ({ data }) => (
      <SafeRender data={data}>
        <RecentTransactionsTable data={data!.recentSales} />
      </SafeRender>
    ),
  },
};
