import type { LucideIcon } from 'lucide-react';
import {
  BarChart3,
  Building2,
  CalendarCheck,
  ClipboardList,
  CreditCard,
  FileText,
  Handshake,
  LayoutDashboard,
  MapPinned,
  Package,
  Plug,
  ReceiptText,
  ShieldCheck,
  Users,
  UsersRound,
  Warehouse,
} from 'lucide-react';

/**
 * Single source of truth for navigation AND the module routes it points to.
 *
 * `availability` is honest about Sprint 0.1:
 *  - `preview`  — a screen exists but runs on synthetic demonstration data.
 *  - `planned`  — only a placeholder page exists; no functionality.
 */
export type ModuleAvailability = 'preview' | 'planned';

export interface NavItem {
  readonly id: string;
  readonly label: string;
  readonly path: string;
  readonly icon: LucideIcon;
  readonly availability: ModuleAvailability;
  /** One-line purpose shown on the placeholder page. */
  readonly summary: string;
  /** Capabilities intended for the module (roadmap, NOT implemented). */
  readonly plannedCapabilities: readonly string[];
  /** Source-code boundary that will own this module. */
  readonly moduleBoundary: string;
}

export interface NavGroup {
  readonly id: string;
  readonly label: string;
  readonly items: readonly NavItem[];
}

