import React, { useState, useEffect } from "react";
import Header from "../../../components/Layout/Header";
import Footer from "../../../components/Layout/Footer";
import { DashboardError } from "./DashboardStates";
import {
  DashboardCenterControls,
  DashboardRightActions,
} from "./DashboardHeaderControls";
import DashboardGridLayout from "../layout/DashboardGridLayout";
import {
  DashboardErrorLog,
  DashboardRefreshIndicator,
} from "./DashboardComponents";
import { usePrint } from "../../../hooks/usePrint";
import { DashboardData, FetchState, DashboardTimeRange } from "../../../types";

interface Props {
  data: DashboardData | null;
  state: FetchState;
  error: string | null;
  timeRange: DashboardTimeRange;
  onTimeRangeChange: (range: DashboardTimeRange) => void;
  onRetry: () => void;
  onRefresh: () => void;
  aiInsight: string | null;
  loadingAi: boolean;
  isRefreshing: boolean;
}

const DashboardView: React.FC<Props> = ({
  data,
  state,
  error,
  timeRange,
  onTimeRangeChange,
  onRetry,
  onRefresh,
  aiInsight,
  loadingAi,
  isRefreshing,
}) => {
  const [errorLogs, setErrorLogs] = useState<{ id: string; msg: string }[]>([]);
  const { handlePrint, printError } = usePrint("Sales_Dashboard_Report");
  const [isEditingLayout, setIsEditingLayout] = useState(false);

  useEffect(() => {
    if (printError) {
      setErrorLogs((prev) => [
        ...prev,
        {
          id: Math.random().toString(36).substring(2, 9),
          msg: `Print failed: ${printError}`,
        },
      ]);
    }
  }, [printError]);

  if (state === FetchState.ERROR)
    return <DashboardError error={error} onRetry={onRetry} />;

  return (
    <div className="h-full flex flex-col bg-slate-950 overflow-hidden font-sans relative">
      <Header
        centerContent={
          <DashboardCenterControls
            allEventNames={data ? data.allEventNames : []}
            timeRange={timeRange}
            onTimeRangeChange={onTimeRangeChange}
          />
        }
        rightActions={
          <DashboardRightActions
            onPrint={handlePrint}
            onEditLayout={() => setIsEditingLayout(!isEditingLayout)}
            isEditingLayout={isEditingLayout}
          />
        }
        onDataUpdate={onRefresh}
      />

      <DashboardRefreshIndicator visible={isRefreshing} />

      <main className="flex-1 overflow-y-auto scroll-smooth">
        <div className="max-w-[1600px] w-full mx-auto px-4 py-6 md:px-6 md:py-8">
          <div className="hidden print:block mb-4">
            <h1 className="text-3xl font-bold text-black">
              Sales Performance Report
            </h1>
            <p className="text-sm text-gray-600">
              Generated on {new Date().toLocaleDateString()} • TheatreTRACK®
            </p>
          </div>

          <DashboardErrorLog
            logs={errorLogs}
            onRemove={(id) =>
              setErrorLogs((prev) => prev.filter((e) => e.id !== id))
            }
          />

          <DashboardGridLayout
            data={data}
            aiInsight={aiInsight}
            loadingAi={loadingAi}
            showSkeletons={state === FetchState.LOADING || !data}
            isEditingLayout={isEditingLayout}
            onExitEditMode={() => setIsEditingLayout(false)}
          />
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default DashboardView;
