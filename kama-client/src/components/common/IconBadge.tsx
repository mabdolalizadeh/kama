import type { LucideIcon } from 'lucide-react';
import type { Icon as PhosphorIcon } from '@phosphor-icons/react';
import type { HTMLAttributes } from 'react';
import { cn } from '../../utils/cn';

interface IconBadgeProps extends HTMLAttributes<HTMLSpanElement> {
  Icon: LucideIcon | PhosphorIcon;
  iconClassName?: string;
  tone?: 'sage' | 'teal' | 'green' | 'rose' | 'blue' | 'violet' | 'amber' | 'plain';
}

const tones = {
  sage: { backgroundColor: '#dce8d8', color: '#315b45' },
  teal: { backgroundColor: '#c9eee7', color: '#086b62' },
  green: { backgroundColor: '#d4eedc', color: '#247044' },
  rose: { backgroundColor: '#f8dfe3', color: '#a43e58' },
  blue: { backgroundColor: '#d9eafb', color: '#285e9a' },
  violet: { backgroundColor: '#e9e0f8', color: '#6946a0' },
  amber: { backgroundColor: '#faecc8', color: '#9a6512' },
  plain: { backgroundColor: 'transparent', color: 'inherit' },
} as const;

export function IconBadge({
  Icon,
  iconClassName,
  className,
  tone = 'sage',
  style,
  ...props
}: IconBadgeProps) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex size-10 shrink-0 items-center justify-center rounded-2xl border border-white/80 text-primary shadow-soft transition-colors',
        className,
      )}
      style={{ ...tones[tone], ...style }}
      {...props}
    >
      <Icon className={cn('size-4.5', iconClassName)} />
    </span>
  );
}
