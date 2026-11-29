import { Suspense, useState } from 'react';
import { Outlet } from 'react-router';
import { LoadingState } from '@/components/ui/States';
import { cn } from '@/lib/cn';
import { useShellPreferences } from '../providers/shellPreferences';
import { MobileNav } from './MobileNav';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

/** Authenticated-area layout (authentication itself is not implemented in Sprint 0.1). */
export function AppLayout() {
  const { preferences } = useShellPreferences();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="min-h-dvh bg-neutral-50">
      <a
        href="#main-content"
        className="sr-only z-50 rounded-md bg-white px-3 py-2 text-sm font-medium text-brand-700 shadow-md focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to main content
      </a>
      <Sidebar />
      <MobileNav
        open={mobileNavOpen}
        onClose={() => {
          setMobileNavOpen(false);
        }}
      />
      <div className={cn('flex min-h-dvh flex-col transition-[padding] duration-150', preferences.sidebarCollapsed ? 'lg:pl-sidebar-collapsed' : 'lg:pl-sidebar')}>
        <Topbar
          mobileNavOpen={mobileNavOpen}
          onOpenMobileNav={() => {
            setMobileNavOpen(true);
          }}
        />
        <main id="main-content" tabIndex={-1} className="flex-1 py-6 focus:outline-none">
          <Suspense fallback={<LoadingState label="Loading page…" rows={4} />}>
            <Outlet />
          </Suspense>
        </main>
        <footer className="border-t border-neutral-200 px-4 py-3 text-xs text-neutral-500 sm:px-6 lg:px-8">
          LMOS development shell · Sprint 0.1 · No authentication, tenancy or live data is active.
        </footer>
      </div>
    </div>
  );
}
