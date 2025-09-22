import { useState, useEffect } from 'react';
import { api, SoilHistoryResponse } from '@/lib/api';

export function useAllSoilData(range: string = '24h') {
  const [data, setData] = useState<SoilHistoryResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      setHasError(false);
      const response = await api.getAllReadings(range);
      setData(response);
    } catch (error) {
      console.error('Failed to fetch all soil data:', error);
      setHasError(true);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [range]);

  return {
    data,
    isLoading,
    hasError,
    refresh: fetchData,
  };
}
