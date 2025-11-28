import { useState, useCallback } from 'react';

interface UsePrintResult {
  handlePrint: () => void;
  printError: string | null;
}

export const usePrint = (documentTitlePrefix: string): UsePrintResult => {
  const [printError, setPrintError] = useState<string | null>(null);

  const handlePrint = useCallback(() => {
    setPrintError(null);
    try {
      // 1. Check support
      if (typeof window === 'undefined' || typeof window.print !== 'function') {
        throw new Error('Printing is not supported by this browser.');
      }

      // 2. Set title for filename
      const originalTitle = document.title;
      const timestamp = new Date().toISOString().split('T')[0];
      // Sanitize filename safe string
      const safePrefix = documentTitlePrefix.replace(/[^a-z0-9-_]/gi, '_');
      document.title = `${safePrefix}_${timestamp}`;

      // 3. Trigger print
      // Note: window.print() is blocking in many browsers but we allow it to execute directly
      // to satisfy user gesture requirements.
      window.print();

      // 4. Cleanup (delayed slightly to ensure browser captures the temporary title for the PDF name)
      setTimeout(() => {
        document.title = originalTitle;
      }, 500);

    } catch (err: any) {
      console.error('Print failed:', err);
      setPrintError(err.message || 'An error occurred while trying to print.');
    }
  }, [documentTitlePrefix]);

  return { handlePrint, printError };
};
