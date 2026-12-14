import { uniqueId } from 'lodash';

export interface ChildItem { id: string; name: string; url?: string; icon?: string; children?: ChildItem[]; isPro?: boolean; disabled?: boolean }
export interface MenuItem { heading?: string; children?: ChildItem[] }

const SidebarContent: MenuItem[] = [
  { heading: 'نمای کلی', children: [{ id: uniqueId(), name: 'داشبورد', icon: 'solar:widget-2-linear', url: '/' }] },
  { heading: 'مدیریت مدرسه', children: [
    { id: uniqueId(), name: 'فهرست مدارس', icon: 'solar:buildings-2-linear', url: '/admin/schools' },
    { id: uniqueId(), name: 'اطلاعات مدرسه', icon: 'solar:buildings-2-linear', url: '/school/profile' },
    { id: uniqueId(), name: 'امکانات و خدمات', icon: 'solar:widget-4-linear', url: '/school/facilities' },
    { id: uniqueId(), name: 'گالری تصاویر', icon: 'solar:gallery-linear', url: '/school/gallery' },
    { id: uniqueId(), name: 'اطلاعات تماس و موقعیت مکانی', icon: 'solar:map-point-linear', url: '/school/location' },
  ] },
  { heading: 'ارزیابی و رتبه‌بندی', children: [
    { id: uniqueId(), name: 'وضعیت ارزیابی', icon: 'solar:clipboard-check-linear', url: '/evaluations/status' },
    { id: uniqueId(), name: 'سنجه‌های ارزیابی', icon: 'solar:checklist-minimalistic-linear', url: '/evaluations/metrics' },
    { id: uniqueId(), name: 'نتایج ارزیابی', icon: 'solar:chart-square-linear', url: '/evaluations/results' },
    { id: uniqueId(), name: 'رتبه مدرسه', icon: 'solar:cup-star-linear', url: '/evaluations/rank' },
  ] },
  { heading: 'نظرات و بازخوردها', children: [
    { id: uniqueId(), name: 'نظرات کاربران', icon: 'solar:chat-round-line-linear', url: '/reviews' },
    { id: uniqueId(), name: 'پاسخ به نظرات', icon: 'solar:chat-round-check-linear', url: '/reviews/reply' },
  ] },
  { heading: 'گزارش‌ها و آمار', children: [
    { id: uniqueId(), name: 'آمار بازدید', icon: 'solar:eye-linear', url: '/reports/views' },
    { id: uniqueId(), name: 'عملکرد مدرسه', icon: 'solar:chart-2-linear', url: '/reports/performance' },
  ] },
  { heading: 'مدیریت حساب', children: [
    { id: uniqueId(), name: 'پروفایل کاربری', icon: 'solar:user-circle-linear', url: '/user-profile' },
    { id: uniqueId(), name: 'تنظیمات حساب', icon: 'solar:settings-linear', url: '/settings' },
    { id: uniqueId(), name: 'اعلان‌ها', icon: 'solar:bell-linear', url: '/notifications' },
    { id: uniqueId(), name: 'خروج از حساب', icon: 'solar:logout-2-linear', url: '/auth/auth2/login' },
  ] },
];
export default SidebarContent;
