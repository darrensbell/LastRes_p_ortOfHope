import React, { useRef, useState, useEffect } from "react";
import * as RRD from "react-router-dom";
import { Last7DaysSales } from "../../../types";
import { formatCurrency } from "../../../utils/currency";
import { formatDateTime } from "../../../utils/dateUtils";
import GlassCard from "../../../components/UI/GlassCard";
import { useVirtual } from "../../../hooks/useVirtual";

// Fix for environment where react-router-dom types are missing or mismatched
const { Link } = RRD as any;

interface Props {
  data: Last7DaysSales[];
}

const RecentTransactionsTable: React.FC<Props> = ({ data }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerHeight, setContainerHeight] = useState(400);

  useEffect(() => {
    if (containerRef.current) {
      setContainerHeight(containerRef.current.clientHeight);
    }
  }, []);

  const ROW_HEIGHT = 52;

  const { totalHeight, visibleItems, onScroll } = useVirtual({
    itemsCount: data.length,
    itemHeight: ROW_HEIGHT,
    containerHeight,
    overscan: 5,
  });

  return (
    <GlassCard className="h-[500px] flex flex-col relative overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-white/5 flex justify-between items-center bg-slate-800/80 backdrop-blur-md flex-none z-20">
        <h3 className="font-bold text-slate-200 text-sm">Live Feed</h3>
        <span className="text-[10px] font-bold text-slate-500 bg-slate-800 px-2 py-1 rounded-full border border-white/5">
          {data.length} TXNS
        </span>
      </div>

      {/* FIX-010: Sticky Column Headers */}
      <div className="sticky top-0 z-20 bg-slate-900/90 backdrop-blur-sm border-b border-white/5 text-[10px] font-bold text-slate-500 uppercase tracking-wider grid grid-cols-12 px-6 py-3">
        <div className="col-span-5">Event</div>
        <div className="col-span-3">Date & Time</div>
        <div className="col-span-2 text-right">Qty</div>
        <div className="col-span-2 text-right">Value</div>
      </div>

      {/* Virtualized Body */}
      <div
        ref={containerRef}
        className="overflow-y-auto flex-1 relative"
        onScroll={onScroll}
      >
        <div style={{ height: `${totalHeight}px`, position: "relative" }}>
          {visibleItems.map(({ index, offsetTop }) => {
            const item = data[index];
            if (!item) return null;

            return (
              <div
                key={`${item.id}-${index}`}
                className="absolute left-0 right-0 grid grid-cols-12 px-6 items-center hover:bg-white/5 transition-colors border-b border-white/5 group"
                style={{ top: offsetTop, height: ROW_HEIGHT }}
              >
                <div className="col-span-5 truncate pr-4 font-medium text-slate-300">
                  {item.event_name ? (
                    <Link
                      to={`/event/${encodeURIComponent(item.event_name)}`}
                      className="text-indigo-300 group-hover:text-white transition-colors"
                    >
                      {item.event_name}
                    </Link>
                  ) : (
                    "Unknown"
                  )}
                </div>
                <div className="col-span-3 text-slate-500 text-xs font-mono">
                  {item.transaction_completed_date_time
                    ? new Date(
                        item.transaction_completed_date_time,
                      ).toLocaleDateString(undefined, {
                        day: "numeric",
                        month: "short",
                      })
                    : "-"}
                  <span className="ml-2 opacity-50">
                    {item.transaction_completed_date_time
                      ? new Date(
                          item.transaction_completed_date_time,
                        ).toLocaleTimeString(undefined, {
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : ""}
                  </span>
                </div>
                <div className="col-span-2 text-right text-slate-400 font-mono text-xs">
                  {item.sold_tickets}
                </div>
                <div className="col-span-2 text-right font-bold text-emerald-400 font-mono text-xs">
                  {formatCurrency(item.sold_gross_value)}
                </div>
              </div>
            );
          })}

          {/* FIX-015: Empty State */}
          {data.length === 0 && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500">
              <p className="text-sm font-medium">
                No transactions recorded recently.
              </p>
            </div>
          )}
        </div>
      </div>
    </GlassCard>
  );
};

export default RecentTransactionsTable;
