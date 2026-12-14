import { useEffect, useState, type ReactNode } from 'react';
import BaseLayout from './BaseLayout';
import TopBar from '../components/data-display/Home/TopBar';

interface MainLayoutProps {
  title?: string;
  children: ReactNode;
  active: string;
  className?:string;
}

export default function MainLayout({title, children, active, className}:MainLayoutProps) {
    const [isScrolled, setIsScrolled] = useState(false);

    useEffect(() => {
        const updateScrollState = () => setIsScrolled(window.scrollY > 8);
        updateScrollState();
        window.addEventListener('scroll', updateScrollState, { passive: true });
        return () => window.removeEventListener('scroll', updateScrollState);
    }, []);

    return (
        <BaseLayout title={title} className={className}>
            <div className={`sticky top-0 z-50 w-full border-b transition-all duration-300 ${
                isScrolled
                    ? 'border-border/70 bg-background/85 shadow-soft backdrop-blur-md'
                    : 'border-transparent bg-transparent shadow-none backdrop-blur-0'
            }`}>
                <TopBar active={active} />
            </div>
            <main className="flex w-full flex-1 flex-col gap-10">
                {children}
            </main>
        </BaseLayout>
    )
}
