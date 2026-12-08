import { Link } from 'react-router';
const links = [
 { href:'/', title:'داشبورد' }, { href:'/school/profile', title:'اطلاعات مدرسه' },
 { href:'/evaluations/status', title:'وضعیت ارزیابی' }, { href:'/reviews', title:'نظرات کاربران' },
];
export default function Quicklinks() { return <div className="p-5 xl:border-s border-border"><h5 className="mb-4 text-xl font-semibold text-ld">دسترسی سریع</h5><ul>{links.map(link=><li className="mb-4" key={link.href}><Link className="text-sm font-semibold text-muted-foreground hover:text-primary" to={link.href}>{link.title}</Link></li>)}</ul></div> }
