import React from "react";
import DashboardView from "./parts/DashboardView";
import { useDashboardData } from "./hooks/useDashboardData";
import ShowOnboardingModal from "../../components/Modals/ShowOnboardingModal";

const DashboardController: React.FC = () => {
  const {
    data,
    state,
    error,
    timeRange,
    setTimeRange,
    aiInsight,
    loadingAi,
    isRefreshing,
    handleRefresh,
    loadData,
    ghostShows,
    showOnboarding,
    setShowOnboarding,
    setGhostShows,
  } = useDashboardData();

  const handleOnboardingComplete = () => {
    setShowOnboarding(false);
    setGhostShows([]);
    handleRefresh();
  };

  return (
    <>
      <DashboardView
        data={data}
        state={state}
        error={error}
        timeRange={timeRange}
        onTimeRangeChange={setTimeRange}
        onRetry={() => loadData(false)}
        onRefresh={handleRefresh}
        aiInsight={aiInsight}
        loadingAi={loadingAi}
        isRefreshing={isRefreshing}
      />

      <ShowOnboardingModal
        isOpen={showOnboarding}
        onClose={() => setShowOnboarding(false)}
        missingItems={ghostShows}
        onComplete={handleOnboardingComplete}
      />
    </>
  );
};

export default DashboardController;