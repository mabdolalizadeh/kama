import { Building2, MapPin, Minus, Plus, Star } from 'lucide-react';
import SchoolImage from '../../../assets/school.png';
import { mapToPersian } from '../../../utils/numberMap';
import Button from '../../common/Button';
import Text from '../../common/Headings';

const schools = [
  { name: 'دبستان پویش', district: 'منطقه ۵، نیاوران', rate: 4.8, position: 'left-[25%] top-[35%]' },
  { name: 'مدرسه غیردولتی خرد', district: 'منطقه ۲، سعادت‌آباد', rate: 4.6, position: 'left-[68%] top-[24%]' },
  { name: 'دبیرستان دانا', district: 'منطقه ۳، ونک', rate: 4.5, position: 'left-[47%] top-[68%]' },
];

export default function NearbySchools() {
  return (
    <section dir="rtl" className="grid w-full gap-5 p-10 lg:grid-cols-[1.25fr_0.85fr]">
      <div className="overflow-hidden rounded-3xl border border-white/70 bg-card p-4 shadow-card">
        <div className="mb-3 flex items-center justify-between">
          <Text varient="h4" className="font-black">مدارس نزدیک شما روی نقشه</Text>
          <MapPin className="size-5 text-accent" />
        </div>
        <div role="img" aria-label="پیش‌نمایش نمای نقشه و موقعیت مدارس" className="relative min-h-64 overflow-hidden rounded-2xl bg-[#e8e5d7] sm:min-h-80">
          <div className="absolute inset-0 opacity-70" style={{ backgroundImage: 'linear-gradient(28deg, transparent 47%, #fff 48%, #fff 50%, transparent 51%), linear-gradient(118deg, transparent 45%, #fff 46%, #fff 48%, transparent 49%), linear-gradient(90deg, transparent 48%, #d2dfc5 49%, #d2dfc5 57%, transparent 58%)', backgroundSize: '110px 90px, 140px 110px, 100% 100%' }} />
          {schools.map((school, index) => <span key={school.name} className={`absolute ${school.position} z-10 grid size-11 place-items-center rounded-full border-4 border-white shadow-elevated ${index === 1 ? 'bg-accent text-white' : 'bg-primary text-primary-foreground'}`}><Building2 className="size-5" /></span>)}
          <div className="absolute bottom-3 left-3 grid overflow-hidden rounded-xl border border-border bg-card shadow-card">
            <button type="button" aria-label="بزرگ‌نمایی نقشه" className="grid size-10 place-items-center"><Plus className="size-4" /></button>
            <button type="button" aria-label="کوچک‌نمایی نقشه" className="grid size-10 place-items-center border-t border-border"><Minus className="size-4" /></button>
          </div>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">پیش‌نمایش نقشه؛ نمایش موقعیت‌ها نمونه است.</p>
      </div>
      <div className="flex flex-col overflow-hidden rounded-3xl border border-white/70 bg-card p-4 shadow-card">
        {schools.map((school) => <article key={school.name} className="flex items-center gap-3 border-b border-border/70 py-3 last:border-0">
          <img src={SchoolImage} alt="" className="size-14 rounded-xl object-cover" />
          <div className="min-w-0 flex-1"><Text varient="p" className="truncate font-bold">{school.name}</Text><span className="flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="size-3" />{school.district}</span></div>
          <span className="flex items-center gap-1 rounded-full bg-muted px-2 py-1 text-sm font-bold"><Star className="size-3 fill-amber-500 text-amber-500" />{mapToPersian(school.rate)}</span>
        </article>)}
        <Button variant="secondary" className="mt-auto w-full">مشاهده در نقشه کامل <MapPin className="size-4" /></Button>
      </div>
    </section>
  );
}
