export interface SchoolSummary {
  id: string;
  name: string;
  slug: string;
  status: 'draft' | 'published' | 'archived';
  schoolType: 'public' | 'private' | 'semi_private';
  gender: 'boys' | 'girls' | 'mixed';
  address?: string;
  description?: string | null;
  districtId?: string;
  coordinates?: { latitude: number; longitude: number };
  tuitionMin?: number | null;
  tuitionMax?: number | null;
  district?: { name: string; city: string } | null;
}
export interface SchoolPageResult {
  items: SchoolSummary[];
  pagination: { page: number; limit: number; total: number; pages: number };
}

interface ApiEnvelope<T> {
  ok: boolean;
  body?: T;
  error?: string;
  msg?: string;
  errors?: Array<{ field?: string; message: string }>;
}

const apiBaseUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api/v1';

export async function login(identifier: string, password: string) {
  const response = await fetch(`${apiBaseUrl}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ identifier, password }),
  });
  const result = (await response.json()) as ApiEnvelope<{ accessToken: string; user: { id: string } }>;
  if (!response.ok || !result.ok || !result.body?.accessToken) {
    throw new Error(result.error ?? result.msg ?? 'ورود ناموفق بود. اطلاعات حساب را بررسی کنید.');
  }
  return result.body;
}

export async function getCurrentUser(token: string) {
  const response = await fetch(`${apiBaseUrl}/auth/me`, { headers: { Authorization: `Bearer ${token}` } });
  const result = (await response.json()) as ApiEnvelope<{ user: { id: string }; roles: string[]; permissions: string[] }>;
  if (!response.ok || !result.ok || !result.body) throw new Error(result.error ?? 'نشست معتبر نیست.');
  return result.body;
}

export async function saveSchool(token: string, input: Partial<SchoolSummary> & Record<string, unknown>, id?: string) {
  const response = await fetch(`${apiBaseUrl}/admin/schools${id ? `/${id}` : ''}`, {
    method: id ? 'PATCH' : 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  const result = (await response.json()) as ApiEnvelope<SchoolSummary>;
  if (!response.ok || !result.ok || !result.body) throw new Error(result.error ?? result.msg ?? result.errors?.map(({ message }) => message).join('، ') ?? 'ذخیره اطلاعات مدرسه ناموفق بود.');
  return result.body;
}

export async function getSchool(token: string, id: string): Promise<SchoolSummary> {
  const response = await fetch(`${apiBaseUrl}/admin/schools/${id}`, { headers: { Authorization: `Bearer ${token}` } });
  const result = (await response.json()) as ApiEnvelope<SchoolSummary>;
  if (!response.ok || !result.ok || !result.body) throw new Error(result.error ?? result.msg ?? 'دریافت اطلاعات مدرسه ناموفق بود.');
  return result.body;
}

export async function archiveSchool(token: string, id: string) {
  const response = await fetch(`${apiBaseUrl}/admin/schools/${id}`, {
    method: 'DELETE', headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) {
    const result = (await response.json()) as ApiEnvelope<unknown>;
    throw new Error(result.error ?? 'بایگانی مدرسه ناموفق بود.');
  }
}

export async function transitionSchoolStatus(token: string, id: string, status: SchoolSummary['status']) {
  const response = await fetch(`${apiBaseUrl}/admin/schools/${id}/status`, {
    method: 'PATCH', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  const result = (await response.json()) as ApiEnvelope<SchoolSummary>;
  if (!response.ok || !result.ok) throw new Error(result.error ?? result.msg ?? 'تغییر وضعیت مدرسه ناموفق بود.');
  return result.body;
}

export async function listSchools(token: string): Promise<SchoolSummary[]> {
  return listSchoolsPage(token, 1, 100).then(({ items }) => items);
}

export async function listSchoolsPage(token: string, page: number, limit = 20) {
  const response = await fetch(`${apiBaseUrl}/admin/schools?page=${page}&limit=${limit}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const result = (await response.json()) as ApiEnvelope<SchoolPageResult>;

  if (!response.ok || !result.ok) {
    throw new Error(result.error ?? 'دریافت فهرست مدارس ناموفق بود.');
  }

  return result.body ?? { items: [], pagination: { page, limit, total: 0, pages: 0 } };
}
