import { Award, Coins, MapPin, UsersRound, University } from 'lucide-react';
import Text from '../../common/Headings';
import { IconBadge } from '../../common/IconBadge';

const criteria = [
  { title: 'کیفیت آموزشی', detail: 'عملکرد و نتایج آموزشی مدارس', Icon: Award },
  { title: 'امکانات و فضاها', detail: 'آزمایشگاه، کتابخانه و ورزش', Icon: University },
  { title: 'نظر والدین', detail: 'تجربه واقعی خانواده‌ها', Icon: UsersRound },
  { title: 'بازه شهریه', detail: 'اطلاع از حدود هزینه‌ها', Icon: Coins },
  { title: 'فاصله و دسترسی', detail: 'موقعیت دقیق و مسیرهای دسترسی', Icon: MapPin },
];

export default function WhyKama() {
  return <section dir="rtl" className="w-full p-10">
    <div className="mb-5 text-right"><Text varient="h4" className="font-black">چرا کاما برای انتخاب مدرسه؟</Text><p className="mt-1 text-sm text-muted-foreground">مقایسه‌ای دقیق و شفاف بین مدارس، بر اساس مهم‌ترین معیارها</p></div>
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">{criteria.map(({ title, detail, Icon }) => <article key={title} className="flex flex-col items-center gap-2 rounded-2xl border border-white/70 bg-card p-4 text-center shadow-card"><IconBadge Icon={Icon} tone="sage" className="size-12" /><h3 className="font-bold text-primary">{title}</h3><p className="text-xs leading-relaxed text-muted-foreground">{detail}</p></article>)}</div>
  </section>;
}
