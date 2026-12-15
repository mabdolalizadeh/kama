import type { ReactNode } from 'react';
import { cn } from '../utils/cn';

interface PageContainerProps {
  className?: string;
  children: ReactNode;
}

export default function PageContainer({className, children}:PageContainerProps) {
    return (
        <div className={cn('flex justify-center items-center flex-col px-10', className)}>
            {children}
        </div>
    )
}
