import { Building2, MapPin, Minus, Plus, Star } from 'lucide-react';
import { motion } from 'motion/react';
import SchoolImage from '../../../assets/school.png';
import { mapToPersian } from '../../../utils/numberMap';
import Button from '../../common/Button';
import Text from '../../common/Headings';

interface NearbySchoolsProps {
  location: { lat: number; long: number; accuracy: number } | null;
  loading: boolean;
  error: string | null;
  onLocate: () => void;
}

const schools = [
  { name: 'دبستان پویش', district: 'منطقه ۵، نیاوران', rate: 4.8, position: 'left-[25%] top-[35%]' },
  { name: 'مدرسه غیردولتی خرد', district: 'منطقه ۲، سعادت‌آباد', rate: 4.6, position: 'left-[68%] top-[24%]' },
  { name: 'دبیرستان دانا', district: 'منطقه ۳، ونک', rate: 4.5, position: 'left-[47%] top-[68%]' },
];

export default function NearbySchools({ location, loading, error, onLocate }: NearbySchoolsProps) {
  return (
    <motion.section dir="rtl" className="grid w-full gap-5 p-10 lg:grid-cols-[0.85fr_1.25fr]"
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}>
      {/* schools */}
      <div className="flex flex-col overflow-hidden rounded-3xl border border-white/70 bg-card p-4 shadow-card">
          <Text varient="h4" className="font-black">مدارس نزدیک شما روی نقشه</Text>
          <div className="my-2 flex items-center justify-between gap-2 text-xs text-muted-foreground" aria-live="polite">
            <span>{loading ? 'در حال دریافت موقعیت شما…' : location ? `موقعیت شما دریافت شد (${location.lat.toFixed(3)}, ${location.long.toFixed(3)})` : error ?? 'برای دیدن موقعیت خود روی نقشه، مکان‌یابی را فعال کنید.'}</span>
            {!location && <button type="button" onClick={onLocate} disabled={loading} className="shrink-0 rounded-full bg-muted px-3 py-1 font-bold disabled:opacity-60">{loading ? 'در حال دریافت…' : 'مکان‌یابی من'}</button>}
          </div>

        {schools.map((school) => <article key={school.name} className="flex items-center gap-3 border-b border-border/70 py-3 last:border-0">
          <img src={SchoolImage} alt="" className="size-14 rounded-xl object-cover" />
          <div className="min-w-0 flex-1"><Text varient="p" className="truncate font-bold">{school.name}</Text><span className="flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="size-3" />{school.district}</span></div>
          <span className="flex items-center gap-1 rounded-full bg-muted px-2 py-1 text-sm font-bold"><Star className="size-3 fill-amber-500 text-amber-500" />{mapToPersian(school.rate)}</span>
        </article>)}
        <Button variant="secondary" className="mt-auto w-full">مشاهده در نقشه کامل <MapPin className="size-4" /></Button>
      </div>

      {/* map */}
      <div className="overflow-hidden rounded-3xl border border-white/70 bg-card p-4 shadow-card">
        <div className="mb-3 flex items-center justify-between">
          <MapPin className="size-5 text-accent" />
        </div>
        <div role="img" aria-label="پیش‌نمایش نمای نقشه و موقعیت مدارس" className="relative min-h-64 overflow-hidden rounded-2xl bg-[#e8e5d7] sm:min-h-80">

          <div className="absolute inset-0 opacity-70" style={{ backgroundImage: 'linear-gradient(28deg, transparent 47%, #fff 48%, #fff 50%, transparent 51%), linear-gradient(118deg, transparent 45%, #fff 46%, #fff 48%, transparent 49%), linear-gradient(90deg, transparent 48%, #d2dfc5 49%, #d2dfc5 57%, transparent 58%)', backgroundSize: '110px 90px, 140px 110px, 100% 100%' }} />
          {location && <span className="absolute left-1/2 top-1/2 z-10 grid size-5 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-sky-600 ring-4 ring-sky-200/70" aria-label="موقعیت شما"><span className="size-2 rounded-full bg-white" /></span>}
          {schools.map((school, index) => <span key={school.name} className={`school-marker absolute ${school.position} z-10 grid size-11 place-items-center rounded-full border-4 border-white shadow-elevated ${index === 1 ? 'bg-accent text-white' : 'bg-primary text-primary-foreground'}`} style={{animationDelay: `${index * 180}ms`}}><Building2 className="size-5" /></span>)}
          <div className="absolute bottom-3 left-3 grid overflow-hidden rounded-xl border border-border bg-card shadow-card">
            <button type="button" aria-label="بزرگ‌نمایی نقشه" className="grid size-10 place-items-center"><Plus className="size-4" /></button>
            <button type="button" aria-label="کوچک‌نمایی نقشه" className="grid size-10 place-items-center border-t border-border"><Minus className="size-4" /></button>
          </div>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">{location ? 'نقطه آبی موقعیت فعلی شما را نشان می‌دهد؛ نشانگرهای مدرسه نمونه هستند.' : 'پیش‌نمایش نقشه؛ نمایش موقعیت‌ها نمونه است.'}</p>
      </div>
    </motion.section>
  );
}
