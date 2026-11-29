import { useId } from 'react';
import { NavLink } from 'react-router';
import { cn } from '@/lib/cn';
import { PlannedTag } from '@/components/ui/PlannedTag';
import { NAV_GROUPS, type NavItem } from '../navigation';

export interface SidebarNavProps {
  readonly collapsed?: boolean;
  readonly onNavigate?: () => void;
}

/** Grouped primary navigation rendered on the navy foundation. */
export function SidebarNav({ collapsed = false, onNavigate }: SidebarNavProps) {
  const plannedHintId = useId();
  return (
    <nav aria-label="Primary" className="flex-1 overflow-y-auto px-2 py-3">
      <p id={plannedHintId} hidden>
        Module not yet available. Opens a placeholder page.
      </p>
      {NAV_GROUPS.map((group) => (
        <div key={group.id} className="mb-4 last:mb-0">
          <h2
            id={`nav-group-${group.id}`}
            className={cn('px-2.5 pb-1.5 text-2xs font-semibold tracking-wider text-navy-400 uppercase', collapsed && 'sr-only')}
          >
            {group.label}
          </h2>
          {collapsed ? <div aria-hidden="true" className="mx-2.5 mb-2 border-t border-navy-700" /> : null}
          <ul aria-labelledby={`nav-group-${group.id}`} className="space-y-0.5">
            {group.items.map((item) => (
              <li key={item.id}>
                <SidebarLink item={item} collapsed={collapsed} hintId={plannedHintId} {...(onNavigate ? { onNavigate } : {})} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function SidebarLink({ item, collapsed, hintId, onNavigate }: { item: NavItem; collapsed: boolean; hintId: string; onNavigate?: () => void }) {
  const Icon = item.icon;
  const planned = item.availability === 'planned';
  return (
    <NavLink
      to={item.path}
      onClick={onNavigate}
      aria-describedby={planned ? hintId : undefined}
      title={collapsed ? `${item.label}${planned ? ' (planned)' : ''}` : undefined}
      className={({ isActive }) =>
        cn(
          'group flex h-9 items-center gap-2.5 rounded-md px-2.5 text-sm transition-colors focus-visible:focus-ring-inverse',
          collapsed && 'justify-center px-0',
          isActive
            ? 'bg-navy-700 font-medium text-white shadow-nav-active'
            : planned
              ? 'text-navy-400 hover:bg-navy-800 hover:text-navy-300'
              : 'text-navy-300 hover:bg-navy-800 hover:text-white',
        )
      }
    >
      <Icon aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.75} />
      <span className={cn('min-w-0 flex-1 truncate', collapsed && 'sr-only')}>{item.label}</span>
      {/* Name is built from visible content ("Shipments Planned", WCAG 2.5.3); the hint adds context. */}
      {planned ? collapsed ? <span className="sr-only"> Planned</span> : <PlannedTag inverse /> : null}
    </NavLink>
  );
}
