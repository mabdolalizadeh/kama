import axios from 'axios';
import type { School } from '../types/school.type';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:3000/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 5000,
});

export interface HealthResponse {
  ok: boolean;
  body: {
    status: 'healthy' | 'unhealthy';
    uptime: number;
    timestamp: string;
    environment: string;
    db: 'healthy' | 'unavailable';
  };
  error?: string;
}

export async function fetchHealth(): Promise<HealthResponse> {
  const { data } = await api.get<HealthResponse>('/health');
  return data;
}

/** Provisional mapping for the public contracts in issues S2-BE-06/07/08. */
export interface SchoolQuery {
  page: number;
  limit: number;
  search?: string;
  district?: string;
  schoolType?: string;
  gender?: string;
  level?: string;
  tuitionMin?: number;
  tuitionMax?: number;
}

export interface SchoolPage {
  items: School[];
  pagination: { page: number; limit: number; total: number; pages: number };
}

export interface PublicSchool {
  name: string;
  slug: string;
  description?: string | null;
  address?: string;
  schoolType: 'public' | 'private' | 'semi_private';
  gender: 'boys' | 'girls' | 'mixed';
  district?: { name: string; city: string; code?: number } | null;
  levels?: Array<{ name: string; code?: string }>;
  facilities?: Array<{ name: string }>;
}

export async function fetchSchools(query: SchoolQuery, signal?: AbortSignal): Promise<SchoolPage> {
  const { data } = await api.get<{ ok: boolean; body: Omit<SchoolPage, 'items'> & { items: PublicSchool[] } }>('/schools', { params: query, signal });
  return { ...data.body, items: data.body.items.map(mapPublicSchool) };
}

export async function fetchSchool(slug: string, signal?: AbortSignal): Promise<PublicSchool> {
  const { data } = await api.get<{ ok: boolean; body: PublicSchool }>(`/schools/${encodeURIComponent(slug)}`, { signal });
  return data.body;
}

function mapPublicSchool(school: PublicSchool): School {
  return {
    name: school.name,
    slug: school.slug,
    description: school.description,
    address: school.address,
    district: { name: school.district?.name ?? school.district?.city ?? '', number: school.district?.code ?? 0 },
    type: school.schoolType,
    gender: school.gender === 'boys' ? 'boy' : school.gender === 'girls' ? 'girl' : 'mixed',
    levels: school.levels?.map((level) => level.name),
  };
}

export { api };
