import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

/** Responsive page container that constrains content width and applies consistent gutters. */
export function Container({ children, className }: { readonly children: ReactNode; readonly className?: string }) {
  return <div className={cn('mx-auto w-full max-w-screen-2xl px-4 sm:px-6 lg:px-8', className)}>{children}</div>;
}
