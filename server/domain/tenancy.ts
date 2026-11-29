/**
 * Tenancy domain types (boundary definition only — no implementation yet).
 * See docs/architecture/ARCHITECTURE_OVERVIEW.md § Multi-tenancy.
 */

declare const brand: unique symbol;
type Brand<T, B extends string> = T & { readonly [brand]: B };

/** Opaque identifiers prevent mixing user, organization and branch ids. */
export type OrganizationId = Brand<string, 'OrganizationId'>;
export type UserId = Brand<string, 'UserId'>;
export type BranchId = Brand<string, 'BranchId'>;

/** A verified identity from the external authentication provider. */
export interface AuthenticatedPrincipal {
  readonly userId: UserId;
  /** Identifier at the auth provider; never trusted for authorization by itself. */
  readonly externalSubject: string;
}

/**
 * The organization a request acts on behalf of, resolved server-side from
 * the principal's verified membership. Every tenant-owned query must be
 * scoped by `organizationId`.
 */
export interface TenantContext {
  readonly organizationId: OrganizationId;
  readonly membershipRoleIds: readonly string[];
  readonly permissions: ReadonlySet<string>;
  readonly branchIds: readonly BranchId[] | 'all';
}
