import type { ComponentProps, ReactNode } from 'react';
import { motion } from 'motion/react';
import { cn } from '../../utils/cn';

type Variant = 'primary' | 'secondary' | 'outlined' | 'ghost';

interface ButtonProps extends Omit<ComponentProps<typeof motion.button>, 'children'> {
  variant?: Variant;
  children: ReactNode;
}

const styles: Record<Variant, string> = {
  primary: 'bg-primary text-primary-foreground hover:bg-primary/90',
  secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
  outlined: 'border border-primary bg-transparent text-primary hover:bg-primary/10',
  ghost: 'bg-transparent text-primary hover:bg-primary/10',
};

export default function Button({
  variant = 'primary',
  children,
  className,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <motion.button
      className={cn(
        'rounded-full px-4 py-2 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
        styles[variant],
        className,
      )}
      type={type}
      {...props}
      whileTap={{scale: 0.9}}
    >
      {children}
    </motion.button>
  );
}
