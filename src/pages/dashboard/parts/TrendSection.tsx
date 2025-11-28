import React from "react";
import SalesTrendChart from "./SalesTrendChart";
import SalesVelocityGauge from "./SalesVelocityGauge";
import LastWeekPerformanceTable from "./LastWeekPerformanceTable";
import { SubtotalByDateEvent, SalesVelocityMetric } from "../../../types";

interface TrendProps {
  trends: SubtotalByDateEvent[];
  salesVelocity: SalesVelocityMetric;
}

const TrendSection: React.FC<TrendProps> = ({ trends, salesVelocity }) => {
  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2">
          <SalesTrendChart data={trends} />
        </div>
        <div className="lg:col-span-1">
          <SalesVelocityGauge data={salesVelocity} />
        </div>
      </div>

      <div className="mb-8">
        <LastWeekPerformanceTable data={trends} />
      </div>
    </>
  );
};

export default TrendSection;
