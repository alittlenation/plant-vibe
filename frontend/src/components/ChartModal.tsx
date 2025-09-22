'use client';

import { useEffect, useState } from 'react';
import ReactECharts from 'echarts-for-react';
import { api, SoilHistoryResponse } from '@/lib/api';
import { formatDateTime } from '@/lib/utils';

interface ChartModalProps {
  isOpen: boolean;
  onClose: () => void;
  deviceId: string;
  deviceName: string;
  allData?: SoilHistoryResponse;
}

export default function ChartModal({ isOpen, onClose, deviceId, deviceName, allData }: ChartModalProps) {
  const [history, setHistory] = useState<SoilHistoryResponse | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (allData) {
        setHistory(allData);
      } else if (deviceId) {
        fetchHistory();
      }
    }
  }, [isOpen, deviceId, allData]);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const data = await api.getHistory(deviceId, '24h');
      setHistory(data);
    } catch (error) {
      console.error('Failed to fetch history:', error);
    } finally {
      setLoading(false);
    }
  };

  const getChartOption = () => {
    if (!history || !history.points.length) {
      return {
        title: {
          text: '데이터가 없습니다',
          left: 'center',
          top: 'middle',
          textStyle: {
            color: '#666',
            fontSize: 16
          }
        }
      };
    }

    // 시간 순서대로 정렬
    const sortedPoints = [...history.points].sort((a, b) => new Date(a.ts).getTime() - new Date(b.ts).getTime());
    const times = sortedPoints.map(point => point.ts);
    const values = sortedPoints.map(point => point.value);

    return {
      title: {
        text: allData ? '전체 토양 습도 추이' : `${deviceName} - 토양 습도 추이`,
        left: 'center',
        textStyle: {
          fontSize: 18,
          fontWeight: 'bold',
          color: '#374151'
        }
      },
      tooltip: {
        trigger: 'axis',
        formatter: (params: any) => {
          const data = params[0];
          const time = new Date(data.axisValue).toLocaleString('ko-KR');
          return `${time}<br/>습도: ${data.value}%`;
        },
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        borderColor: '#3b82f6',
        textStyle: {
          color: '#fff'
        }
      },
      grid: {
        left: '8%',
        right: '12%',
        bottom: '8%',
        top: '15%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        data: times,
        axisLabel: {
          formatter: (value: string) => {
            const date = new Date(value);
            return `${date.getMonth() + 1}/${date.getDate()} ${date.getHours()}:${date.getMinutes().toString().padStart(2, '0')}`;
          },
          rotate: 45,
          interval: 'auto'
        },
        axisLine: {
          lineStyle: {
            color: '#e5e7eb'
          }
        }
      },
      yAxis: {
        type: 'value',
        name: '습도 (%)',
        min: 0,
        max: 100,
        axisLabel: {
          formatter: '{value}%',
          margin: 15
        },
        axisLine: {
          lineStyle: {
            color: '#e5e7eb'
          }
        },
        splitLine: {
          lineStyle: {
            color: '#f3f4f6'
          }
        }
      },
      series: [
        {
          name: '토양 습도',
          type: 'line',
          data: values,
          smooth: true,
          lineStyle: {
            color: '#3b82f6',
            width: 3
          },
          itemStyle: {
            color: '#3b82f6',
            borderWidth: 2,
            borderColor: '#fff'
          },
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: 'rgba(59, 130, 246, 0.3)' },
                { offset: 1, color: 'rgba(59, 130, 246, 0.05)' }
              ]
            }
          },
            markLine: {
              data: [
                { yAxis: 30, name: '건조 임계치', lineStyle: { color: '#ef4444', type: 'dashed' } },
                { yAxis: 50, name: '주의 임계치', lineStyle: { color: '#f59e0b', type: 'dashed' } }
              ],
              label: {
                formatter: '{b}: {c}%',
                position: 'end',
                distance: 10,
                fontSize: 12
              }
            }
        }
      ]
    };
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl h-[80vh] flex flex-col">
        {/* 헤더 */}
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">토양 습도 그래프</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* 차트 영역 */}
        <div className="flex-1 p-6">
          {loading ? (
            <div className="flex items-center justify-center h-full">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            </div>
          ) : (
            <ReactECharts
              option={getChartOption()}
              style={{ height: '100%', width: '100%' }}
              opts={{ renderer: 'svg' }}
            />
          )}
        </div>

        {/* 푸터 */}
        <div className="p-6 border-t border-gray-200 bg-gray-50">
          <div className="flex justify-between items-center text-sm text-gray-600">
            <span>{allData ? '최근 7일 데이터' : '최근 24시간 데이터'}</span>
            <div className="flex space-x-4">
              <span className="flex items-center">
                <div className="w-3 h-3 bg-red-500 rounded-full mr-2"></div>
                건조 (≤30%)
              </span>
              <span className="flex items-center">
                <div className="w-3 h-3 bg-orange-500 rounded-full mr-2"></div>
                주의 (31-50%)
              </span>
              <span className="flex items-center">
                <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                정상 (&gt;50%)
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
