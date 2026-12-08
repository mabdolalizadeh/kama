import { lazy, Suspense } from 'react';
import Skeleton from 'react-loading-skeleton';
import CardBox from 'src/components/shared/CardBox';
const ProfileWelcome = lazy(() => import('src/components/dashboards/modern/ProfileWelcome'));
const TopCards = lazy(() => import('src/components/dashboards/modern/TopCards').then(m => ({ default: m.TopCards })));
const RevenueUpdate = lazy(() => import('src/components/dashboards/modern/RevenueUpdate').then(m => ({ default: m.RevenueUpdate })));
const RecentTransaction = lazy(() => import('src/components/dashboards/modern/RecentTransaction').then(m => ({ default: m.RecentTransaction })));
const ProductPerformance = lazy(() => import('src/components/dashboards/modern/ProuctPerformance').then(m => ({ default: m.ProductPerformance })));
const YearlyBreakup = lazy(() => import('src/components/dashboards/modern/YearlyBreakup').then(m => ({ default: m.YearlyBreakup })));
const MonthlyEarning = lazy(() => import('src/components/dashboards/modern/MonthlyEarning').then(m => ({ default: m.MonthlyEarning })));
const loading = <Skeleton height={150} borderRadius={10}/>;
export default function Modern() {
 return <div dir="rtl" className="space-y-6">
  <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-900">داده‌های این پنل نمایشی هستند و اطلاعات واقعی مدرسه نیستند.</div>
  <Suspense fallback={loading}><ProfileWelcome/></Suspense>
  <Suspense fallback={<div className="grid grid-cols-2 gap-4 md:grid-cols-3 2xl:grid-cols-5">{Array.from({length:5},(_,i)=><Skeleton key={i} height={90}/>)}</div>}><TopCards/></Suspense>
  <div className="grid grid-cols-12 gap-6"><div className="col-span-12 xl:col-span-8"><Suspense fallback={loading}><RevenueUpdate/></Suspense></div><div className="col-span-12 grid gap-6 sm:grid-cols-2 xl:col-span-4 xl:grid-cols-1"><Suspense fallback={loading}><YearlyBreakup/></Suspense><Suspense fallback={loading}><MonthlyEarning/></Suspense></div></div>
  <div className="grid grid-cols-12 gap-6"><div className="col-span-12 xl:col-span-4"><Suspense fallback={loading}><RecentTransaction/></Suspense></div><div className="col-span-12 xl:col-span-8"><Suspense fallback={loading}><ProductPerformance/></Suspense></div><div className="col-span-12"><CardBox><h2 className="card-title">درصد تکمیل پروفایل مدرسه</h2><p className="mt-2 text-sm text-muted-foreground">۷۸٪</p><div className="mt-3 h-2 rounded-full bg-muted"><div className="h-full w-[78%] rounded-full bg-primary"/></div></CardBox></div></div>
 </div>;
}
