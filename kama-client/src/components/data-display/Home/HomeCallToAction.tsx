import { motion } from 'motion/react';
import bagSvg from '../../../assets/bag.svg';

export default function HomeCallToAction() {
  return (
    <motion.section
      dir="rtl"
      className="relative flex w-full flex-col items-center justify-between gap-5 overflow-hidden rounded-4xl mt-10 bg-primary p-10 text-center text-primary-foreground shadow-elevated md:flex-row md:text-right"
      initial={{ opacity: 0, y: 30, scale: 0.98 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
    >
      <div>
        <img src={bagSvg} alt="" width={150} className='invert' />
      </div>
      <div className="relative z-10">
        <h2 className="text-2xl font-black sm:text-3xl">
          همین حالا مدرسه مناسب فرزندتان را پیدا کنید
        </h2>
        <p className="mt-2 text-sm text-primary-foreground/80">
          جستجو، مقایسه و انتخاب آگاهانه در کاما
        </p>
      </div>
      <a
        href="/"
        className="relative z-10 inline-flex min-h-11 items-center gap-2 rounded-full bg-card px-6 py-2 font-bold text-primary"
      >
        ورود / ثبت‌نام رایگان <span aria-hidden="true">←</span>
      </a>
      <div
        aria-hidden="true"
        className="absolute -bottom-16 -left-10 size-44 rounded-full border-[24px] border-accent/70"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-20 -left-4 size-36 rounded-full border-[20px] border-secondary/80"
      />
    </motion.section>
  );
}
