import { useState } from 'react';
import { Bell, Building2, ChevronDown, Menu, RotateCcw, Search, UserRound } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { DropdownMenu } from '@/components/ui/DropdownMenu';
import { IconButton } from '@/components/ui/IconButton';
import { clientConfig } from '@/lib/config/env';
import { cn } from '@/lib/cn';
import { useShellPreferences } from '../providers/shellPreferences';

const ENVIRONMENT_LABEL = {
  development: 'Local development',
  preview: 'Deploy preview',
  production: 'Production build',
} as const;

export interface TopbarProps {
  readonly onOpenMobileNav: () => void;
  readonly mobileNavOpen: boolean;
}

/**
 * Top bar. Organization context, search, notifications and the user menu are
 * PRESENTATION-ONLY in Sprint 0.1: there is no authentication, tenancy or
 * notification service behind them, and each control says so.
 */
export function Topbar({ onOpenMobileNav, mobileNavOpen }: TopbarProps) {
  const { resetPreferences } = useShellPreferences();
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  return (
    <header className="sticky top-0 z-20 flex h-topbar items-center gap-2 border-b border-neutral-200 bg-white/95 px-3 backdrop-blur sm:gap-3 sm:px-4">
      <IconButton
        className="lg:hidden"
        label="Open navigation"
        aria-expanded={mobileNavOpen}
        aria-controls="mobile-navigation"
        icon={<Menu className="size-5" />}
        onClick={onOpenMobileNav}
      />

      {/* Organization context placeholder — not a selector. */}
      <div
        className="hidden min-w-0 items-center gap-2 rounded-md border border-dashed border-neutral-300 px-2.5 py-1 md:flex"
        aria-label="Organization context (not yet available)"
        role="group"
      >
        <Building2 aria-hidden="true" className="size-4 shrink-0 text-neutral-500" />
        <div className="min-w-0 leading-tight">
          <p className="truncate text-xs font-medium text-neutral-800">No organization</p>
          <p className="truncate text-2xs text-neutral-500">Tenancy not yet available</p>
        </div>
      </div>

      {/* Global search placeholder — disabled until the search service exists. */}
      <div className="relative min-w-0 flex-1 md:max-w-md">
        <label htmlFor="global-search" className="sr-only">
          Global search (not yet available)
        </label>
        <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-neutral-400" />
        <input
          id="global-search"
          type="search"
          disabled
          placeholder="Search — not yet available"
          aria-describedby="global-search-hint"
          className="h-9 w-full cursor-not-allowed rounded-md border border-neutral-200 bg-neutral-50 pr-3 pl-8 text-sm text-neutral-500 placeholder:text-neutral-500"
        />
        <span id="global-search-hint" className="sr-only">
          Search across shipments, customers and documents will be added in a later release.
        </span>
      </div>

      <div className="ml-auto flex items-center gap-1 sm:gap-2">
        <span className="hidden sm:block">
          <Badge tone={clientConfig.environment === 'production' ? 'warning' : 'neutral'}>
            {ENVIRONMENT_LABEL[clientConfig.environment]} · Development shell
          </Badge>
        </span>

        <DropdownMenu
          label="Notifications"
          header={
            <div>
              <p className="text-sm font-semibold text-neutral-900">Notifications</p>
              <p className="mt-0.5 text-xs text-neutral-500">The notification service is not yet available. Nothing is being delivered.</p>
            </div>
          }
          items={[{ id: 'none', label: 'No notifications', description: 'Not yet available', disabled: true }]}
          trigger={({ ref, ...props }) => (
            <IconButton ref={ref} label="Notifications (not yet available)" icon={<Bell className="size-4.5" />} {...props} />
          )}
        />

        <DropdownMenu
          label="User menu"
          header={
            <div>
              <p className="text-sm font-semibold text-neutral-900">No user signed in</p>
              <p className="mt-0.5 text-xs text-neutral-500">
                Authentication is not yet implemented. This is an unauthenticated development shell.
              </p>
            </div>
          }
          items={[
            { id: 'profile', label: 'Profile', description: 'Not yet available', disabled: true, icon: <UserRound className="size-4" /> },
            {
              id: 'reset-preferences',
              label: 'Reset interface preferences',
              description: 'Restores sidebar layout on this device',
              icon: <RotateCcw className="size-4" />,
              onSelect: () => {
                setConfirmResetOpen(true);
              },
            },
            { id: 'sign-out', label: 'Sign out', description: 'Not yet available', disabled: true },
          ]}
          trigger={({ ref, ...props }) => (
            <button
              ref={ref}
              type="button"
              aria-label="User menu (no user signed in)"
              className={cn(
                'flex h-9 items-center gap-1.5 rounded-md pr-1.5 pl-1 text-neutral-700 hover:bg-neutral-100 focus-visible:focus-ring',
              )}
              {...props}
            >
              <span aria-hidden="true" className="flex size-7 items-center justify-center rounded-full border border-neutral-300 bg-neutral-100 text-neutral-500">
                <UserRound className="size-4" />
              </span>
              <ChevronDown aria-hidden="true" className="hidden size-4 text-neutral-500 sm:block" />
            </button>
          )}
        />
      </div>

      <ConfirmDialog
        open={confirmResetOpen}
        title="Reset interface preferences?"
        description="This restores the default sidebar layout on this device. No business data is affected."
        confirmLabel="Reset preferences"
        onCancel={() => {
          setConfirmResetOpen(false);
        }}
        onConfirm={() => {
          resetPreferences();
          setConfirmResetOpen(false);
        }}
      />
    </header>
  );
}
