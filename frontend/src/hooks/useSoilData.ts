import useSWR from 'swr';
import { api, SoilDataResponse } from '@/lib/api';

export function useSoilData(deviceId: string) {
  const { data: latest, error: latestError, mutate: mutateLatest } = useSWR<SoilDataResponse>(
    `latest-${deviceId}`,
    () => api.getLatest(deviceId),
    {
      refreshInterval: 10000, // 10초마다 새로고침
      revalidateOnFocus: true,
    }
  );

  const isLoading = !latest && !latestError;
  const hasError = latestError;

  const refresh = () => {
    mutateLatest();
  };

  return {
    latest,
    isLoading,
    hasError,
    error: latestError,
    refresh,
  };
}
