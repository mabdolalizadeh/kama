import CardBox from 'src/components/shared/CardBox';

export const RecentTransaction = () => {
  const timelineData = [
    {
      key: 'timeline1',
      time: '۱۰:۳۰',
      desc: 'بازدید پروفایل مدرسه در هفته جاری افزایش یافت',
      isSale: false,
      borderColor: 'border-primary',
      isLastItem: false,
    },
    {
      key: 'timeline2',
      time: '۱۱:۰۰',
      desc: 'نظر جدیدی برای مدرسه ثبت شد',
      isSale: true,
      borderColor: 'border-info',
      isLastItem: false,
    },
    {
      key: 'timeline3',
      time: '۰۹:۰۰',
      desc: 'پرونده ارزیابی مدرسه بروزرسانی شد',
      isSale: false,
      borderColor: 'border-success',
      isLastItem: false,
    },
    {
      key: 'timeline4',
      time: '۱۰:۳۰',
      desc: 'نظر جدیدی برای مدرسه ثبت شد',
      isSale: true,
      borderColor: 'border-warning',
      isLastItem: false,
    },
    {
      key: 'timeline5',
      time: '۱۰:۳۰',
      desc: 'نظر جدیدی برای مدرسه ثبت شد',
      isSale: true,
      borderColor: 'border-error',
      isLastItem: false,
    },
    {
      key: 'timeline6',
      time: '۰۹:۰۰',
      desc: 'پروفایل مدرسه تکمیل شد',
      isSale: false,
      borderColor: 'border-success',
      isLastItem: true,
    },
  ];
  return (
    <CardBox className="h-full w-full ">
      <div>
        <h5 className="card-title">آخرین اعلان‌ها</h5>
        <p className="text-sm text-muted-foreground font-normal">
          تازه‌ترین رویدادهای مدرسه
        </p>
      </div>

      <div className="mt-6">
        {timelineData.map((item) => {
          return (
            <div key={item.key} className="flex gap-x-3">
              <div className="w-1/4 text-start">
                <span className="font-medium text-foreground dark:text-muted-foreground">{item.time}</span>
              </div>
              <div
                className={`relative ${
                  item.isLastItem ? 'after:hidden' : null
                } after:absolute after:top-7 after:bottom-0 after:start-3.5 after:w-px after:-translate-x-[0.5px] after:bg-border`}
              >
                <div className="relative z-1 w-7 h-7 flex justify-center items-center">
                  <div
                    className={`h-3 w-3 rounded-full bg-transparent border-2 ${item.borderColor}`}
                  ></div>
                </div>
              </div>
              <div className="w-1/4 grow pt-0.5 pb-6">
                {!item.isSale ? (
                  <p className="font-medium text-foreground dark:text-muted-foreground">{item.desc}</p>
                ) : (
                  <div>
                    <h6>نظر جدیدی برای مدرسه ثبت شد</h6>
                    <span className="text-primary">بازخورد کاربران</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </CardBox>
  );
};
