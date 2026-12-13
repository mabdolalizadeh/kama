import { useCallback, useEffect, useState } from 'react';
import { isAxiosError } from 'axios';
import { fetchSchools, type SchoolPage, type SchoolQuery } from '../lib/api';

export function useSchoolSearch(query: SchoolQuery) {
  const [data, setData] = useState<SchoolPage | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const queryKey = JSON.stringify(query);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    const params = JSON.parse(queryKey) as SchoolQuery;
    void Promise.resolve().then(() => {
      if (active) { setLoading(true); setError(''); }
      return fetchSchools(params, controller.signal);
    }).then((result) => {
      if (active) setData(result);
    }).catch((reason: unknown) => {
      if (!active || controller.signal.aborted) return;
      setError(isAxiosError(reason) && !reason.response
        ? 'ارتباط با سامانه مدارس برقرار نشد.'
        : 'دریافت اطلاعات مدارس ناموفق بود.');
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; controller.abort(); };
  }, [queryKey, attempt]);

  const retry = useCallback(() => setAttempt((value) => value + 1), []);
  return { data, loading, error, retry };
}
