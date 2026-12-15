import { useState } from 'react';
import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
import Button from '../../common/Button';
import { SectionTitle } from '../../common/Headings';

type ParentStory = {
  name: string;
  detail: string;
  quote: string;
};

const stories: ParentStory[] = [
  {
    quote: 'اطلاعات جامع و مقایسه‌ای کاما، انتخاب مدرسه را برای ما خیلی ساده‌تر و مطمئن‌تر کرد.',
    name: 'مریم حسینی',
    detail: 'مادر دانش‌آموز پایه پنجم',
  },
  {
    quote: 'خیلی خوبه که می‌تونیم نظرات سایر والدین رو بخونیم و با آگاهی بیشتری تصمیم بگیریم.',
    name: 'علی رضایی',
    detail: 'پدر دانش‌آموز پایه هفتم',
  },
  {
    quote: 'رابط کاربری ساده و اطلاعات کامل مدارس، کمک کرد انتخاب بهتری برای فرزندمان داشته باشیم.',
    name: 'نگار طاهری',
    detail: 'مادر دانش‌آموز پایه دوم',
  },
  {
    quote: 'مقایسه شرایط و امکانات مدارس در یک جا، وقت زیادی از ما ذخیره کرد.',
    name: 'رضا محمدی',
    detail: 'پدر دانش‌آموز پایه چهارم',
  },
  {
    quote: 'توانستیم با توجه به نیازهای فرزندمان، گزینه‌های مناسب‌تری پیدا کنیم.',
    name: 'الهام کریمی',
    detail: 'مادر دانش‌آموز پایه ششم',
  },
  {
    quote: 'خواندن تجربه خانواده‌های دیگر، دید بهتری برای تصمیم‌گیری به ما داد.',
    name: 'سارا احمدی',
    detail: 'مادر دانش‌آموز پایه اول',
  },
  {
    quote: 'اطلاعات واضح مدارس باعث شد انتخابمان را با اطمینان بیشتری انجام دهیم.',
    name: 'امیر کاظمی',
    detail: 'پدر دانش‌آموز پایه سوم',
  },
  {
    quote: 'جست‌وجو و بررسی مدارس برایمان خیلی ساده‌تر و منظم‌تر شد.',
    name: 'بهاره صادقی',
    detail: 'مادر دانش‌آموز پایه هشتم',
  },
];

const storiesPerPage = 4;

export default function ParentStories() {
  const [offset, setOffset] = useState(0);

  const pageCount = Math.ceil(stories.length / storiesPerPage);
  const visible = Array.from({ length: storiesPerPage }, (_, index) =>
    stories[(offset * storiesPerPage + index) % stories.length],
  );

  const navigate = (direction: number): void => {
    setOffset((current) => (current + direction + pageCount) % pageCount);
  };

  return (
    <section dir="rtl" aria-labelledby="parent-stories-title" className="w-full py-16 lg:px-12">
      <div className="mx-auto ">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div className="space-y-2">
            <SectionTitle
              title="نظر والدین درباره کاما"
              subtitle="تجربه‌های والدین، دیدگاه‌های متفاوت و اهمیت انتخاب آگاهانه مدرسه برای آینده فرزندان."
            />
          </div>

          <div className="flex shrink-0 gap-2">
            <Button
              variant="secondary"
              aria-label="نظر قبلی"
              className="size-10 rounded-xl p-0!"
              onClick={() => navigate(-1)}
            >
              <ChevronRight className="size-4" />
            </Button>

            <Button
              variant="secondary"
              aria-label="نظر بعدی"
              className="size-10 rounded-xl p-0!"
              onClick={() => navigate(1)}
            >
              <ChevronLeft className="size-4" />
            </Button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          {visible.map((story, index) => (
            <article
              key={`${story.name}-${offset}-${index}`}
              className="
                group relative flex min-h-52 flex-col
                overflow-hidden rounded-3xl
                border border-border/60 bg-card
                p-6 shadow-card
                transition-all duration-300
                hover:-translate-y-1
                hover:border-primary/20
                hover:shadow-lg
              "
            >
              <div className="pointer-events-none absolute -left-2 -top-5 select-none text-8xl font-black leading-none text-primary/5">
                ”
              </div>

              <div className="mb-5 flex gap-1 text-amber-500" aria-label="امتیاز پنج از پنج">
                {Array.from({ length: 5 }, (_, index) => (
                  <Star key={index} className="size-4 fill-current" aria-hidden="true" />
                ))}
              </div>

              <blockquote className="relative flex-1 text-sm leading-8 text-foreground">
                «{story.quote}»
              </blockquote>

              <div className="mt-6 flex items-center gap-3 border-t border-border/60 pt-4">
                <div
                  className="
                    flex size-11 shrink-0 items-center justify-center
                    rounded-2xl bg-primary/10
                    font-bold text-primary
                  "
                  aria-hidden="true"
                >
                  {story.name.charAt(0)}
                </div>

                <div className="min-w-0">
                  <h3 className="truncate text-sm font-bold text-primary">{story.name}</h3>

                  <p className="mt-1 text-xs text-muted-foreground">{story.detail}</p>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-7 flex justify-center gap-1.5">
          {Array.from({ length: pageCount }, (_, index) => (
            <button
              key={index}
              type="button"
              aria-label={`نمایش مجموعه نظر ${index + 1}`}
              aria-current={offset === index ? 'true' : undefined}
              onClick={() => setOffset(index)}
              className={`
                h-1.5 rounded-full transition-all duration-300
                ${offset === index ? 'w-7 bg-primary' : 'w-1.5 bg-primary/20 hover:bg-primary/40'}
              `}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
