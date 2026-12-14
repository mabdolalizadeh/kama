import { CheckCircle2, MessageSquareText, Scale, Search } from 'lucide-react';
import Text from '../../common/Headings';
import { IconBadge } from '../../common/IconBadge';

const steps = [
  { title: 'جستجو کنید', detail: 'با فیلترهای متنوع، مدرسه موردنظر خود را پیدا کنید.', Icon: Search },
  { title: 'مقایسه کنید', detail: 'مدارس را بر اساس معیارهای مهم با هم مقایسه کنید.', Icon: Scale },
  { title: 'نظرات را بخوانید', detail: 'تجربه و دیدگاه خانواده‌ها را بررسی کنید.', Icon: MessageSquareText },
  { title: 'با اطمینان انتخاب کنید', detail: 'با اطلاعات کامل، بهترین تصمیم را بگیرید.', Icon: CheckCircle2 },
];

export default function HowKamaWorks() {
  return <section dir="rtl" className="w-full p-10">
    <Text varient="h4" className="mb-5 text-right font-black">کاما چگونه به شما کمک می‌کند؟</Text>
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{steps.map(({ title, detail, Icon }, index) => <article key={title} className="relative flex items-start gap-3"><IconBadge Icon={Icon} tone="sage" className="size-12 rounded-full" /><div><p className="font-bold">{index + 1}. {title}</p><p className="text-sm leading-relaxed text-muted-foreground">{detail}</p></div>{index < steps.length - 1 && <span aria-hidden="true" className="absolute -left-3 top-4 hidden text-2xl text-secondary lg:block">←</span>}</article>)}</div>
  </section>;
}
