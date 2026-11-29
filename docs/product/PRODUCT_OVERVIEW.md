# Product Overview — LMOS (Logistics Management Operating System)

> Status: Sprint 0.1 foundation. This document describes the product **vision**.
> For what is actually implemented today, see
> [`../operations/SPRINT_0_1_COMPLETION_REPORT.md`](../operations/SPRINT_0_1_COMPLETION_REPORT.md).
> "LMOS" is a working name pending branding decisions.

## Vision

LMOS is a multi-tenant SaaS platform that gives independent logistics businesses a single operating system for their
commercial, operational and financial work: from first customer enquiry, through quotation, booking, pickup, transport,
warehousing and delivery, to invoicing, partner settlement and reporting.

Each customer organization operates in an isolated tenant with its own users, branches, customers, partners, rates,
integrations and configuration.

## Target customers

- Freight forwarding companies
- International shipping agencies
- Parcel and courier businesses
- Balikbayan box and cargo operators
- Third-party logistics (3PL) providers
- E-commerce fulfilment companies
- Warehousing and distribution businesses
- Domestic delivery operators
- Regional and international logistics companies

## Core modules (planned)

| Area | Modules |
|------|---------|
| Commercial | Customer relationship management, customers and contacts, partners, quotations, rate management |
| Operations | Bookings, shipments and packages, multi-carrier orchestration, unified tracking, pickup/dispatch/delivery |
| Warehouse | Warehouses and locations, receiving, consolidation, manifests |
| Finance | Invoices, payments, partner settlements, claims and incidents |
| Compliance | Customs documentation workflows, document management |
| Engagement | Customer portal, partner portal, notifications |
| Platform | Identity, organizations (tenancy), roles and permissions, integrations and external API, automation, analytics and reporting, white-label customization, subscription billing |

Only the application shell and a dashboard running on synthetic data exist as of Sprint 0.1. Every other module is
represented by a navigation entry and a placeholder page.

## Primary business model

LMOS is sold as **subscription SaaS** to logistics businesses. Revenue comes from organization subscriptions (tiers to be
defined), with possible usage-based components (for example shipment volume, carrier API calls or document storage).
Subscription billing is **not** implemented and no payment provider has been selected or activated.

## Future marketplace boundary

The long-term vision includes operating a global shipping marketplace on the same underlying technology. The marketplace
is **out of scope** for current sprints. To keep that option open without compromising the SaaS product:

- The SaaS tenant model stays primary. A marketplace would be a separate product surface, not a mode of a tenant.
- Shared capabilities (rates, carriers, tracking, documents) are built as modules with clear interfaces so they could
  later be reused by a marketplace application.
- Tenant data must never become visible to the marketplace or other tenants without an explicit, auditable sharing
  agreement modelled in the domain.
- No marketplace-specific tables, routes or UI will be added until a marketplace product decision is approved.
