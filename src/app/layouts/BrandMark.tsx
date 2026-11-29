import { cn } from '@/lib/cn';

/** Product wordmark. "LMOS" is a working product name pending branding decisions. */
export function BrandMark({ collapsed = false }: { readonly collapsed?: boolean }) {
  return (
    <div className={cn('flex items-center gap-2.5', collapsed && 'justify-center')}>
      <svg aria-hidden="true" viewBox="0 0 32 32" className="size-7 shrink-0">
        <rect width="32" height="32" rx="6" className="fill-navy-700" />
        <path d="M8 10h10v12H8zM18 14h4l3 4v4h-7z" fill="none" className="stroke-brand-400" strokeWidth="2" strokeLinejoin="round" />
        <circle cx="12" cy="23" r="1.6" className="fill-brand-400" />
        <circle cx="22" cy="23" r="1.6" className="fill-brand-400" />
      </svg>
      <div className={cn('min-w-0 leading-tight', collapsed && 'sr-only')}>
        <p className="text-sm font-semibold tracking-wide text-white">LMOS</p>
        <p className="truncate text-2xs text-navy-400">Logistics Management OS</p>
      </div>
    </div>
  );
}
