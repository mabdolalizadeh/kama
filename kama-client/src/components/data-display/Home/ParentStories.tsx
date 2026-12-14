import { useState } from 'react';
import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
import Button from '../../common/Button';
import Text from '../../common/Headings';

const stories = [
  { quote: 'اطلاعات جامع و مقایسه‌ای کاما، انتخاب مدرسه را برای ما خیلی ساده‌تر و مطمئن‌تر کرد.', name: 'مریم حسینی', detail: 'مادر دانش‌آموز پایه پنجم' },
  { quote: 'خیلی خوبه که می‌تونیم نظرات سایر والدین رو بخونیم و با آگاهی بیشتری تصمیم بگیریم.', name: 'علی رضایی', detail: 'پدر دانش‌آموز پایه هفتم' },
  { quote: 'رابط کاربری ساده و اطلاعات کامل مدارس، کمک کرد انتخاب بهتری برای فرزندمان داشته باشیم.', name: 'نگار طاهری', detail: 'مادر دانش‌آموز پایه دوم' },
];

export default function ParentStories() {
  const [offset, setOffset] = useState(0);
  const visible = stories.map((_, index) => stories[(index + offset) % stories.length]);
  return <section dir="rtl" className="w-full p-10">
    <div className="mb-5 flex items-center justify-between"><Text varient="h4" className="font-black">نظر والدین درباره کاما</Text><div className="flex gap-2"><Button variant="secondary" aria-label="نظرهای قبلی" className="size-10 p-0!" onClick={() => setOffset((offset + stories.length - 1) % stories.length)}><ChevronRight className="size-4" /></Button><Button variant="secondary" aria-label="نظرهای بعدی" className="size-10 p-0!" onClick={() => setOffset((offset + 1) % stories.length)}><ChevronLeft className="size-4" /></Button></div></div>
    <p className="mb-3 text-xs text-muted-foreground">نمونه متن نمایشی؛ این نظرها تجربه تأییدشده کاربران نیستند.</p>
    <div className="grid gap-3 md:grid-cols-3">{visible.map((story) => <article key={story.name} className="flex min-h-44 flex-col rounded-2xl border border-white/70 bg-card p-5 shadow-card"><p className="flex-1 leading-7 text-foreground">«{story.quote}»</p><div className="mt-4 flex items-end justify-between"><div><h3 className="font-bold">{story.name}</h3><p className="text-xs text-muted-foreground">{story.detail}</p></div><div className="flex text-amber-500" aria-label="امتیاز پنج از پنج">{Array.from({ length: 5 }, (_, i) => <Star key={i} className="size-4 fill-current" />)}</div></div></article>)}</div>
  </section>;
}
