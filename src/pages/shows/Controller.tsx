
import React, { useEffect, useState, useCallback } from 'react';
import ShowsView from './parts/ShowsView';
import { getAllShows } from '../../services/shows/getShows';
import { saveShow, deleteShow } from '../../services/shows/manageShows';
import { ShowDefinition } from '../../types';

const ShowsController: React.FC = () => {
  const [shows, setShows] = useState<ShowDefinition[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadShows = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAllShows();
      setShows(data.sort((a, b) => a.event_name.localeCompare(b.event_name)));
    } catch (error: any) {
      console.error("Failed to load shows", error);
      setError(error.message || "Failed to load shows");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadShows();
  }, [loadShows]);

  const handleSave = async (showData: Partial<ShowDefinition>) => {
    await saveShow(showData);
    // Refresh logic handled in View via wrapper but good to have here if needed
  };

  const handleDelete = async (showId: string) => {
    await deleteShow(showId);
  };

  return (
    <ShowsView 
      shows={shows} 
      loading={loading} 
      error={error}
      onRefresh={loadShows}
      onSave={handleSave}
      onDelete={handleDelete}
    />
  );
};

export default ShowsController;
