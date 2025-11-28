import { useState, useCallback } from 'react';
import { generateEventReport } from '../services/reporting/pdf-designer/generator';
import { EventDetailData } from '../types';

export const useEventPdf = (eventName: string, data: EventDetailData | null) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generatePdf = useCallback(async () => {
    if (!data) return;
    setLoading(true);
    setError(null);
    
    try {
      // Direct Data Generation - No AI, No Forecasting
      await generateEventReport(eventName, data);
      
    } catch (err: any) {
      console.error('PDF Generation Error:', err);
      setError(err.message || 'Failed to generate PDF');
    } finally {
      setLoading(false);
    }
  }, [eventName, data]);

  return { generatePdf, loadingPdf: loading, pdfError: error };
};