import { twMerge } from 'tailwind-merge';
import { clsx, type ClassValue } from 'clsx';

export function cn(...input: ClassValue[]): string {
  return twMerge(clsx(input));
}
