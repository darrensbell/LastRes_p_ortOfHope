import React from "react";
import DayOfWeekChart from "./DayOfWeekChart";
import BookingLeadTimeChart from "./BookingLeadTimeChart";
import HourlySalesChart from "./HourlySalesChart";
import {
  SubtotalByDateEvent,
  BookingLeadTime,
  HourlySalesMetric,
} from "../../../types";

interface OperationsProps {
  trends: SubtotalByDateEvent[];
  leadTimes: BookingLeadTime[];
  hourlySales: HourlySalesMetric[];
}

const OperationsSection: React.FC<OperationsProps> = ({
  trends,
  leadTimes,
  hourlySales,
}) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
      <div className="lg:col-span-1">
        <DayOfWeekChart data={trends} />
      </div>
      <div className="lg:col-span-1">
        <BookingLeadTimeChart data={leadTimes} />
      </div>
      <div className="lg:col-span-1">
        <HourlySalesChart data={hourlySales} />
      </div>
    </div>
  );
};

export default OperationsSection;
