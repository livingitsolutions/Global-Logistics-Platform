import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { ApiStatusIndicator } from '@/components/shared/ApiStatusIndicator';
import { IconButton } from '@/components/ui/IconButton';
import { cn } from '@/lib/cn';
import { useShellPreferences } from '../providers/shellPreferences';
import { BrandMark } from './BrandMark';
import { SidebarNav } from './SidebarNav';

/** Desktop sidebar (≥ lg). Collapses to an icon rail; the preference persists locally. */
export function Sidebar() {
  const { preferences, setSidebarCollapsed } = useShellPreferences();
  const collapsed = preferences.sidebarCollapsed;

  return (
    <aside
      aria-label="Application sidebar"
      data-collapsed={collapsed}
      className={cn(
        'fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-navy-800 bg-navy-900 transition-[width] duration-150 lg:flex',
        collapsed ? 'w-sidebar-collapsed' : 'w-sidebar',
      )}
    >
      <div className={cn('flex h-topbar shrink-0 items-center border-b border-navy-800', collapsed ? 'justify-center px-2' : 'px-4')}>
        <BrandMark collapsed={collapsed} />
      </div>
      <SidebarNav collapsed={collapsed} />
      <div className={cn('shrink-0 space-y-2 border-t border-navy-800 py-3', collapsed ? 'px-2' : 'px-4')}>
        <div className={cn(collapsed && 'flex justify-center')}>
          <ApiStatusIndicator collapsed={collapsed} />
        </div>
        <div className={cn('flex', collapsed ? 'justify-center' : 'justify-end')}>
          <IconButton
            tone="dark"
            label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!collapsed}
            icon={collapsed ? <PanelLeftOpen className="size-4" /> : <PanelLeftClose className="size-4" />}
            onClick={() => {
              setSidebarCollapsed(!collapsed);
            }}
          />
        </div>
      </div>
    </aside>
  );
}
