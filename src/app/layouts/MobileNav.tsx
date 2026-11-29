import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { ApiStatusIndicator } from '@/components/shared/ApiStatusIndicator';
import { IconButton } from '@/components/ui/IconButton';
import { BrandMark } from './BrandMark';
import { SidebarNav } from './SidebarNav';

export interface MobileNavProps {
  readonly open: boolean;
  readonly onClose: () => void;
}

/** Off-canvas navigation drawer for viewports below `lg`. Modal while open. */
export function MobileNav({ open, onClose }: MobileNavProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseRef.current();
        return;
      }
      if (event.key !== 'Tab' || !panelRef.current) return;
      const focusable = Array.from(panelRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'));
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeRef.current?.focus();
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      previouslyFocused?.focus();
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 lg:hidden">
      <div aria-hidden="true" className="absolute inset-0 bg-navy-950/60" onClick={onClose} />
      <div
        ref={panelRef}
        id="mobile-navigation"
        role="dialog"
        aria-modal="true"
        aria-label="Navigation"
        className="absolute inset-y-0 left-0 flex w-72 max-w-11/12 flex-col bg-navy-900 shadow-lg"
      >
        <div className="flex h-topbar shrink-0 items-center justify-between border-b border-navy-800 pr-2 pl-4">
          <BrandMark />
          <IconButton ref={closeRef} tone="dark" label="Close navigation" icon={<X className="size-4" />} onClick={onClose} />
        </div>
        <SidebarNav onNavigate={onClose} />
        <div className="shrink-0 border-t border-navy-800 px-4 py-3">
          <ApiStatusIndicator />
        </div>
      </div>
    </div>
  );
}
