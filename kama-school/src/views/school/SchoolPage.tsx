import { useLocation } from 'react-router';
import { Building2, Camera, ChartNoAxesColumn, ClipboardCheck, Eye, MapPin, MessageSquare, Settings, ShieldCheck, Star, UserRound, Wrench } from 'lucide-react';
import CardBox from 'src/components/shared/CardBox';
import BreadcrumbComp from 'src/layouts/full/shared/breadcrumb/BreadcrumbComp';

const pages = {
  schoolInfo: { title: 'اطلاعات مدرسه', description: 'مدیریت مشخصات پایه و معرفی دبیرستان مهر.', icon: Building2 },
  facilities: { title: 'امکانات و خدمات', description: 'ثبت و مرور امکانات آموزشی، رفاهی و خدمات مدرسه.', icon: Wrench },
  gallery: { title: 'گالری تصاویر', description: 'مدیریت تصاویر نمایشی و گالری مدرسه.', icon: Camera },
  location: { title: 'اطلاعات تماس و موقعیت مکانی', description: 'اطلاعات تماس و نشانی مدرسه را مرور کنید.', icon: MapPin },
  evaluationStatus: { title: 'وضعیت ارزیابی', description: 'پیگیری وضعیت پرونده ارزیابی مدرسه.', icon: ClipboardCheck },
  metrics: { title: 'سنجه‌های ارزیابی', description: 'مرور سنجه‌های آموزشی، امکانات و رضایت‌مندی.', icon: ShieldCheck },
  results: { title: 'نتایج ارزیابی', description: 'نمایش نتیجه آخرین ارزیابی ثبت‌شده برای مدرسه.', icon: ChartNoAxesColumn },
  rank: { title: 'رتبه مدرسه', description: 'مرور جایگاه مدرسه در گزارش رتبه‌بندی نمونه.', icon: Star },
  reviews: { title: 'نظرات کاربران', description: 'مرور دیدگاه‌های ثبت‌شده برای مدرسه شما.', icon: MessageSquare },
  reply: { title: 'پاسخ به نظرات', description: 'مدیریت پاسخ‌های مدرسه به بازخوردها.', icon: MessageSquare },
  views: { title: 'آمار بازدید', description: 'بررسی روند بازدید از نمایه مدرسه.', icon: Eye },
  performance: { title: 'عملکرد مدرسه', description: 'خلاصه عملکرد مدرسه بر اساس شاخص‌های نمایشی.', icon: ChartNoAxesColumn },
  profile: { title: 'پروفایل کاربری', description: 'مشاهده اطلاعات حساب نماینده مدرسه.', icon: UserRound },
  settings: { title: 'تنظیمات حساب', description: 'تنظیمات حساب نماینده مدرسه.', icon: Settings },
  notifications: { title: 'اعلان‌ها', description: 'مشاهده اطلاع‌رسانی‌های مرتبط با مدرسه.', icon: MessageSquare },
} as const;
type PageKey = keyof typeof pages;
const sampleNotes: Record<PageKey, string> = {
  schoolInfo: 'ویرایش و همگام‌سازی اطلاعات مدرسه در نسخه‌های بعدی در دسترس خواهد بود.',
  facilities: 'هنوز اطلاعاتی برای امکانات و خدمات ثبت نشده است.',
  gallery: 'هنوز تصویری به گالری مدرسه افزوده نشده است.',
  location: 'اطلاعات تماس و موقعیت مکانی هنوز ثبت نشده است.',
  evaluationStatus: 'پرونده ارزیابی نمونه در انتظار بررسی نمایش داده می‌شود.',
  metrics: 'سنجه‌ها در این نما فقط برای آشنایی با ساختار صفحه هستند.',
  results: 'نتیجه ارزیابی مدرسه در این صفحه هنوز ثبت نشده است.',
  rank: 'رتبه‌های نمایشی در این صفحه داده نمونه‌اند و رتبه واقعی مدرسه نیستند.',
  reviews: 'هنوز نظری برای نمایش در این صفحه وجود ندارد.',
  reply: 'برای پاسخ‌گویی، ابتدا نظر ثبت‌شده‌ای لازم است.',
  views: 'گزارش جزئیات بازدید در این صفحه هنوز آماده نشده است.',
  performance: 'گزارش عملکرد مدرسه در این صفحه هنوز آماده نشده است.',
  profile: 'اطلاعات پروفایل نماینده مدرسه در نسخه نمایشی قابل ویرایش نیست.',
  settings: 'تنظیمات حساب در این نسخه نمایشی در دسترس نیست.',
  notifications: 'در حال حاضر اعلان تازه‌ای برای نمایش وجود ندارد.',
};

export default function SchoolPage({ page }: { page: PageKey }) {
  const { pathname } = useLocation();
  const item = pages[page];
  const Icon = item.icon;
  return <div dir="rtl" className="space-y-6">
    <BreadcrumbComp title={item.title} items={[{ title: 'داشبورد', to: '/' }, { title: item.title }]} />
    <CardBox className="min-h-72 p-6 md:p-9">
      <div className="mx-auto flex max-w-xl flex-col items-center text-center">
        <span className="mb-5 grid size-14 place-items-center rounded-2xl bg-lightprimary text-primary"><Icon size={26}/></span>
        <p className="mb-2 text-xs text-muted-foreground">دبیرستان مهر · {item.title}</p>
        <h1 className="card-title mb-2 text-2xl font-bold">{item.title}</h1>
        <p className="text-sm text-muted-foreground">{item.description}</p>
        <div role="status" className="mt-7 rounded-lg border border-dashed border-border bg-muted/40 px-5 py-4 text-sm leading-7 text-muted-foreground">{sampleNotes[page]}</div>
        <p className="mt-4 text-[11px] text-muted-foreground">این صفحه ساختاری نمایشی دارد؛ اطلاعات آن به سامانه پشتی متصل نیست.</p>
        <code className="sr-only">{pathname}</code>
      </div>
    </CardBox>
  </div>;
}
