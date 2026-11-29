import { cn } from '@/lib/cn';

/** Marks a module or control that is not yet available. Always paired with text, never colour alone. */
export function PlannedTag({ className, inverse = false }: { readonly className?: string; readonly inverse?: boolean }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-xs border border-dashed px-1 text-2xs font-medium tracking-wide uppercase',
        inverse ? 'border-navy-400 text-navy-300' : 'border-neutral-400 text-neutral-500',
        className,
      )}
    >
      Planned
    </span>
  );
}
