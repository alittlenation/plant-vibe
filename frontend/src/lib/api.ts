const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080';

export interface SoilDataResponse {
  deviceId: string;
  value: number;
  ts: string;
}

export interface SoilHistoryResponse {
  deviceId: string;
  points: Array<{
    ts: string;
    value: number;
  }>;
}

export interface SoilDataRequest {
  deviceId: string;
  moisture: number;
  ts?: number;
}

export const api = {
  // Get latest soil moisture reading for a device
  async getLatest(deviceId: string): Promise<SoilDataResponse> {
    const response = await fetch(`${API_BASE_URL}/api/sensors/soil/latest?deviceId=${deviceId}`);
    if (!response.ok) {
      throw new Error('Failed to fetch latest reading');
    }
    return response.json();
  },

  // Get soil moisture history for a device
  async getHistory(deviceId: string, range: string = '24h'): Promise<SoilHistoryResponse> {
    const response = await fetch(`${API_BASE_URL}/api/sensors/soil/history?deviceId=${deviceId}&range=${range}`);
    if (!response.ok) {
      throw new Error('Failed to fetch history');
    }
    return response.json();
  },

  // Get all soil moisture readings
  async getAllReadings(range: string = '24h'): Promise<SoilHistoryResponse> {
    const response = await fetch(`${API_BASE_URL}/api/sensors/soil/all?range=${range}`);
    if (!response.ok) {
      throw new Error('Failed to fetch all readings');
    }
    return response.json();
  },

  // Submit new soil moisture reading
  async submitReading(data: SoilDataRequest): Promise<{ ok: boolean }> {
    const response = await fetch(`${API_BASE_URL}/api/sensors/soil`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      throw new Error('Failed to submit reading');
    }
    return response.json();
  },
};
