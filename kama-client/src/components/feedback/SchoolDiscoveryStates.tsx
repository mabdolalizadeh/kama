import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';
import Button from '../common/Button';

export function SchoolCardsSkeleton() {
  return <div aria-label="در حال بارگذاری مدارس" aria-busy="true" className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
    {Array.from({ length: 6 }, (_, index) => <div key={index} className="overflow-hidden rounded-2xl bg-card p-3">
      <Skeleton height={180} borderRadius={16} /><Skeleton count={3} className="mt-3" />
    </div>)}
  </div>;
}

export function SchoolRequestError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return <div role="alert" className="rounded-2xl border border-error/30 bg-card p-8 text-center">
    <p className="font-bold text-error">{message}</p><Button className="mt-4" onClick={onRetry}>تلاش دوباره</Button>
  </div>;
}

export function EmptySchools() {
  return <p role="status" className="rounded-2xl border border-dashed border-border bg-card p-10 text-center text-muted-foreground">مدرسه‌ای با این مشخصات پیدا نشد.</p>;
}

export function SchoolPagination({ page, pages, onChange }: { page: number; pages: number; onChange: (page: number) => void }) {
  return <nav aria-label="صفحه‌بندی مدارس" className="flex items-center justify-center gap-3">
    <Button variant="outlined" disabled={page <= 1} onClick={() => onChange(page - 1)}>قبلی</Button>
    <span aria-live="polite">صفحه {page} از {pages}</span>
    <Button variant="outlined" disabled={page >= pages} onClick={() => onChange(page + 1)}>بعدی</Button>
  </nav>;
}
