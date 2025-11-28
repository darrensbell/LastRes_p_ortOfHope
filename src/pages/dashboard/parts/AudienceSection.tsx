import React from 'react';
import SalesChannelChart from './SalesChannelChart';
import PriceBandChart from './PriceBandChart';
import BasketSizeChart from './BasketSizeChart';
import { ChannelData, PriceBandMetric, BasketSizeMetric } from '../../../types';

interface AudienceProps {
  channels: ChannelData[];
  priceBands: PriceBandMetric[];
  basketSizes: BasketSizeMetric[];
}

const AudienceSection: React.FC<AudienceProps> = ({ channels, priceBands, basketSizes }) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
       <div className="lg:col-span-1">
         <SalesChannelChart data={channels} />
       </div>
       <div className="lg:col-span-1">
         <PriceBandChart data={priceBands} />
       </div>
       <div className="lg:col-span-1">
         <BasketSizeChart data={basketSizes} />
       </div>
    </div>
  );
};

export default AudienceSection;