export const NAV_GROUPS: readonly NavGroup[] = [
  {
    id: 'overview',
    label: 'Overview',
    items: [
      {
        id: 'dashboard',
        label: 'Dashboard',
        path: '/dashboard',
        icon: LayoutDashboard,
        availability: 'preview',
        summary: 'Operational overview of shipments, bookings and exceptions.',
        plannedCapabilities: [],
        moduleBoundary: 'src/modules/dashboard',
      },
    ],
  },
  {
    id: 'operations',
    label: 'Operations',
    items: [
      {
        id: 'shipments',
        label: 'Shipments',
        path: '/shipments',
        icon: Package,
        availability: 'planned',
        summary: 'Create, manage and follow shipments and their packages through their lifecycle.',
        plannedCapabilities: ['Shipment and package records', 'Lifecycle status management', 'Multi-carrier assignment', 'Exception handling'],
        moduleBoundary: 'src/modules/shipments',
      },
      {
        id: 'bookings',
        label: 'Bookings',
        path: '/bookings',
        icon: CalendarCheck,
        availability: 'planned',
        summary: 'Receive, review and confirm customer booking requests.',
        plannedCapabilities: ['Booking intake and review', 'Document requirements', 'Conversion to shipments'],
        moduleBoundary: 'src/modules/bookings',
      },
      {
        id: 'quotations',
        label: 'Quotations',
        path: '/quotations',
        icon: ClipboardList,
        availability: 'planned',
        summary: 'Prepare and send quotations based on organization rate cards.',
        plannedCapabilities: ['Rate management', 'Quotation versions and approval', 'Conversion to bookings'],
        moduleBoundary: 'src/modules/pricing',
      },
      {
        id: 'tracking',
        label: 'Tracking',
        path: '/tracking',
        icon: MapPinned,
        availability: 'planned',
        summary: 'Unified tracking timeline across carriers and internal milestones.',
        plannedCapabilities: ['Carrier tracking ingestion', 'Milestone timeline', 'Customer-facing tracking'],
        moduleBoundary: 'src/modules/tracking',
      },
    ],
  },
  {
    id: 'customers',
    label: 'Customers',
    items: [
      {
        id: 'customers',
        label: 'Customers',
        path: '/customers',
        icon: UsersRound,
        availability: 'planned',
        summary: 'Customer accounts, contacts and relationship history.',
        plannedCapabilities: ['Customer and contact records', 'Addresses and consignees', 'Activity history'],
        moduleBoundary: 'src/modules/crm',
      },
      {
        id: 'partners',
        label: 'Partners',
        path: '/partners',
        icon: Handshake,
        availability: 'planned',
        summary: 'Carriers, agents and fulfilment partners your organization works with.',
        plannedCapabilities: ['Partner directory', 'Service agreements', 'Partner settlements'],
        moduleBoundary: 'src/modules/partners',
      },
    ],
  },
  {
    id: 'finance',
    label: 'Finance',
    items: [
      {
        id: 'invoices',
        label: 'Invoices',
        path: '/finance/invoices',
        icon: ReceiptText,
        availability: 'planned',
        summary: 'Customer invoicing linked to shipments and bookings.',
        plannedCapabilities: ['Invoice generation', 'Tax handling', 'Credit notes'],
        moduleBoundary: 'src/modules/finance',
      },
      {
        id: 'payments',
        label: 'Payments',
        path: '/finance/payments',
        icon: CreditCard,
        availability: 'planned',
        summary: 'Record and reconcile customer and partner payments.',
        plannedCapabilities: ['Payment recording', 'Reconciliation', 'Idempotent payment processing'],
        moduleBoundary: 'src/modules/finance',
      },
      {
        id: 'reports',
        label: 'Reports',
        path: '/reports',
        icon: BarChart3,
        availability: 'planned',
        summary: 'Operational and financial reporting.',
        plannedCapabilities: ['Standard operational reports', 'Financial summaries', 'Exports'],
        moduleBoundary: 'src/modules/reporting',
      },
    ],
  },
  {
    id: 'warehouse',
    label: 'Warehouse',
    items: [
      {
        id: 'warehouses',
        label: 'Warehouses',
        path: '/warehouses',
        icon: Warehouse,
        availability: 'planned',
        summary: 'Warehouse locations, receiving and inventory positions.',
        plannedCapabilities: ['Warehouse and location setup', 'Receiving and put-away', 'Stock positions'],
        moduleBoundary: 'src/modules/warehouse',
      },
      {
        id: 'manifests',
        label: 'Manifests',
        path: '/manifests',
        icon: FileText,
        availability: 'planned',
        summary: 'Consolidation and manifest preparation for outbound movements.',
        plannedCapabilities: ['Consolidation planning', 'Manifest documents', 'Hand-over records'],
        moduleBoundary: 'src/modules/warehouse',
      },
    ],
  },
  {
    id: 'administration',
    label: 'Administration',
    items: [
      {
        id: 'users',
        label: 'Users',
        path: '/settings/users',
        icon: Users,
        availability: 'planned',
        summary: 'People who can access this organization.',
        plannedCapabilities: ['User invitations', 'Membership across organizations', 'Deactivation'],
        moduleBoundary: 'src/modules/identity',
      },
      {
        id: 'roles',
        label: 'Roles and Permissions',
        path: '/settings/roles',
        icon: ShieldCheck,
        availability: 'planned',
        summary: 'Organization-specific roles and permission sets.',
        plannedCapabilities: ['Role definitions', 'Permission assignment', 'Server-side enforcement'],
        moduleBoundary: 'src/modules/authorization',
      },
      {
        id: 'integrations',
        label: 'Integrations',
        path: '/settings/integrations',
        icon: Plug,
        availability: 'planned',
        summary: 'Carrier, accounting and messaging connections for this organization.',
        plannedCapabilities: ['Carrier connections', 'Webhook endpoints', 'API keys for external systems'],
        moduleBoundary: 'server/infrastructure (provider adapters)',
      },
      {
        id: 'organization',
        label: 'Organization Settings',
        path: '/settings/organization',
        icon: Building2,
        availability: 'planned',
        summary: 'Organization profile, branches, branding and regional defaults.',
        plannedCapabilities: ['Organization profile', 'Branches', 'Branding and white-label settings'],
        moduleBoundary: 'src/modules/tenancy',
      },
    ],
  },
];

export const ALL_NAV_ITEMS: readonly NavItem[] = NAV_GROUPS.flatMap((group) => group.items);

export function findNavItemByPath(pathname: string): NavItem | undefined {
  return ALL_NAV_ITEMS.find((item) => item.path === pathname);
}
