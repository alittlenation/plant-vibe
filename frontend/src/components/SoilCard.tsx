'use client';

import { useState } from 'react';
import { useSoilData } from '@/hooks/useSoilData';
import { formatTime, getMoistureStatus } from '@/lib/utils';
import ChartModal from './ChartModal';

interface SoilCardProps {
  deviceId: string;
  name: string;
}

export default function SoilCard({ deviceId, name }: SoilCardProps) {
  const { latest, isLoading, hasError, refresh } = useSoilData(deviceId);
  const [isChartOpen, setIsChartOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6 animate-pulse">
        <div className="h-4 bg-gray-200 rounded w-1/3 mb-2"></div>
        <div className="h-8 bg-gray-200 rounded w-1/2 mb-4"></div>
        <div className="h-4 bg-gray-200 rounded w-1/4"></div>
      </div>
    );
  }

  if (hasError) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-red-500">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">{name}</h3>
        <p className="text-red-600 mb-4">데이터를 불러올 수 없습니다</p>
        <button
          onClick={refresh}
          className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
        >
          다시 시도
        </button>
      </div>
    );
  }

  if (!latest) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-2">{name}</h3>
        <p className="text-gray-500">데이터가 없습니다</p>
      </div>
    );
  }

  const status = getMoistureStatus(latest.value);

  return (
    <>
      <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
        <div className="flex justify-between items-start mb-4">
          <h3 className="text-lg font-semibold text-gray-800">{name}</h3>
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${status.color} ${status.bgColor}`}>
            {status.status}
          </span>
        </div>

        <div className="mb-6">
          <div className="text-3xl font-bold text-gray-900 mb-1">
            {latest.value}%
          </div>
          <div className="text-sm text-gray-500">
            마지막 업데이트: {formatTime(latest.ts)}
          </div>
        </div>

        <div className="space-y-2">
          <button
            onClick={() => setIsChartOpen(true)}
            className="w-full px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 transition-colors text-sm font-medium"
          >
            📊 습도 추이
          </button>
          <button
            onClick={refresh}
            className="w-full px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors text-sm"
          >
            새로고침
          </button>
        </div>
      </div>

      <ChartModal
        isOpen={isChartOpen}
        onClose={() => setIsChartOpen(false)}
        deviceId={deviceId}
        deviceName={name}
      />
    </>
  );
}
