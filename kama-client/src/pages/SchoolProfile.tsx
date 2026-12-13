import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import Text from '../components/common/Headings';
import Button from '../components/common/Button';
import { fetchSchool, type PublicSchool } from '../lib/api';
import { mapSchoolGender, mapSchoolType } from '../types/school.type';
import { SchoolRequestError } from '../components/feedback/SchoolDiscoveryStates';

export default function SchoolProfile() {
  const { slug = '' } = useParams();
  const [school, setSchool] = useState<PublicSchool | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    void Promise.resolve().then(() => {
      if (!controller.signal.aborted) { setLoading(true); setError(''); }
      return fetchSchool(slug, controller.signal);
    }).then(setSchool).catch(() => {
      if (!controller.signal.aborted) setError('اطلاعات این مدرسه در دسترس نیست.');
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [slug, attempt]);

  return <MainLayout active="school" className="items-stretch">
    <main dir="rtl" className="mx-auto w-full max-w-5xl space-y-6 px-4 py-8 sm:px-6 lg:px-10">
      <Link to="/schools" className="text-sm font-bold text-primary hover:underline">بازگشت به فهرست مدارس</Link>
      {error ? <SchoolRequestError message={error} onRetry={() => setAttempt((value) => value + 1)} />
        : loading ? <div aria-busy="true" className="rounded-3xl bg-card p-8 text-muted-foreground">در حال دریافت اطلاعات مدرسه…</div>
          : school && <article className="space-y-6 rounded-3xl border border-border bg-card p-6 sm:p-9">
            <header><Text varient="h1" className="font-black">{school.name}</Text><p className="mt-2 text-muted-foreground">{school.district?.name}{school.district?.city ? `، ${school.district.city}` : ''}</p></header>
            {school.description && <section><Text varient="h2">درباره مدرسه</Text><p className="mt-2 leading-8">{school.description}</p></section>}
            <dl className="grid gap-4 sm:grid-cols-2">
              <ProfileValue label="نوع مدرسه" value={mapSchoolType(school.schoolType)} />
              <ProfileValue label="جنسیت" value={mapSchoolGender(school.gender === 'boys' ? 'boy' : school.gender === 'girls' ? 'girl' : 'mixed')} />
              {school.address && <ProfileValue label="نشانی" value={school.address} />}
              {school.levels?.length ? <ProfileValue label="مقاطع تحصیلی" value={school.levels.map(({ name }) => name).join('، ')} /> : null}
            </dl>
            {school.facilities?.length ? <section><Text varient="h2">امکانات مدرسه</Text><ul className="mt-2 flex flex-wrap gap-2">{school.facilities.map(({ name }) => <li key={name} className="rounded-full bg-muted px-3 py-1 text-sm">{name}</li>)}</ul></section> : null}
            {!school.description && !school.address && !school.levels?.length && !school.facilities?.length && <p className="text-sm text-muted-foreground">جزئیات بیشتری برای نمایش ثبت نشده است.</p>}
            <Button variant="outlined" onClick={() => window.history.back()}>بازگشت</Button>
          </article>}
    </main>
  </MainLayout>;
}

function ProfileValue({ label, value }: { label: string; value: string }) {
  return <div className="rounded-2xl bg-background/70 p-4"><dt className="text-xs text-muted-foreground">{label}</dt><dd className="mt-1 font-bold">{value}</dd></div>;
}
