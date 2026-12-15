import type { AnchorHTMLAttributes, HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../utils/cn';

type Variant = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'p' | 'a';

type HeadingProps = {
  children: ReactNode;
  className?: string;
  varient?: Variant;
} & Omit<HTMLAttributes<HTMLElement>, 'className' | 'children'> &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'className' | 'children'>;

const styles: Record<Variant, string> = {
  h1: 'text-4xl font-black leading-tight sm:text-5xl',
  h2: 'text-3xl font-bold leading-tight sm:text-4xl',
  h3: 'text-2xl font-bold leading-snug sm:text-3xl',
  h4: 'text-xl font-semibold leading-snug sm:text-2xl',
  h5: 'text-md font-semibold leading-snug sm:text-xl',
  p: 'text-base leading-7',
  a: 'text-inherit underline-offset-4 hover:underline',
};

export default function Text({ children, className, varient = 'p', ...props }: HeadingProps) {
  const classes = cn(styles[varient], className);

  switch (varient) {
    case 'h1':
      return (
        <h1 className={classes} {...props}>
          {children}
        </h1>
      );
    case 'h2':
      return (
        <h2 className={classes} {...props}>
          {children}
        </h2>
      );
    case 'h3':
      return (
        <h3 className={classes} {...props}>
          {children}
        </h3>
      );
    case 'h4':
      return (
        <h4 className={classes} {...props}>
          {children}
        </h4>
      );

    case 'h5':
      return (
        <h5 className={classes} {...props}>
          {children}
        </h5>
      );
    case 'p':
      return (
        <p className={classes} {...props}>
          {children}
        </p>
      );
    case 'a':
      return (
        <a className={classes} {...props}>
          {children}
        </a>
      );
  }
}

interface SectionTitleProps {
  title: string;
  subtitle: string;
  className?: string;
}

export function SectionTitle({ title, subtitle, className }: SectionTitleProps) {
  return (
    <div className={cn('flex items-start gap-3', className)}>
      <div className="w-20 h-1 bg-accent rounded-full mt-3" />
      <div>
        <Text varient="h4" className="font-black">
          {' '}
          {title}
        </Text>
        <Text varient="h5" className="text-muted-foreground">
          {subtitle}
        </Text>
      </div>
    </div>
  );
}
