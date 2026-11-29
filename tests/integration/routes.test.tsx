import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { ALL_NAV_ITEMS } from '@/app/navigation';
import { SHELL_PREFERENCES_STORAGE_KEY } from '@/app/providers/shellPreferences';
import { axeViolations } from '../helpers/axe';
import { renderApp } from '../helpers/renderApp';

const REQUIRED_ROUTES = [
  '/dashboard',
  '/shipments',
  '/bookings',
  '/quotations',
  '/tracking',
  '/customers',
  '/partners',
  '/finance/invoices',
  '/finance/payments',
  '/reports',
  '/warehouses',
  '/manifests',
  '/settings/users',
  '/settings/roles',
  '/settings/integrations',
  '/settings/organization',
];

describe('route table', () => {
  it('declares every required route in navigation', () => {
    expect(ALL_NAV_ITEMS.map((item) => item.path).sort()).toEqual([...REQUIRED_ROUTES].sort());
  });

  it('redirects / to /dashboard', async () => {
    const { router } = renderApp('/');
    expect(await screen.findByRole('heading', { level: 1, name: 'Dashboard' })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/dashboard');
  });

  it.each(ALL_NAV_ITEMS.filter((item) => item.availability === 'planned').map((item) => [item.path, item]))(
    '%s renders its placeholder page',
    async (_path, item) => {
      renderApp(item.path);
      expect(await screen.findByRole('heading', { level: 1, name: item.label })).toBeInTheDocument();
      expect(screen.getByText(`${item.label} is not available yet`)).toBeInTheDocument();
      expect(screen.getByText('Roadmap — not implemented')).toBeInTheDocument();
      expect(document.title).toBe(`${item.label} · LMOS`);
    },
  );

  it('renders the not-found page for unknown routes', async () => {
    renderApp('/does-not-exist/at-all');
    expect(await screen.findByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument();
    expect(screen.getByText('/does-not-exist/at-all')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Go to dashboard' })).toHaveAttribute('href', '/dashboard');
  });
});

describe('dashboard', () => {
  it('renders all required sections and clearly labels synthetic data', async () => {
    renderApp('/dashboard');
    expect(await screen.findByText('Synthetic demonstration data')).toBeInTheDocument();
    for (const label of ['Total shipments', 'Active shipments', 'Pending bookings', 'In transit', 'Delivered', 'Exceptions']) {
      expect(screen.getByText(label, { selector: 'dt' })).toBeInTheDocument();
    }
    for (const heading of ['Key figures', 'Shipment activity', 'Status distribution', 'Recent shipment activity', 'Recent bookings']) {
      expect(screen.getByRole('heading', { name: heading })).toBeInTheDocument();
    }
    expect(screen.getAllByText('Synthetic').length).toBeGreaterThanOrEqual(5);
    expect(screen.getByRole('img', { name: /Column chart of shipments created per day/ })).toBeInTheDocument();
  });

  it('filters recent shipments by status and offers a chart table view', async () => {
    const user = userEvent.setup();
    renderApp('/dashboard');
    const panel = (await screen.findByRole('heading', { name: 'Recent shipment activity' })).closest('section');
    if (!panel) throw new Error('panel not found');
    await user.selectOptions(within(panel).getByLabelText('Filter by status'), 'delivered');
    const table = within(panel).getByRole('table');
    expect(within(table).getAllByText('Delivered').length).toBeGreaterThan(0);
    expect(within(table).queryByText('In transit')).not.toBeInTheDocument();

    await user.type(within(panel).getByLabelText(/Filter shipments by reference/), 'zzz-no-match');
    expect(within(panel).getByText('No matching shipments')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'View as table' }));
    expect(screen.getByRole('table', { name: 'Shipments created per day (synthetic)' })).toBeInTheDocument();
  });

  it('has no detectable accessibility violations', async () => {
    const { container } = renderApp('/dashboard');
    await screen.findByText('Synthetic demonstration data');
    expect(await axeViolations(container)).toEqual([]);
  });
});

describe('application shell', () => {
  it('navigates via the sidebar and marks the active link', async () => {
    const user = userEvent.setup();
    renderApp('/dashboard');
    const nav = screen.getAllByRole('navigation', { name: 'Primary' })[0];
    if (!nav) throw new Error('nav missing');
    await user.click(within(nav).getByRole('link', { name: /Shipments/ }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Shipments' })).toBeInTheDocument();
    expect(within(nav).getByRole('link', { name: /Shipments/ })).toHaveAttribute('aria-current', 'page');
  });

  it('marks planned modules in navigation', async () => {
    renderApp('/dashboard');
    const nav = (await screen.findAllByRole('navigation', { name: 'Primary' }))[0];
    if (!nav) throw new Error('nav missing');
    expect(within(nav).getByRole('link', { name: /^Shipments\s*Planned$/ })).toBeInTheDocument();
    expect(within(nav).getByRole('link', { name: /^Shipments\s*Planned$/ })).toHaveAccessibleDescription('Module not yet available. Opens a placeholder page.');
    expect(within(nav).getByRole('link', { name: 'Dashboard' })).toBeInTheDocument();
  });

  it('collapses and expands the sidebar and persists the preference', async () => {
    const user = userEvent.setup();
    renderApp('/dashboard');
    await user.click(await screen.findByRole('button', { name: 'Collapse sidebar' }));
    expect(screen.getByRole('complementary', { name: 'Application sidebar' })).toHaveAttribute('data-collapsed', 'true');
    expect(window.localStorage.getItem(SHELL_PREFERENCES_STORAGE_KEY)).toBe('{"sidebarCollapsed":true}');
    await user.click(screen.getByRole('button', { name: 'Expand sidebar' }));
    expect(screen.getByRole('complementary', { name: 'Application sidebar' })).toHaveAttribute('data-collapsed', 'false');
  });

  it('opens the mobile navigation, navigates, and closes it', async () => {
    const user = userEvent.setup();
    renderApp('/dashboard');
    await user.click(await screen.findByRole('button', { name: 'Open navigation' }));
    const drawer = screen.getByRole('dialog', { name: 'Navigation' });
    expect(within(drawer).getByRole('button', { name: 'Close navigation' })).toHaveFocus();
    await user.click(within(drawer).getByRole('link', { name: /Customers/ }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Customers' })).toBeInTheDocument();
    expect(screen.queryByRole('dialog', { name: 'Navigation' })).not.toBeInTheDocument();
  });

  it('closes the mobile navigation with Escape', async () => {
    const user = userEvent.setup();
    renderApp('/dashboard');
    await user.click(await screen.findByRole('button', { name: 'Open navigation' }));
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'Navigation' })).not.toBeInTheDocument();
  });

  it('labels presentation-only controls as unavailable', async () => {
    const user = userEvent.setup();
    renderApp('/dashboard');
    expect(await screen.findByLabelText('Global search (not yet available)')).toBeDisabled();
    expect(screen.getByText('No organization')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Notifications (not yet available)' }));
    expect(screen.getByText(/notification service is not yet available/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'User menu (no user signed in)' }));
    expect(screen.getByText('No user signed in')).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: /Sign out/ })).toHaveAttribute('aria-disabled', 'true');
  });

  it('resets interface preferences after confirmation', async () => {
    const user = userEvent.setup();
    renderApp('/dashboard');
    await user.click(await screen.findByRole('button', { name: 'Collapse sidebar' }));
    await user.click(screen.getByRole('button', { name: 'User menu (no user signed in)' }));
    await user.click(screen.getByRole('menuitem', { name: /Reset interface preferences/ }));
    await user.click(within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Reset preferences' }));
    expect(screen.getByRole('complementary', { name: 'Application sidebar' })).toHaveAttribute('data-collapsed', 'false');
    expect(window.localStorage.getItem(SHELL_PREFERENCES_STORAGE_KEY)).toBeNull();
  });

  it('reports API reachability from the health endpoint', async () => {
    renderApp('/dashboard');
    await waitFor(() => {
      expect(screen.getAllByText('API v1 reachable').length).toBeGreaterThan(0);
    });
  });

  it('placeholder pages have no detectable accessibility violations', async () => {
    const { container } = renderApp('/settings/organization');
    await screen.findByRole('heading', { level: 1, name: 'Organization Settings' });
    expect(await axeViolations(container)).toEqual([]);
  });
});
