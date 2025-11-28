import React, { useEffect, useState, useCallback } from "react";
import Header from "../../components/Layout/Header";
import Footer from "../../components/Layout/Footer";
import WelcomeHero from "./parts/WelcomeHero";
import EventGrid from "./parts/EventGrid";
import EventCard from "./parts/EventCard";
import ArchivePromptModal from "../../components/Modals/ArchivePromptModal";

import {
  getEventSummaries,
  getSalesTrends,
} from "../../services/sales/getDashboardMetrics";
import { getAllShows } from "../../services/shows/getShows";
import { toggleEventFavorite } from "../../services/home/homeService";
import {
  getArchivableShows,
  archiveEvent,
  snoozeArchiveEvent,
} from "../../services/shows/archiveService";
import { EventSummary, ShowDefinition, SubtotalByDateEvent } from "../../types";
import { requestCache } from "../../services/requestCache";

const HomeController: React.FC = () => {
  const [summaries, setSummaries] = useState<EventSummary[]>([]);
  const [shows, setShows] = useState<ShowDefinition[]>([]);
  const [trends, setTrends] = useState<SubtotalByDateEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Archive State
  const [archiveCandidate, setArchiveCandidate] =
    useState<ShowDefinition | null>(null);
  const [isArchiving, setIsArchiving] = useState(false);

  const loadData = useCallback(async () => {
    try {
      // Calculate start date for sparklines
      // 90 days to ensure charts render for shows with less recent activity
      const date = new Date();
      date.setDate(date.getDate() - 90);
      const startDate = date.toISOString().split("T")[0];

      const [sData, shData, tData] = await Promise.all([
        getEventSummaries(),
        getAllShows(),
        getSalesTrends(startDate),
      ]);

      setSummaries(sData);
      setShows(shData);
      setTrends(tData);

      // Check for archives
      const candidates = await getArchivableShows(shData);
      if (candidates.length > 0) {
        setArchiveCandidate(candidates[0]); // Show first one found
      }
    } catch (e) {
      console.error("Home load failed", e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Wrapper to clear cache when data update is triggered (e.g. by CSV Ingestion)
  const handleDataUpdate = useCallback(() => {
    requestCache.clear();
    loadData();
  }, [loadData]);

  // Listen for Global Data Updates (e.g. from Sidebar CSV Import)
  useEffect(() => {
    const onGlobalRefresh = () => handleDataUpdate();
    window.addEventListener("sales-data-updated", onGlobalRefresh);
    return () =>
      window.removeEventListener("sales-data-updated", onGlobalRefresh);
  }, [handleDataUpdate]);

  const handlePin = async (eventName: string, currentStatus: boolean) => {
    try {
      await toggleEventFavorite(eventName, !currentStatus);
      loadData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleArchiveConfirm = async () => {
    if (!archiveCandidate) return;
    setIsArchiving(true);
    try {
      await archiveEvent(archiveCandidate.event_name);
      setArchiveCandidate(null);
      // Clear cache to ensure archived show disappears immediately
      requestCache.clear();
      loadData();
    } catch (e) {
      console.error("Archive failed", e);
      alert("Failed to archive show. Please check database permissions.");
    } finally {
      setIsArchiving(false);
    }
  };

  const handleArchiveSnooze = async () => {
    if (!archiveCandidate) return;
    try {
      await snoozeArchiveEvent(archiveCandidate.event_name);
      setArchiveCandidate(null);
    } catch (e) {
      console.error(e);
    }
  };

  // Filter out archived shows
  const archivedEventNames = shows
    .filter((s) => s.is_archived)
    .map((s) => s.event_name);

  // Filter summaries for Grid
  const visibleSummaries = summaries.filter(
    (s) => !archivedEventNames.includes(s.event_name || ""),
  );

  // Calculate Yesterday's stats (Today - 1) - ONLY for Active Shows
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split("T")[0];

  const activeTrends = trends.filter(
    (t) => !archivedEventNames.includes(t.event_name || ""),
  );
  const yesterdayMetrics = activeTrends.filter(
    (t) => t.transaction_date === yesterdayStr,
  );

  const yesterdayRev = yesterdayMetrics.reduce(
    (a, b) => a + Number(b.total_gross_value),
    0,
  );
  const yesterdayTix = yesterdayMetrics.reduce(
    (a, b) => a + Number(b.total_tickets_sold),
    0,
  );

  // Calculate Total Cumulative Stats for Active Shows
  const totalCumulativeRev = visibleSummaries.reduce(
    (acc, s) => acc + (Number(s.total_gross_value) || 0),
    0,
  );
  const totalCumulativeTix = visibleSummaries.reduce(
    (acc, s) => acc + (Number(s.total_tickets_sold) || 0),
    0,
  );

  // Helper to filter trends for specific event (for sparklines)
  const getEventTrend = (eventName: string) =>
    trends.filter((t) => t.event_name === eventName);

  return (
    <div className="h-full flex flex-col bg-slate-950 font-sans overflow-hidden">
      <Header onDataUpdate={handleDataUpdate} />

      <main className="flex-1 overflow-y-auto scroll-smooth p-6">
        <div className="max-w-[1600px] mx-auto">
          <WelcomeHero
            yesterdayRevenue={yesterdayRev}
            yesterdayTickets={yesterdayTix}
            totalRevenue={totalCumulativeRev}
            totalTickets={totalCumulativeTix}
            eventCount={visibleSummaries.length}
          />

          <div className="mb-6 flex justify-between items-end">
            <h2 className="text-2xl font-black text-white">
              Active Productions
            </h2>
            <div className="text-sm text-slate-500">
              Sorted by Priority & Revenue
            </div>
          </div>

          <EventGrid>
            {visibleSummaries.map((event) => {
              const eventName = event.event_name || "";

              // Find all show definitions for this event (e.g. Matinee, Evening)
              const eventShows = shows.filter(
                (s) => s.event_name === eventName,
              );

              // Aggregate targets from all performances so the progress bar reflects the TOTAL budget
              const totalRevenueTarget = eventShows.reduce(
                (sum, s) => sum + (Number(s.revenue_target) || 0),
                0,
              );

              // Use the first show definition for metadata like venue and favorite status
              const primaryShowDef = eventShows[0];

              // Construct a display definition that includes the aggregated target
              const displayDef = primaryShowDef
                ? {
                    ...primaryShowDef,
                    revenue_target: totalRevenueTarget,
                  }
                : undefined;

              return (
                <EventCard
                  key={eventName}
                  summary={event}
                  showDef={displayDef}
                  trendData={getEventTrend(eventName)}
                  onPin={() => handlePin(eventName, !!displayDef?.is_favorite)}
                />
              );
            })}
          </EventGrid>
        </div>
      </main>

      <Footer />

      <ArchivePromptModal
        isOpen={!!archiveCandidate}
        show={archiveCandidate}
        onClose={() => setArchiveCandidate(null)}
        onConfirm={handleArchiveConfirm}
        onSnooze={handleArchiveSnooze}
        isProcessing={isArchiving}
      />
    </div>
  );
};

export default HomeController;
