import { useEffect, useState, type ReactNode } from 'react';
import BaseLayout from './BaseLayout';
import TopBar from '../components/data-display/TopBar';

interface MainLayoutProps {
  title?: string;
  children: ReactNode;
  active: string;
}

export default function MainLayout({title, children, active}:MainLayoutProps) {
    const [isScrolled, setIsScrolled] = useState(false);

    useEffect(() => {
        const updateScrollState = () => setIsScrolled(window.scrollY > 8);
        updateScrollState();
        window.addEventListener('scroll', updateScrollState, { passive: true });
        return () => window.removeEventListener('scroll', updateScrollState);
    }, []);

    return (
        <BaseLayout title={title}>
            <div className={`sticky top-0 z-50 w-full border-b transition-all duration-300 ${
                isScrolled
                    ? 'border-border/70 bg-background/85 shadow-soft backdrop-blur-md'
                    : 'border-transparent bg-transparent shadow-none backdrop-blur-0'
            }`}>
                <TopBar active={active} />
            </div>
            <main className="w-full flex-1">
                {children}
            </main>
        </BaseLayout>
    )
}
