import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import SchoolCard from '../components/common/Cards';
import Text from '../components/common/Headings';
import SchoolFilters from '../components/data-display/SchoolFilters';
import { EmptySchools, SchoolCardsSkeleton, SchoolPagination, SchoolRequestError } from '../components/feedback/SchoolDiscoveryStates';
import { useSchoolSearch } from '../hooks/useSchoolSearch';
import type { SchoolQuery } from '../lib/api';

const PAGE_SIZE = 12;
const filterKeys = ['search', 'district', 'schoolType', 'gender', 'level', 'tuitionMin', 'tuitionMax'] as const;

export default function Schools() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState<Omit<SchoolQuery, 'page' | 'limit'>>(() => readFilters(searchParams));
  const [requestFilters, setRequestFilters] = useState(filters);
  const page = Math.max(1, Number(searchParams.get('page')) || 1);
  const query = useMemo<SchoolQuery>(() => ({ ...requestFilters, page, limit: PAGE_SIZE }), [requestFilters, page]);
  const { data, loading, error, retry } = useSchoolSearch(query);

  useEffect(() => {
    const timer = window.setTimeout(() => setRequestFilters(filters), 300);
    return () => window.clearTimeout(timer);
  }, [filters]);

  const changeFilters = useCallback((next: Omit<SchoolQuery, 'page' | 'limit'>) => {
    setFilters(next);
    const params = new URLSearchParams();
    for (const key of filterKeys) {
      const value = next[key];
      if (value !== undefined && value !== '') params.set(key, String(value));
    }
    setSearchParams(params, { replace: true });
  }, [setSearchParams]);

  const changePage = (nextPage: number) => {
    const params = new URLSearchParams(searchParams);
    if (nextPage <= 1) params.delete('page');
    else params.set('page', String(nextPage));
    setSearchParams(params);
  };

  return <MainLayout active="school" className="items-stretch">
    <main dir="rtl" className="mx-auto w-full max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-10">
      <header className="space-y-2"><Text varient="h1" className="font-black">جستجوی مدارس</Text><p className="text-muted-foreground">مدارس منتشرشده را بر اساس نیاز خود پیدا کنید.</p></header>
      <SchoolFilters filters={filters} onChange={changeFilters} onReset={() => changeFilters({})} />
      {error ? <SchoolRequestError message={error} onRetry={retry} /> : loading ? <SchoolCardsSkeleton /> : data?.items.length ? <>
        <p className="text-sm text-muted-foreground" aria-live="polite">{data.pagination.total} مدرسه پیدا شد.</p>
        <div className="grid grid-cols-1 items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{data.items.map((school) => <SchoolCard key={school.slug ?? school.name} school={school} className="w-full" />)}</div>
        {data.pagination.pages > 1 && <SchoolPagination page={data.pagination.page} pages={data.pagination.pages} onChange={changePage} />}
      </> : <EmptySchools />}
    </main>
  </MainLayout>;
}

function readFilters(params: URLSearchParams): Omit<SchoolQuery, 'page' | 'limit'> {
  return {
    search: params.get('search') || undefined,
    district: params.get('district') || undefined,
    schoolType: params.get('schoolType') || undefined,
    gender: params.get('gender') || undefined,
    level: params.get('level') || undefined,
    tuitionMin: numberParam(params.get('tuitionMin')),
    tuitionMax: numberParam(params.get('tuitionMax')),
  };
}

function numberParam(value: string | null) {
  if (!value) return undefined;
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : undefined;
}
