import type { ComponentProps, ReactNode } from 'react';
import { motion } from 'motion/react';
import { cn } from '../../utils/cn';
import { ArrowLeft } from 'lucide-react';

export type ButtonVariant = 'primary' | 'secondary' | 'outlined' | 'ghost';

type ButtonProps = Omit<ComponentProps<typeof motion.button>, 'children'> & {
  variant?: ButtonVariant;
  children?: ReactNode;
};

const buttonVariants: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-primary-foreground hover:bg-primary/90',
  secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
  outlined: 'border border-primary bg-transparent text-primary hover:bg-primary/10',
  ghost: 'bg-transparent text-primary hover:bg-primary/10',
};

const buttonBase =
  'inline-flex min-h-10 items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50';

export default function Button({
  variant = 'primary',
  children,
  className,
  type = 'button',
  whileTap = { scale: 0.97 },
  ...props
}: ButtonProps) {
  return (
    <motion.button
      className={cn(buttonBase, buttonVariants[variant], className)}
      type={type}
      whileTap={whileTap}
      {...props}
    >
      {children}
    </motion.button>
  );
}

type IconButtonProps = Omit<ButtonProps, 'children' | 'aria-label'> & {
  icon: ReactNode;
  label: string;
};

export function IconButton({ icon, label, className, ...props }: IconButtonProps) {
  return (
    <Button {...props} aria-label={label} title={label} className={cn('size-10 !p-0', className)}>
      <span aria-hidden="true" className="size-5 [&>svg]:size-full">
        {icon}
      </span>
    </Button>
  );
}

interface ButtonGroupProps {
  children: ReactNode;
  className?: string;
  label?: string;
}

export function ButtonGroup({ children, className, label }: ButtonGroupProps) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        'inline-flex items-center gap-1 rounded-full border border-border bg-card p-1 shadow-soft [&>button]:min-h-9 [&>button]:rounded-full [&>button]:px-3',
        className,
      )}
    >
      {children}
    </div>
  );
}

interface ArrowButtonProps extends Omit<ComponentProps<typeof Button>, 'children'> {
  children: ReactNode;
}

export function ArrowButton({ children, className, ...props }: ArrowButtonProps) {
  return (
    <Button
      className={cn('group', className)}
      {...props}
    >
      {children}
      <ArrowLeft
        size={15}
        className="transition-transform duration-300 ease-out group-hover:-translate-x-1 group-focus-visible:-translate-x-1"
      />
    </Button>
  );
}
