# Technical Report — BadWallet Web Dashboard

## Architecture choices

Clean Architecture (ports & adapters), four layers — `domain` (entities, repository
ports as abstract DI-tokenable classes, a `DomainError` hierarchy), `application`
(one class per use-case, two signal-based stores), `infrastructure` (the only layer
allowed to know `HttpClient`/DTOs exist), `presentation` (`core`/`shared`/`features`,
the only layer allowed to import Angular Material). All DI wiring binding a domain port
to its HTTP adapter happens in exactly one file, `app.config.ts`; everything else injects
the abstract class. 100% standalone components on Angular 19, no `NgModule`s, functional
guards/interceptors, signals for cross-cutting state (`BalanceStore`, `SessionStore`).
Full rationale, including what was deliberately *not* built (a `Money`/`PhoneNumber`
value-object layer, a custom min-amount validator) and why, is in `ARCHITECTURE.md`.

Two decisions were forced by the backend, not chosen: `badwallet-api` has neither CORS
configuration nor any authentication. CORS is solved with the Angular dev-server's own
proxy (`/api/* → :8080`, same-origin from the browser's point of view) rather than
touching someone else's already-graded backend. The role-gated spaces the brief requires
are simulated entirely on the frontend via a `/login` screen and a `SessionStore`,
isolated behind two guards and one feature — nothing in `domain`/`application` is aware
sessions are simulated.

## Difficulties encountered

- **Tooling**: the installed Node (v24.12) was below the floor `@angular/cli@22`
  enforces; `@angular/cli@19` runs against it with only a warning, so the project targets
  Angular 19 rather than the absolute latest.
- **The real contract differs from the brief's summary in three identifier choices**:
  `POST /api/wallets/{id}/deposit` takes the wallet's numeric database id, while
  withdraw/transfer/pay take `phoneNumber`, and the facture endpoints
  (`/api/external/factures/{code}/...`) take the wallet's `code` — three different
  identifiers for the same wallet depending on the endpoint. This was only caught by
  reading the actual backend source and its `requests.http` collection rather than
  trusting the PDF's endpoint table, and shaped `WalletDetailComponent` needing the full
  `Wallet` entity (not just a phone string) before deposit/withdraw can be wired up.
- **`pay-factures` accepts one `serviceName` per call.** Letting an agent or client check
  factures from two different suppliers in the same batch would silently misroute the
  payment. `BillsCurrentComponent` detects mixed-supplier selections and disables the pay
  action with an explicit message instead.
- **Angular's new control-flow syntax**: `@if (x; as y)` is only legal on the *primary*
  `@if`, not on an `@else if` branch — a couple of components needed their
  loading/error/success branches reordered so the data-bearing case comes first.
- **Dev-server file watching**: after creating many new files across several
  directories in one pass, `ng serve`'s incremental rebuild occasionally missed picking
  them up; restarting the dev server (rather than trusting the running one) was the
  reliable way to verify each feature branch against the real backend.

## Verification

Both backend services were run locally throughout (`./mvnw spring-boot:run`) and every
feature was exercised through the dev-server proxy against real seeded data before each
branch was merged — wallet creation/listing/search, deposit, withdraw (1% fee correctly
surfaced), transfer, balance refresh, both facture-payment paths, and the resulting
transaction/facture history all round-trip with the exact field names the mappers
expect.
