const messages: Record<string, string> = {
 sampleNotice:'داده‌های این پنل نمایشی هستند و اطلاعات واقعی مدرسه نیستند.', dashboard:'داشبورد مدرسه', school:'دبیرستان مهر', profileCompletion:'درصد تکمیل پروفایل مدرسه',
};
export const useTranslation = () => (key: string) => messages[key] ?? key;
export const faNumber = (value: number) => new Intl.NumberFormat('fa-IR').format(value);
export const jalaliDate = (date = new Date()) => new Intl.DateTimeFormat('fa-IR-u-ca-persian',{dateStyle:'long'}).format(date);
