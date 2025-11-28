import React from "react";
import LastWeekPerformanceTable from "../../dashboard/parts/LastWeekPerformanceTable";
import { EventDetailData } from "../../../types";

interface Props {
  data: EventDetailData;
}

const EventTables: React.FC<Props> = ({ data }) => {
  return (
    <div className="mb-8 break-inside-avoid">
      {/* 
          Using LastWeekPerformanceTable which auto-sizes height.
          Container ensures no extra whitespace below.
       */}
      <LastWeekPerformanceTable
        data={data.salesHistory}
        title="Recent Performance (Last 7 Active Days)"
      />
    </div>
  );
};

export default EventTables;
