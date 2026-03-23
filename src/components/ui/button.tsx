import * as React from 'react';

import { cn } from '@/lib/utils';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline';
}

const variantClass: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary:
    'bg-zinc-900 text-zinc-50 shadow-sm hover:bg-zinc-800 active:bg-zinc-900/90 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white dark:active:bg-zinc-100/90',
  outline:
    'border border-zinc-200/90 bg-transparent text-zinc-700 shadow-sm hover:bg-zinc-50 active:bg-zinc-100/80 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-900 dark:active:bg-zinc-900/80',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', type = 'button', disabled, ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      disabled={disabled}
      className={cn(
        'inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-lg px-3.5 text-[13px] font-medium leading-none tracking-tight transition-[color,background-color,border-color,transform] duration-150 ease-out',
        'active:scale-[0.98]',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400/50 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-zinc-500/50 dark:focus-visible:ring-offset-zinc-950',
        'disabled:pointer-events-none disabled:opacity-40',
        variantClass[variant],
        className,
      )}
      {...props}
    />
  ),
);

Button.displayName = 'Button';
