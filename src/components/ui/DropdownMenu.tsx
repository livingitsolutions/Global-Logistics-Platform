import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode, type RefObject } from 'react';
import { cn } from '@/lib/cn';

export interface DropdownMenuItem {
  readonly id: string;
  readonly label: string;
  readonly description?: string;
  /** Omit together with `disabled` for items that are not yet available. */
  readonly onSelect?: () => void;
  readonly disabled?: boolean;
  readonly icon?: ReactNode;
}

export interface DropdownMenuProps {
  /** Renders the trigger; spread the provided props onto a <button>. */
  readonly trigger: (props: {
    readonly ref: RefObject<HTMLButtonElement | null>;
    readonly id: string;
    readonly 'aria-haspopup': 'menu';
    readonly 'aria-expanded': boolean;
    readonly 'aria-controls': string;
    readonly onClick: () => void;
    readonly onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
  }) => ReactNode;
  readonly label: string;
  readonly items: readonly DropdownMenuItem[];
  /** Optional non-interactive content above the items (e.g. session details). */
  readonly header?: ReactNode;
  readonly align?: 'start' | 'end';
  readonly className?: string;
}

/**
 * Accessible menu button (WAI-ARIA APG "menu button" pattern): arrow-key
 * navigation, Home/End, Escape to close with focus returned to the trigger,
 * outside click to close. Disabled items stay focusable but inert so users
 * can discover that a feature exists but is unavailable.
 */
export function DropdownMenu({ trigger, label, items, header, align = 'end', className }: DropdownMenuProps) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const triggerId = useId();
  const menuId = useId();

  useEffect(() => {
    if (!open) return undefined;
    itemRefs.current[activeIndex]?.focus();
    return undefined;
  }, [open, activeIndex]);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) return;
      if (menuRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
      setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [open]);

  const close = (restoreFocus: boolean) => {
    setOpen(false);
    if (restoreFocus) triggerRef.current?.focus();
  };

  const openAt = (index: number) => {
    setActiveIndex(index);
    setOpen(true);
  };

  const onTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openAt(0);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      openAt(items.length - 1);
    }
  };

  const onMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const last = items.length - 1;
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        setActiveIndex((index) => (index >= last ? 0 : index + 1));
        break;
      case 'ArrowUp':
        event.preventDefault();
        setActiveIndex((index) => (index <= 0 ? last : index - 1));
        break;
      case 'Home':
        event.preventDefault();
        setActiveIndex(0);
        break;
      case 'End':
        event.preventDefault();
        setActiveIndex(last);
        break;
      case 'Escape':
        event.preventDefault();
        close(true);
        break;
      case 'Tab':
        close(false);
        break;
      default:
        break;
    }
  };

  return (
    <div className={cn('relative', className)}>
      {trigger({
        ref: triggerRef,
        id: triggerId,
        'aria-haspopup': 'menu',
        'aria-expanded': open,
        'aria-controls': menuId,
        onClick: () => {
          if (open) close(false);
          else openAt(0);
        },
        onKeyDown: onTriggerKeyDown,
      })}
      <div
        ref={menuRef}
        hidden={!open}
        className={cn(
          'absolute top-full z-40 mt-1.5 w-72 overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-md',
          align === 'end' ? 'right-0' : 'left-0',
        )}
      >
        {header ? <div className="border-b border-neutral-100 px-3 pt-2.5 pb-2.5">{header}</div> : null}
        <div id={menuId} role="menu" tabIndex={-1} aria-label={label} onKeyDown={onMenuKeyDown} className="py-1">
          {items.map((item, index) => (
            <button
              key={item.id}
              ref={(node) => {
                itemRefs.current[index] = node;
              }}
              type="button"
              role="menuitem"
              tabIndex={index === activeIndex ? 0 : -1}
              aria-disabled={item.disabled ? true : undefined}
              onClick={() => {
                if (item.disabled || !item.onSelect) return;
                close(true);
                item.onSelect();
              }}
              onMouseEnter={() => {
                setActiveIndex(index);
              }}
              className={cn(
                'flex w-full items-start gap-2.5 px-3 py-2 text-left text-sm',
                'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-500',
                item.disabled ? 'cursor-not-allowed text-neutral-500' : 'text-neutral-800 hover:bg-neutral-50 focus-visible:bg-brand-50',
              )}
            >
              {item.icon ? (
                <span aria-hidden="true" className="mt-0.5 shrink-0 text-neutral-500">
                  {item.icon}
                </span>
              ) : null}
              <span className="min-w-0">
                <span className="block">{item.label}</span>
                {item.description ? <span className="block text-xs text-neutral-500">{item.description}</span> : null}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
