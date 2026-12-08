# کاما | پنل مدیریت مدارس

رابط مدیریت فارسی و راست‌چین برای مالکان و نمایندگان مجاز مدارس. برنامه بر پایه کد واقعی نسخه React قالب Tailwind Admin و شاخه `dev` ساخته شده است؛ سورس اصلی قالب در `src/` حفظ شده و چیدمان، کتابخانه اجزا، مسیریابی، نوار کناری، سربرگ، صفحات ورود، جدول‌ها، فرم‌ها و نمودارهای خود قالب استفاده می‌شوند.

## پیش‌نیازها و راه‌اندازی

Node.js 20.19+ یا 22.12+ و npm لازم است.

```sh
npm install
npm run dev
npm run build
npm run lint
```

## ساختار

کد قالب در مسیرهای `src/layouts`, `src/components`, `src/views`, `src/routes` و `src/css` قرار دارد. فهرست مدرسه‌ای در `src/layouts/full/vertical/sidebar/sidebaritems.ts` تعریف شده و داده‌های نمایشی داشبورد در `src/components/dashboards/modern` هستند. فونت‌های Dastkhat و مجوزشان در `src/assets/fonts/dastkhat` نگهداری می‌شوند.

## داده نمونه و مجوز

شاخص‌ها، آمار، ارزیابی و دیدگاه‌های داشبورد داده‌های نمونه‌اند؛ هیچ API یا محاسبه رتبه‌بندی واقعی پیاده‌سازی نشده است. مجوز MIT قالب در `TAILWIND-ADMIN-LICENSE.md` و فایل راهنمای upstream در `TEMPLATE-README.md` ثبت شده‌اند.
