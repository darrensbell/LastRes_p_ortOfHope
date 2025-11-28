import React from "react";
import TopEventsChart from "./TopEventsChart";
import WeeklyPacingChart from "./WeeklyPacingChart";
import EventYieldScatter from "./EventYieldScatter";
import ParetoRevenueChart from "./ParetoRevenueChart";
import {
  EventSummary,
  WeeklyPacingMetric,
  YieldScatterPoint,
  ParetoMetric,
} from "../../../types";

interface EventsProps {
  summary: EventSummary[];
  weeklyPacing: WeeklyPacingMetric[];
  yieldScatter: YieldScatterPoint[];
  pareto: ParetoMetric[];
}

const EventsSection: React.FC<EventsProps> = ({
  summary,
  weeklyPacing,
  yieldScatter,
  pareto,
}) => {
  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2">
          <TopEventsChart data={summary} />
        </div>
        <div className="lg:col-span-1">
          <WeeklyPacingChart data={weeklyPacing} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="lg:col-span-1">
          <EventYieldScatter data={yieldScatter} />
        </div>
        <div className="lg:col-span-1">
          <ParetoRevenueChart data={pareto} />
        </div>
      </div>
    </>
  );
};

export default EventsSection;
