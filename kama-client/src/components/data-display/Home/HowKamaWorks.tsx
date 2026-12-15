import { useState } from 'react';
import { motion, useReducedMotion, type Variants } from 'motion/react';
import { CheckCircle2, MessageSquareText, Scale, Search } from 'lucide-react';
import { SectionTitle } from '../../common/Headings';
import { IconBadge } from '../../common/IconBadge';
import { mapToPersian } from '../../../utils/numberMap';

const steps = [
  {
    title: 'جستجو کنید',
    detail: 'با فیلترهای متنوع، مدرسه موردنظر خود را پیدا کنید.',
    Icon: Search,
    tone: 'sage' as const,
  },
  {
    title: 'مقایسه کنید',
    detail: 'مدارس را بر اساس معیارهای مهم با هم مقایسه کنید.',
    Icon: Scale,
    tone: 'teal' as const,
  },
  {
    title: 'نظرات را بخوانید',
    detail: 'تجربه و دیدگاه خانواده‌ها را بررسی کنید.',
    Icon: MessageSquareText,
    tone: 'amber' as const,
  },
  {
    title: 'با اطمینان انتخاب کنید',
    detail: 'با اطلاعات کامل، بهترین تصمیم را بگیرید.',
    Icon: CheckCircle2,
    tone: 'green' as const,
  },
];

const glowColors = {
  sage: '#315b45',
  teal: '#086b62',
  green: '#247044',
  amber: '#9a6512',
} as const;

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 36, rotate: 0, scale: 0.92 },
  visible: (index: number) => ({
    opacity: 1,
    y: 0,
    rotate: [7, 2, -3, -8][index],
    scale: 1,
    transition: { type: 'spring', stiffness: 150, damping: 17, delay: index * 0.1 },
  }),
};

export default function HowKamaWorks() {
  const [activeStep, setActiveStep] = useState(0);
  const reduceMotion = useReducedMotion();

  return (
    <section dir="rtl" className="w-full overflow-hidden">
      <div className="mx-auto">
        <div className="mb-9 flex items-center gap-3">
          <SectionTitle
            title="کاما چگونه به شما کمک می‌کند؟"
            subtitle="از جستجو تا انتخاب، چهار قدم ساده کنار شما هستیم."
          />
        </div>

        <div className="relative isolate rounded-4xl border border-border/60 bg-card/70 px-4 py-7 shadow-card sm:px-8 sm:py-9">
          <div className="relative grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0">
            {steps.map(({ title, detail, Icon, tone }, index) => {
              const isActive = activeStep === index;
              return (
                <motion.button
                  key={title}
                  type="button"
                  aria-pressed={isActive}
                  onFocus={() => setActiveStep(index)}
                  onHoverStart={() => setActiveStep(index)}
                  onClick={() => setActiveStep(index)}
                  custom={index}
                  variants={cardVariants}
                  initial={reduceMotion ? false : 'hidden'}
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.2 }}
                  animate={
                    reduceMotion
                      ? undefined
                      : {
                          y: isActive ? -12 : 0,
                          rotate: isActive ? 0 : [7, 2, -3, -8][index],
                          scale: isActive ? 1.035 : 1,
                          zIndex: isActive ? 10 : 1,
                        }
                  }
                  whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                  transition={{ type: 'spring', stiffness: 240, damping: 19, mass: 0.7 }}
                  className={`group relative flex min-h-52 w-full flex-col items-start overflow-hidden rounded-3xl border px-5 py-5 text-right shadow-[0_10px_28px_-18px_rgba(40,62,45,0.35)] outline-none transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 lg:min-h-60 lg:-mx-2 lg:w-[calc(100%+1rem)] ${isActive ? 'border-primary/25 bg-background shadow-[0_18px_35px_-20px_rgba(40,62,45,0.4)]' : 'border-border/70 bg-background/90 hover:border-primary/20'}`}
                >
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute -left-7 -top-10 size-32 rounded-full blur-2xl transition-opacity duration-300 ${isActive ? 'opacity-15' : 'opacity-[0.07]'}`}
                    style={{ backgroundColor: glowColors[tone] }}
                  />
                  <div className="relative flex w-full items-center justify-between">
                    <IconBadge
                      Icon={Icon}
                      tone={tone}
                      className="size-12 rounded-2xl border-white/70 shadow-none"
                      iconClassName="size-5"
                    />
                    <span
                      className={`font-sans text-4xl font-black leading-none transition-colors ${isActive ? 'text-primary/30' : 'text-muted-foreground/20'}`}
                    >
                      {mapToPersian(index + 1)}
                    </span>
                  </div>
                  <div className="relative mt-auto pt-7">
                    <p
                      className={`font-black transition-colors ${isActive ? 'text-primary' : 'text-foreground'}`}
                    >
                      {title}
                    </p>
                    <p className="mt-2 text-sm leading-7 text-muted-foreground">{detail}</p>
                  </div>
                  <span
                    aria-hidden="true"
                    className={`absolute bottom-0 right-5 h-1 rounded-full bg-accent transition-all duration-300 ${isActive ? 'w-12' : 'w-0'}`}
                  />
                </motion.button>
              );
            })}
          </div>
          <div className="relative mt-6 flex justify-center gap-2" aria-label="انتخاب مرحله">
            {steps.map((step, index) => (
              <button
                key={step.title}
                type="button"
                onClick={() => setActiveStep(index)}
                aria-label={`مرحله ${index + 1}: ${step.title}`}
                aria-current={activeStep === index ? 'step' : undefined}
                className={`h-1.5 rounded-full transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary ${activeStep === index ? 'w-8 bg-primary' : 'w-1.5 bg-primary/20 hover:bg-primary/40'}`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
