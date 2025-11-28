import React, { useState } from "react";
import Header from "../../../components/Layout/Header";
import Footer from "../../../components/Layout/Footer";
import ShowModal from "../modals/ShowModal";
import { ShowDefinition } from "../../../types";
import { unarchiveEvent } from "../../../services/shows/archiveService";
import { useDebounce } from "../../../hooks/useDebounce";

// Imported Sub-components
import ShowsHeaderControls from "./ShowsHeaderControls";
import {
  SuccessBanner,
  SaveErrorModal,
  PageErrorBanner,
} from "./ShowsStateDisplays";
import ShowsTable from "./ShowsTable";

interface Props {
  shows: ShowDefinition[];
  loading: boolean;
  error?: string | null;
  onRefresh: () => void;
  onSave: (show: Partial<ShowDefinition>) => Promise<void>;
  onDelete: (showId: string) => Promise<void>;
}

const ShowsView: React.FC<Props> = ({
  shows,
  loading,
  error,
  onRefresh,
  onSave,
  onDelete,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearch = useDebounce(searchTerm, 300);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingShow, setEditingShow] = useState<ShowDefinition | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [showArchived, setShowArchived] = useState(false);

  // Filter Logic
  const filteredShows = shows
    .filter((s) => !!s.is_archived === showArchived)
    .filter(
      (s) =>
        s.event_name.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        s.venue_name.toLowerCase().includes(debouncedSearch.toLowerCase()),
    );

  // Actions
  const handleEdit = (show: ShowDefinition) => {
    setEditingShow(show);
    setIsModalOpen(true);
    setSaveError(null);
  };

  const handleAddNew = () => {
    setEditingShow(null);
    setIsModalOpen(true);
    setSaveError(null);
  };

  const showSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  const handleSaveWrapper = async (data: Partial<ShowDefinition>) => {
    setIsSaving(true);
    setSaveError(null);
    try {
      await onSave(data);
      setIsModalOpen(false);
      onRefresh();
      showSuccess("Show saved successfully");
    } catch (error: any) {
      console.error(error);
      if (error?.code === "23505") {
        setSaveError(
          "Update blocked by RLS. Please run the SQL Policy for 'UPDATE' on 'shows'.",
        );
      } else if (error?.code === "42501") {
        setSaveError("Permission denied. RLS is blocking this action.");
      } else {
        setSaveError(error.message || "Failed to save show.");
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteWrapper = async (showId: string, name: string) => {
    if (
      window.confirm(
        `Are you sure you want to delete "${name}"? This cannot be undone.`,
      )
    ) {
      try {
        await onDelete(showId);
        onRefresh();
        showSuccess("Show deleted successfully");
      } catch (error: any) {
        console.error(error);
        alert(`Failed to delete show: ${error.message || "Unknown error"}`);
      }
    }
  };

  const handleUnarchive = async (eventName: string) => {
    if (window.confirm(`Restore "${eventName}" to active status?`)) {
      try {
        await unarchiveEvent(eventName);
        onRefresh();
        showSuccess("Show restored successfully");
      } catch (error: any) {
        console.error(error);
        alert("Failed to restore show");
      }
    }
  };

  return (
    <div className="h-full flex flex-col bg-slate-950 font-sans relative">
      {/* Header & Controls */}
      {(() => {
        const { CenterContent, RightActions } = ShowsHeaderControls({
          searchTerm,
          onSearchChange: setSearchTerm,
          showArchived,
          onToggleArchived: () => setShowArchived(!showArchived),
          onAddNew: handleAddNew,
        });
        return (
          <Header centerContent={CenterContent} rightActions={RightActions} />
        );
      })()}

      <SuccessBanner msg={successMsg} />

      <SaveErrorModal
        error={saveError}
        isOpen={isModalOpen}
        onClose={() => setSaveError(null)}
      />

      <main className="flex-1 overflow-y-auto p-6">
        <div className="max-w-[1600px] mx-auto">
          <div className="mb-6 flex justify-between items-end">
            <div>
              <h1 className="text-2xl font-black text-white tracking-tight">
                Show Management
              </h1>
              <p className="text-slate-400 mt-1">
                {showArchived
                  ? "Viewing archived productions."
                  : "Configure active events, venues, and performance targets."}
              </p>
            </div>
          </div>

          <PageErrorBanner error={error || null} />

          {loading ? (
            <div className="text-center py-20 text-slate-500 animate-pulse">
              Loading show registry...
            </div>
          ) : (
            <ShowsTable
              shows={filteredShows}
              error={error}
              onUnarchive={handleUnarchive}
              onEdit={handleEdit}
              onDelete={handleDeleteWrapper}
            />
          )}
        </div>
      </main>

      <Footer />

      <ShowModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSaveError(null);
        }}
        showToEdit={editingShow}
        onSave={handleSaveWrapper}
        isSaving={isSaving}
      />
    </div>
  );
};

export default ShowsView;
