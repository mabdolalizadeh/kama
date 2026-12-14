import { Camera, Send, Play } from 'lucide-react';
import Logo from '../../../assets/logo.svg?react';

export function HomeCallToAction() {
  return <section dir="rtl" className="relative flex w-full flex-col items-center justify-between gap-5 overflow-hidden rounded-[2rem] bg-primary p-10 text-center text-primary-foreground shadow-elevated md:flex-row md:text-right">
    <div className="relative z-10"><h2 className="text-2xl font-black sm:text-3xl">همین حالا مدرسه مناسب فرزندتان را پیدا کنید</h2><p className="mt-2 text-sm text-primary-foreground/80">جستجو، مقایسه و انتخاب آگاهانه در کاما</p></div>
    <a href="/" className="relative z-10 inline-flex min-h-11 items-center gap-2 rounded-full bg-card px-6 py-2 font-bold text-primary">ورود / ثبت‌نام رایگان <span aria-hidden="true">←</span></a>
    <div aria-hidden="true" className="absolute -bottom-16 -left-10 size-44 rounded-full border-[24px] border-accent/70" />
    <div aria-hidden="true" className="absolute -bottom-20 -left-4 size-36 rounded-full border-[20px] border-secondary/80" />
  </section>;
}

export default function HomeFooter() {
  return <footer dir="rtl" className="mt-10 w-full bg-primary text-primary-foreground"><div className="mx-auto grid max-w-6xl gap-8 px-6 py-8 sm:grid-cols-2 lg:grid-cols-4">
    <div><Logo className="h-14 w-20 brightness-0 invert" /><p className="mt-3 text-sm leading-7 text-primary-foreground/75">انتخاب مدرسه، با آگاهی و اطمینان</p></div>
    <div><h2 className="font-bold">مدارس</h2><a href="/schools" className="mt-2 block text-sm text-primary-foreground/75">جستجوی مدارس</a><a href="/compare" className="mt-1 block text-sm text-primary-foreground/75">مقایسه مدارس</a></div>
    <div><h2 className="font-bold">درباره کاما</h2><a href="/about-us" className="mt-2 block text-sm text-primary-foreground/75">داستان ما</a><a href="/about-us" className="mt-1 block text-sm text-primary-foreground/75">حریم خصوصی</a></div>
    <div><h2 className="font-bold">پشتیبانی</h2><a href="mailto:info@kama.ir" className="mt-2 block text-sm text-primary-foreground/75">تماس با ما</a><div className="mt-4 flex gap-4"><a href="#instagram" aria-label="اینستاگرام"><Camera /></a><a href="#telegram" aria-label="تلگرام"><Send /></a><a href="#youtube" aria-label="یوتیوب"><Play /></a></div></div>
  </div></footer>;
}
