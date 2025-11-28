
import React, { useEffect } from 'react';
import * as RRD from 'react-router-dom';
import Header from '../../components/Layout/Header';
import Footer from '../../components/Layout/Footer';
import ForecastingChart from './ForecastingChart';
import { useForecasting } from './hooks/useForecasting';
import { ForecastingControls, EventSelector } from './components/ForecastingControls';
import MetadataPanel from './components/MetadataPanel';
import AiReasoningPanel from './components/AiReasoningPanel';
import { ForecastingEmptyState, ForecastingLoadingState } from './components/ForecastingStates';

const { useParams, useNavigate } = RRD as any;

const ForecastingDashboard: React.FC = () => {
  const { eventName } = useParams() as { eventName: string };
  const navigate = useNavigate();
  
  const {
    allEventNames,
    isLoadingShows,
    loading,
    forecastData,
    aiReasoning,
    targetRevenueInfo,
    metadata,
    setMetadata,
    showMetadataForm,
    setShowMetadataForm,
    runForecast,
    scenarioFactor,
    setScenarioFactor
  } = useForecasting(eventName);

  useEffect(() => {
    runForecast();
  }, [eventName, scenarioFactor]); 

  const handleEventChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
     if (e.target.value) navigate(`/ai-forecasting/${encodeURIComponent(e.target.value)}`);
  };

  const handleMetadataSave = (newMeta: any) => {
    setMetadata(newMeta);
    setShowMetadataForm(false);
    runForecast();
  };

  return (
    <div className="h-full flex flex-col bg-slate-950 font-sans">
      <Header 
        centerContent={
           <EventSelector 
             eventName={eventName}
             allEventNames={allEventNames}
             isLoading={isLoadingShows}
             onChange={handleEventChange}
           />
        } 
      />
      
      <main className="flex-1 overflow-y-auto p-6">
         <div className="max-w-[1600px] mx-auto">
            {!eventName ? <ForecastingEmptyState /> : (
               <div className="space-y-6">
                  <ForecastingControls 
                    eventName={eventName}
                    allEventNames={allEventNames}
                    isLoadingShows={isLoadingShows}
                    onEventChange={handleEventChange}
                    loading={loading}
                    onRunForecast={runForecast}
                    targetInfo={targetRevenueInfo}
                    metadata={metadata}
                    onOpenMetadata={() => setShowMetadataForm(true)}
                    scenarioFactor={scenarioFactor}
                    setScenarioFactor={setScenarioFactor}
                  />

                  {showMetadataForm && (
                     <MetadataPanel 
                        eventName={eventName}
                        currentMeta={metadata}
                        onSave={handleMetadataSave}
                     />
                  )}

                  {loading ? <ForecastingLoadingState /> : (
                     <>
                        <ForecastingChart data={forecastData} eventName={decodeURIComponent(eventName)} />
                        <AiReasoningPanel reasoning={aiReasoning} />
                     </>
                  )}
               </div>
            )}
         </div>
      </main>
      <Footer />
    </div>
  );
};

export default ForecastingDashboard;
