'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAllSoilData } from '@/hooks/useAllSoilData';
import ChartModal from '@/components/ChartModal';

interface User {
  nickname: string;
  userId: number;
}

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [showChart, setShowChart] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState<string>('');
  const router = useRouter();
  const { data: soilData, isLoading, hasError, refresh } = useAllSoilData('7d');

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    } else {
      router.push('/login');
    }
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('user');
    router.push('/login');
  };

  const handleChartClick = (deviceId: string) => {
    setSelectedDevice(deviceId);
    setShowChart(true);
  };

  const getMoistureStatus = (moisture: number) => {
    if (moisture < 30) return { status: '건조', color: 'text-red-600', bgColor: 'bg-red-100' };
    if (moisture < 60) return { status: '적정', color: 'text-green-600', bgColor: 'bg-green-100' };
    return { status: '습함', color: 'text-blue-600', bgColor: 'bg-blue-100' };
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleString('ko-KR');
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">로딩 중...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      {/* 헤더 */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="inline-flex items-center justify-center w-10 h-10 bg-green-100 rounded-full">
                  <svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
              </div>
              <div className="ml-3">
                <h1 className="text-xl font-semibold text-gray-900">
                  {user.nickname}의 토양 습도 모니터링
                </h1>
              </div>
            </div>
            <div className="flex space-x-4">
              <Link
                href="/profile"
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition duration-200"
              >
                정보수정
              </Link>
              <button
                onClick={handleLogout}
                className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition duration-200"
              >
                로그아웃
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* 메인 콘텐츠 */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900">전체 토양 습도 데이터</h2>
          <button
            onClick={refresh}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition duration-200"
          >
            새로고침
          </button>
        </div>

        {isLoading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
            <p className="text-gray-600">데이터를 불러오는 중...</p>
          </div>
        ) : hasError ? (
          <div className="text-center py-8">
            <p className="text-red-600 mb-4">데이터를 불러올 수 없습니다</p>
            <button
              onClick={refresh}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition duration-200"
            >
              다시 시도
            </button>
          </div>
        ) : soilData && soilData.points.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {soilData.points.map((point, index) => {
              const status = getMoistureStatus(point.value);
              return (
                <div key={index} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-lg font-semibold text-gray-800">데이터 {index + 1}</h3>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${status.color} ${status.bgColor}`}>
                      {status.status}
                    </span>
                  </div>

                  <div className="mb-6">
                    <div className="text-3xl font-bold text-gray-900 mb-1">
                      {point.value}%
                    </div>
                    <div className="text-sm text-gray-500">
                      측정 시간: {formatTime(point.ts)}
                    </div>
                  </div>

                  <button
                    onClick={() => handleChartClick(`data-${index}`)}
                    className="w-full px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 transition-colors text-sm font-medium"
                  >
                    📊 습도 추이
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-500">토양 습도 데이터가 없습니다</p>
          </div>
        )}
      </main>

      {/* 차트 모달 */}
      {showChart && (
        <ChartModal
          deviceId={selectedDevice}
          deviceName="전체 토양 습도 데이터"
          allData={soilData}
          onClose={() => setShowChart(false)}
        />
      )}
    </div>
  );
}
