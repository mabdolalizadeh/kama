import CardBox from 'src/components/shared/CardBox';
import { Eye, Star, ShieldCheck, MessageSquare, Users } from 'lucide-react';
import { Link } from 'react-router';

const items = [
 { title:'بازدید پروفایل مدرسه', value:'۲٬۴۸۶', icon:Eye, tone:'text-primary bg-lightprimary', href:'/reports/views' },
 { title:'رتبه مدرسه', value:'۱۲ در منطقه', icon:Star, tone:'text-warning bg-lightwarning', href:'/evaluations/rank' },
 { title:'امتیاز ارزیابی', value:'۸۶٫۴ از ۱۰۰', icon:ShieldCheck, tone:'text-success bg-lightsuccess', href:'/evaluations/results' },
 { title:'میانگین امتیاز کاربران', value:'۴٫۷ از ۵', icon:MessageSquare, tone:'text-secondary bg-lightsecondary', href:'/reviews' },
 { title:'تعداد نظرات کاربران', value:'۱۲۸ نظر', icon:Users, tone:'text-info bg-lightinfo', href:'/reviews' },
];
export const TopCards = () => <div className="grid grid-cols-2 gap-4 md:grid-cols-3 2xl:grid-cols-5">{items.map(item=><Link to={item.href} key={item.title}><CardBox className="h-full transition-shadow hover:shadow-md"><div className="flex items-center gap-3"><span className={`grid size-11 shrink-0 place-items-center rounded-xl ${item.tone}`}><item.icon size={21}/></span><div className="min-w-0"><p className="truncate text-xs text-muted-foreground">{item.title}</p><strong className="mt-1 block text-lg font-bold">{item.value}</strong></div></div></CardBox></Link>)}</div>;
