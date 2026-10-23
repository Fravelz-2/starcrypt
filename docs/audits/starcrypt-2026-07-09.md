# Audit starcrypt (2026-07-09)

## Summary

5 commits + responsive WIP synced; lint hooks order fixed; 48 unit tests pass; build green.

## P0 (resolved)

- `ProductOwnerActions` hooks order
- `useSellerVerified` effect lint error
- Prettier across legal/checkout copy

## P1 (monitor)

- Unused setters in context files (local fallback state)
- Crypto escrow env addresses must stay in env, not hardcoded defaults in prod

## P2 (backlog)

- Playwright marketplace flows
- Wallet connect a11y audit

## Checks

| Area     | Status                                              |
| -------- | --------------------------------------------------- |
| Security | API authorize middleware, escrow deposit validation |
| SEO      | `sitemap.ts`, product JSON-LD                       |
| a11y     | `SkipToMain`, focus rings                           |
| UX       | `PageContainer`, seller/buyer header nav split      |
