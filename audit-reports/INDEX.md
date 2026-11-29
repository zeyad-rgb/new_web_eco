# Audit index: 2026-11-22

[Executive summary](EXECUTIVE_SUMMARY.md) · [Admin & catalog](ADMIN_AND_CATALOG_AUDIT.md) · [Customer account](CUSTOMER_ACCOUNT_AUDIT.md) · [Fix plan](PRIORITIZED_FIX_PLAN.md) · [Production readiness](PRODUCTION_READINESS.md) · [Test results](AUTOMATED_TEST_RESULTS.md) · [Setup report](SETUP_REPORT.md)

| Critical | High | Medium | Low | Info |
|---|---|---|---|---|
| 0 | 1 (fixed) | 18 | 18 | 11 |

| ID | Severity | Confidence | Title | Priority | Report |
|---|---|---|---|---|---|
| SEC-01 | ~~High~~ **Fixed** | Verified | Demoted staff keep admin access to customer PII | done | [Security](SECURITY_AUDIT.md) |
| SEC-02 | Medium | Verified | `mfa_required` not enforced | P1 | [Security](SECURITY_AUDIT.md) |
| SEC-03 | ~~Medium~~ **Fixed** | Verified | Missing CSP/nosniff/frame headers; nginx inheritance | P1 | [Security](SECURITY_AUDIT.md) |
| SEC-05 | ~~Medium~~ **Fixed** | Verified | Plaintext PII in `whatsapp_queue` | P1 | [Security](SECURITY_AUDIT.md) |
| EC-01 | ~~Medium~~ **Fixed** | Verified | Card/InstaPay shown, COD always submitted | P1 | [E-commerce](ECOMMERCE_AUDIT.md) |
| EC-02 | ~~Medium~~ **Fixed** | Verified | Staff stock edits bypass inventory ledger | P1 | [E-commerce](ECOMMERCE_AUDIT.md) |
| EC-03 | ~~Medium~~ **Fixed** | Verified | Price/stock edits not audit-logged | P1 | [E-commerce](ECOMMERCE_AUDIT.md) |
| EC-04 | Medium | Verified | Returns restock automatically, refunds untracked | P2 | [E-commerce](ECOMMERCE_AUDIT.md) |
| BE-01 | Medium | Verified | Authorization scattered across route closures | P1 | [Backend](BACKEND_AUDIT.md) |
| ARCH-01 | Medium | Verified | Staff API as ~25 closures in one file | P1 | [Architecture](ARCHITECTURE_AUDIT.md) |
| ARCH-02 | Medium | Verified | No domain model for returns/refunds/adjustments | P2 | [Architecture](ARCHITECTURE_AUDIT.md) |
| FE-01 | ~~Medium~~ **Fixed** | Verified | Contrast + accessible-name violations on every page | P2 | [Frontend](FRONTEND_AUDIT.md) |
| OPS-02 | Medium | Verified | No backups / restore procedure | P1 | [DevOps](DEVOPS_AUDIT.md) |
| OPS-03 | Medium | Verified | No error tracking / alerting | P1 | [DevOps](DEVOPS_AUDIT.md) |
| ADM-01 | ~~High~~ **Fixed** | Verified | Settings page showed defaults and could overwrite real settings | done | [Admin](ADMIN_AND_CATALOG_AUDIT.md) |
| ADM-08 | ~~High~~ **Fixed** | Verified | Storefront served a 30s-stale catalog after staff edits | done | [Admin](ADMIN_AND_CATALOG_AUDIT.md) |
| ADM-02..07 | ~~Medium~~ **Fixed** | Verified | Role menus, safe deletes, server order filters, status transitions, badge/fit/collections | done | [Admin](ADMIN_AND_CATALOG_AUDIT.md) |
| HOME-01 | ~~Medium~~ **Fixed** | Verified | All four home tiles led to empty shop pages | done | [Admin](ADMIN_AND_CATALOG_AUDIT.md) |
| PDP-01 | ~~Medium~~ **Fixed** | Verified | Unknown product id showed an endless skeleton | done | [Admin](ADMIN_AND_CATALOG_AUDIT.md) |
| ADM-09 | Medium | Verified | Admin.vue is a single 2,745-line component | P2 | [Admin](ADMIN_AND_CATALOG_AUDIT.md) |
| SHOP-01 | Medium | Verified | Shop filters the whole catalog in the browser | P2 | [Admin](ADMIN_AND_CATALOG_AUDIT.md) |
| PDP-03 | ~~Low~~ **Fixed** | Verified | Product reviews and fit bar are not backed by data | P3 | [Admin](ADMIN_AND_CATALOG_AUDIT.md) |
| ADM-10..12 | Low | Verified | No phone search, no bulk actions, duplicated WhatsApp text | P3 | [Admin](ADMIN_AND_CATALOG_AUDIT.md) |
| CUST-01 | ~~Medium~~ **Fixed** | Verified | `/profile` open to anonymous visitors, shows fake account | P1 | [Customer](CUSTOMER_ACCOUNT_AUDIT.md) |
| CUST-02 | ~~Medium~~ **Fixed** | Verified | Member free-shipping promise not applied by server; 4 different thresholds | P1 | [Customer](CUSTOMER_ACCOUNT_AUDIT.md) |
| CUST-05 | Medium | Verified | No password reset (absorbs EC-06) | P1 | [Customer](CUSTOMER_ACCOUNT_AUDIT.md) |
| CUST-09 | ~~Medium~~ **Fixed** | Verified | First visit showed hard-coded store settings (4000 banner, 800, demo WhatsApp) | done | [Customer](CUSTOMER_ACCOUNT_AUDIT.md) |
| CUST-10 | ~~Low~~ **Fixed** | Verified | Shipping policy / product / cart still hard-code 1,000 EGP | P2 | [Customer](CUSTOMER_ACCOUNT_AUDIT.md) |
| PERF-02 | ~~Medium~~ **Fixed** | Verified (lab) | Mobile LCP 6.3 s on home, 3.6–3.9 s shop/product | P1 | [Performance](PERFORMANCE_AUDIT.md) |
| PERF-04 | ~~Medium~~ **Fixed** | Verified | nginx serves JS/CSS/JSON uncompressed | P1 | [Performance](PERFORMANCE_AUDIT.md) |
| SEC-04 | ~~Low~~ **Fixed** | Verified | Staff email enumeration via login message | P2 | [Security](SECURITY_AUDIT.md) |
| SEC-06 | Low | Verified | `env()` outside config | P3 | [Security](SECURITY_AUDIT.md) |
| EC-05 | Low | Untested | Last-item race not tested on PostgreSQL | P2 | [E-commerce](ECOMMERCE_AUDIT.md) |
| CUST-03 | ~~Low~~ **Fixed** | Verified | Points and tier are hard-coded placeholders | P2 | [Customer](CUSTOMER_ACCOUNT_AUDIT.md) |
| CUST-04 | ~~Low~~ **Fixed** | Verified | Birthday voucher / early access advertised, not implemented | P2 | [Customer](CUSTOMER_ACCOUNT_AUDIT.md) |
| CUST-06 | ~~Low~~ **Fixed** | Verified | No "my orders" list or profile editing | P2 | [Customer](CUSTOMER_ACCOUNT_AUDIT.md) |
| PERF-05 | ~~Low~~ **Fixed** | Verified | Catalog API capped by global 120/min API throttle | P2 | [Performance](PERFORMANCE_AUDIT.md) |
| DB-01 | Low | Verified | No FK / unique on variants | P2 | [Database](DATABASE_AUDIT.md) |
| DB-02 | Low | Verified | Stock ≥ 0 not enforced on PostgreSQL | P2 | [Database](DATABASE_AUDIT.md) |
| BE-02 | Low | Verified | Dead code + stray empty files | P3 | [Backend](BACKEND_AUDIT.md) |
| ARCH-03 | Low | Verified | No payment abstraction | P2 | [Architecture](ARCHITECTURE_AUDIT.md) |
| API-02 | Low | Verified | Mixed-language error messages | P3 | [API](API_AUDIT.md) |
| FE-04 | Low | Verified | No per-route meta / structured data | P3 | [Frontend](FRONTEND_AUDIT.md) |
| PERF-01 | Low | Verified | 4.8 MB unused PNGs shipped | P3 | [Performance](PERFORMANCE_AUDIT.md) |
| OPS-04 | Low | Verified | No image HEALTHCHECK | P2 | [DevOps](DEVOPS_AUDIT.md) |
| OPS-05 | Low | Verified | No migrate step; scheduler not run | P2 | [DevOps](DEVOPS_AUDIT.md) |
| OPS-06 | Low | Verified | CI permissions / pinning | P3 | [DevOps](DEVOPS_AUDIT.md) |
| OPS-07 | Low | Verified | Redis without auth | P3 | [DevOps](DEVOPS_AUDIT.md) |
| API-01 | (dup of SEC-01) | — | Inconsistent admin checks | — | [API](API_AUDIT.md) |
| SEC-07 | Info | Verified | Order tracking by UUID only | — | [Security](SECURITY_AUDIT.md) |
| EC-07 | Info | Verified | Discount can be 100% | — | [E-commerce](ECOMMERCE_AUDIT.md) |
| BE-03 | Info | Verified | Job dispatch inside transaction (fine for DB queue) | — | [Backend](BACKEND_AUDIT.md) |
| BE-04 | Info | Verified | README hash URLs outdated | — | [Backend](BACKEND_AUDIT.md) |
| DB-05 | Info | Verified | Price stored in JSON | — | [Database](DATABASE_AUDIT.md) |
| FE-03 | Info | Verified | Static `v-html` | — | [Frontend](FRONTEND_AUDIT.md) |
| API-03 | Info | — | No OpenAPI contract | — | [API](API_AUDIT.md) |
| CUST-07 | ~~Info~~ **Fixed** | Verified | "Member since" shows raw timestamp | — | [Customer](CUSTOMER_ACCOUNT_AUDIT.md) |
| PERF-03 | Info | Untested | No production-like load test | P2 | [Performance](PERFORMANCE_AUDIT.md) |
| DEP-01/02 | Info | — | Range pins; enable Dependabot | — | [Dependencies](DEPENDENCY_AUDIT.md) |

Duplicates merged under one root cause: OPS-01 → SEC-03, FE-02 → EC-01, DB-03 → EC-02, DB-04 → SEC-05, API-01 → SEC-01, EC-06 → CUST-05, CUST-08 → FE-01.
