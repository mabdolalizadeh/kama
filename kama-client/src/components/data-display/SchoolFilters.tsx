import type { ChangeEvent } from 'react';
import { SearchInput, Select } from '../common/Inputs';
import Button from '../common/Button';
import type { SchoolQuery } from '../../lib/api';

const typeOptions = [
  { value: 'public', label: 'دولتی' },
  { value: 'private', label: 'غیردولتی' },
  { value: 'semi_private', label: 'نیمه‌دولتی' },
];
const genderOptions = [
  { value: 'boys', label: 'پسرانه' },
  { value: 'girls', label: 'دخترانه' },
  { value: 'mixed', label: 'مختلط' },
];

export default function SchoolFilters({
  filters,
  onChange,
  onReset,
}: {
  filters: Omit<SchoolQuery, 'page' | 'limit'>;
  onChange: (filters: Omit<SchoolQuery, 'page' | 'limit'>) => void;
  onReset: () => void;
}) {
  const set = (key: keyof typeof filters, value: string) => onChange({ ...filters, [key]: value || undefined });
  const setNumber = (key: 'tuitionMin' | 'tuitionMax', event: ChangeEvent<HTMLInputElement>) => {
    const value = event.currentTarget.value;
    onChange({ ...filters, [key]: value === '' ? undefined : Number(value) });
  };

  return <section aria-label="جستجو و فیلتر مدارس" className="grid gap-4 rounded-2xl border border-border bg-card p-4 sm:grid-cols-2 lg:grid-cols-3">
    <SearchInput name="search" label="نام مدرسه" placeholder="نام مدرسه را جستجو کنید" value={filters.search ?? ''} onChange={(event) => set('search', event.currentTarget.value)} />
    <SearchInput name="district" label="منطقه یا شهر" placeholder="منطقه یا شهر" value={filters.district ?? ''} onChange={(event) => set('district', event.currentTarget.value)} />
    <Select name="schoolType" label="نوع مدرسه" placeholder="همه انواع" options={typeOptions} value={filters.schoolType ?? ''} onChange={(event) => set('schoolType', event.currentTarget.value)} />
    <Select name="gender" label="جنسیت" placeholder="همه" options={genderOptions} value={filters.gender ?? ''} onChange={(event) => set('gender', event.currentTarget.value)} />
    <label className="grid gap-1.5 text-sm font-medium">حداقل شهریه (تومان)<input name="tuitionMin" type="number" min="0" value={filters.tuitionMin ?? ''} onChange={(event) => setNumber('tuitionMin', event)} className="min-h-11 rounded-xl border border-input bg-card px-3" /></label>
    <label className="grid gap-1.5 text-sm font-medium">حداکثر شهریه (تومان)<input name="tuitionMax" type="number" min="0" value={filters.tuitionMax ?? ''} onChange={(event) => setNumber('tuitionMax', event)} className="min-h-11 rounded-xl border border-input bg-card px-3" /></label>
    <div className="sm:col-span-2 lg:col-span-3"><Button variant="ghost" onClick={onReset}>پاک کردن فیلترها</Button></div>
  </section>;
}
