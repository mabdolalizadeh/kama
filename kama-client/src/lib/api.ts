import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:3000/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 5000,
});

export interface HealthResponse {
  success: boolean;
  data: {
    status: 'healthy' | 'unhealthy';
    uptime: number;
    timestamp: string;
    environment: string;
    db: 'healthy' | 'unavailable';
  };
  meta: null;
  error: { code: string; message: string } | null;
}

export async function fetchHealth(): Promise<HealthResponse> {
  const { data } = await api.get<HealthResponse>('/health');
  return data;
}

export { api };
