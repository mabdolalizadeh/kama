import { useCallback, useState } from 'react';
import { Link } from 'react-router';
import { Plus, RefreshCw } from 'lucide-react';
import { Button } from 'src/components/ui/button';
import { Badge } from 'src/components/ui/badge';
import CardBox from 'src/components/shared/CardBox';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from 'src/components/ui/table';
import BreadcrumbComp from 'src/layouts/full/shared/breadcrumb/BreadcrumbComp';
import { listSchoolsPage, transitionSchoolStatus, type SchoolSummary } from 'src/api/schools/school-api';
import { useAuth } from 'src/context/auth-context';

const statusLabels = { draft: 'پیش‌نویس', published: 'منتشرشده', archived: 'بایگانی‌شده' };
const statusVariants = { draft: 'lightWarning', published: 'lightSuccess', archived: 'gray' } as const;

export default function SchoolsPage() {
  const [schools, setSchools] = useState<SchoolSummary[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { session } = useAuth();
  const token = session?.accessToken ?? '';

  const loadSchools = useCallback(async (requestedPage = page) => {
    setLoading(true);
    setError('');
    try {
      const result = await listSchoolsPage(token, requestedPage);
      setSchools(result.items);
      setPage(result.pagination.page);
      setPages(Math.max(result.pagination.pages, 1));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'ارتباط با سامانه برقرار نشد.');
    } finally {
      setLoading(false);
    }
  }, [page, token]);

  return <div dir="rtl" className="space-y-6">
    <BreadcrumbComp title="مدیریت مدارس" items={[{ title: 'داشبورد', to: '/' }, { title: 'مدیریت مدارس' }]} />
    <CardBox>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="card-title text-xl font-bold">مدارس</h1><p className="mt-1 text-sm text-muted-foreground">فهرست مدارس ثبت‌شده در سامانه</p></div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => void loadSchools()} disabled={loading}><RefreshCw aria-hidden="true"/> تازه‌سازی</Button>
          <Button asChild><Link to="/admin/schools/new"><Plus aria-hidden="true"/> افزودن مدرسه</Link></Button>
        </div>
      </div>
      {error && <div role="alert" className="mb-4 rounded-lg border border-lighterror bg-lighterror p-4 text-sm text-error">{error}</div>}
      <div className="overflow-x-auto">
        <Table>
          <TableHeader><TableRow><TableHead>نام مدرسه</TableHead><TableHead>منطقه</TableHead><TableHead>نوع</TableHead><TableHead>وضعیت انتشار</TableHead><TableHead>عملیات</TableHead></TableRow></TableHeader>
          <TableBody>
            {loading ? <TableRow><TableCell colSpan={5} className="py-10 text-center" aria-live="polite">در حال دریافت فهرست مدارس…</TableCell></TableRow>
              : !error && schools.length === 0 ? <TableRow><TableCell colSpan={5} className="py-10 text-center text-muted-foreground">مدرسه‌ای ثبت نشده است.</TableCell></TableRow>
                : schools.map((school) => <TableRow key={school.id}>
                  <TableCell className="font-medium">{school.name}</TableCell><TableCell>{school.district?.name ?? '—'}</TableCell><TableCell>{school.schoolType === 'public' ? 'دولتی' : school.schoolType === 'private' ? 'غیردولتی' : 'نیمه‌دولتی'}</TableCell>
                  <TableCell><Badge variant={statusVariants[school.status]}>{statusLabels[school.status]}</Badge></TableCell>
                  <TableCell><div className="flex flex-wrap gap-1"><Button asChild size="sm" variant="ghostprimary"><Link to={`/admin/schools/${school.id}/edit`}>ویرایش</Link></Button>{school.status !== 'published' && <Button size="sm" variant="ghostsuccess" onClick={() => { if (window.confirm(`وضعیت مدرسه «${school.name}» تغییر کند؟`)) void transitionSchoolStatus(token, school.id, school.status === 'draft' ? 'published' : 'draft').then(() => loadSchools()).catch((reason: unknown) => setError(reason instanceof Error ? reason.message : 'تغییر وضعیت ناموفق بود.')); }}>{school.status === 'archived' ? 'بازگردانی' : 'انتشار'}</Button>}{school.status === 'published' && <Button size="sm" variant="ghosterror" onClick={() => { if (window.confirm(`مدرسه «${school.name}» بایگانی شود؟`)) void transitionSchoolStatus(token, school.id, 'archived').then(() => loadSchools()).catch((reason: unknown) => setError(reason instanceof Error ? reason.message : 'بایگانی ناموفق بود.')); }}>بایگانی</Button>}</div></TableCell>
                </TableRow>)}
          </TableBody>
        </Table>
      </div>
      <div className="mt-4 flex items-center justify-between gap-3 text-sm" aria-label="صفحه‌بندی فهرست مدارس">
        <span className="text-muted-foreground">صفحه {page} از {pages}</span>
        <div className="flex gap-2"><Button variant="outline" size="sm" disabled={loading || page <= 1} onClick={() => void loadSchools(page - 1)}>قبلی</Button><Button variant="outline" size="sm" disabled={loading || page >= pages} onClick={() => void loadSchools(page + 1)}>بعدی</Button></div>
      </div>
    </CardBox>
  </div>;
}
