import { Award, Coins, MapPin, UsersRound, University } from 'lucide-react';
import { SectionTitle } from '../../common/Headings';
import { IconBadge } from '../../common/IconBadge';
import { motion } from 'motion/react';

const criteria = [
  { title: 'کیفیت آموزشی', detail: 'عملکرد و نتایج آموزشی مدارس', Icon: Award },
  { title: 'امکانات و فضاها', detail: 'آزمایشگاه، کتابخانه و ورزش', Icon: University },
  { title: 'نظر والدین', detail: 'تجربه واقعی خانواده‌ها', Icon: UsersRound },
  { title: 'بازه شهریه', detail: 'اطلاع از حدود هزینه‌ها', Icon: Coins },
  { title: 'فاصله و دسترسی', detail: 'موقعیت دقیق و مسیرهای دسترسی', Icon: MapPin },
];

export default function WhyKama() {
  return (
    <motion.section
      dir="rtl"
      className="w-full self-stretch px-10 lg:px-12"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.18 }}
      variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.12 } } }}
    >
      <div className="w-full">
        <SectionTitle
          title="چرا کاما برای انتخاب مدرسه؟"
          subtitle="مقایسه‌ای دقیق و شفاف بین مدارس، بر اساس مهم‌ترین معیارها"
        />

        <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5 lg:gap-5">
          {criteria.map(({ title, detail, Icon }) => (
            <motion.article
              key={title}
              variants={{
                hidden: { opacity: 0, y: 26, scale: 0.97 },
                visible: {
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
                },
              }}
              className="
                group relative flex flex-col items-center
                gap-4 overflow-hidden rounded-3xl
                border border-border/60 bg-card
                px-4 py-7 text-center
                shadow-card
                transition-all duration-300 ease-out
                hover:-translate-y-1
                hover:border-primary/20
                hover:shadow-lg
              "
            >
              {/* Decorative background */}
              <div
                className="
                  pointer-events-none absolute -right-8 -top-8
                  size-24 rounded-full bg-primary/5
                  transition-transform duration-500
                  group-hover:scale-150
                "
              />

              <div className="relative">
                <IconBadge
                  Icon={Icon}
                  tone="sage"
                  className="
                    size-14 transition-transform duration-300
                    group-hover:scale-110

                  "
                />
              </div>

              <div className="relative space-y-2">
                <h3 className="font-bold text-primary">{title}</h3>

                <p className="text-xs leading-7 text-muted-foreground sm:text-sm">{detail}</p>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </motion.section>
  );
}
