
import React from 'react';
import EventSalesChart from './EventSalesChart';
import CumulativePacingChart from './CumulativePacingChart';
import WeeklyPacingChart from '../../dashboard/parts/WeeklyPacingChart';
import { EventDetailData } from '../../../types';

interface Props {
  data: EventDetailData;
}

const EventCharts: React.FC<Props> = ({ data }) => {
  return (
    <div className="mb-8 break-inside-avoid">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <EventSalesChart data={data.salesHistory} />
        </div>
        <div className="lg:col-span-1">
          {/* Passing both simple and stacked data. Component prefers stacked if available. */}
          <CumulativePacingChart 
             data={data.cumulative} 
             stackedData={data.cumulativeStacked}
          />
        </div>
        <div className="lg:col-span-1">
           <WeeklyPacingChart data={data.weeklyPacing} />
        </div>
      </div>
    </div>
  );
};

export default EventCharts;
