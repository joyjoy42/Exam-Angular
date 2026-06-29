# Architecture

## 1. Layering

```
┌─────────────────────────────────────────────────────────────────┐
│ presentation                                                    │
│   features/   (auth, agent, dashboard, transfer,                │
│                transactions, billing)                           │
│   core/       (layout shells, guards, app.config wiring)        │
│   shared/     (Material-wrapped ui/, pipes/, validators/)        │
└───────────────────────────┬───────────────────────────────────--┘
                            │ depends on
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│ application                                                     │
│   use-cases (one class per action, `execute()`)                  │
│   state (SessionStore, BalanceStore — signal-based)              │
└───────────────────────────┬───────────────────────────────────--┘
                            │ depends on
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│ domain                                                           │
│   entities (Wallet, Transaction, Facture)                        │
│   repository ports (abstract classes: WalletRepository, ...)     │
│   DomainError hierarchy                                          │
│   zero Angular/HTTP imports                                      │
└───────────────────────────△───────────────────────────────────--┘
                            │ implements
┌───────────────────────────┴───────────────────────────────────--┐
│ infrastructure                                                   │
│   Http*Repository (the only port implementations)                │
│   DTOs + mappers (DTO ↔ entity)                                  │
│   error interceptor, error mapper                                │
└───────────────────────────────────────────────────────────────--┘
```

The dependency rule is one-directional and enforced two ways:

1. **TypeScript path aliases** (`tsconfig.json`): `@domain/*`, `@application/*`,
   `@infrastructure/*`, `@core/*`, `@shared/*`, `@features/*`. A reviewer can grep for
   `from '@infrastructure` outside `app.config.ts` and expect zero results.
2. **DI wiring lives in exactly one file**, `app.config.ts`:
   ```ts
   { provide: WalletRepository, useClass: HttpWalletRepository },
   { provide: TransactionRepository, useClass: HttpTransactionRepository },
   { provide: BillingRepository, useClass: HttpBillingRepository },
   ```
   Every use-case, guard and component injects the **abstract class** (`WalletRepository`),
   never the concrete `Http*Repository`. Swapping in a fake repository for a test, an
   IndexedDB-backed offline cache, or a different backend later touches this file and
   the one new adapter class — nothing else.

There are no `@NgModule`s anywhere in this app — Angular 19, 100% standalone components,
functional guards/interceptors, `provideXxx()` functions in `app.config.ts`. The PDF
brief's suggested `CoreModule`/`SharedModule` map onto `core/`/`shared/` as plain folders
plus that one providers array; that mapping is intentional, not a shortcut, since the
brief itself says to prefer standalone on Angular 14+.

## 2. Why each layer exists

- **domain/** is the only place business *rules* live, and the only layer with zero
  framework dependencies (no `@Injectable`, no RxJS-as-API-shape beyond `Observable` used
  as a generic return type). `WalletRepository`, `TransactionRepository` and
  `BillingRepository` are abstract classes rather than TypeScript `interface`s
  specifically so they can double as Angular DI tokens — an interface erases at runtime
  and can't be `provide`d.
- **application/** orchestrates: one class per use-case (`DepositUseCase`,
  `TransferUseCase`, `PaySelectedFacturesUseCase`, ...), each a thin pass-through to a
  repository port via a uniform `UseCase<TRequest, TResponse> { execute() }` contract.
  They deliberately know nothing about *who* is calling them or *why* — see §4 for where
  that decision actually lives.
- **infrastructure/** is the only layer allowed to know `HttpClient`, DTOs, and the
  backend's actual JSON shapes exist. Each resource (`wallet`, `transaction`, `billing`)
  has its own `*.dto.ts` (raw shapes), `*.mapper.ts` (DTO → entity), and
  `http-*.repository.ts` (the port implementation).
- **presentation** (`core/`, `shared/`, `features/`) is the only layer allowed to import
  Angular Material. `shared/ui/` wraps every Material primitive used more than once
  (`NotificationService` → `MatSnackBar`, `ConfirmDialogService` → `MatDialog`,
  `LoaderComponent` → `MatProgressSpinner`) so a future redesign swaps one file per
  primitive instead of every feature component.

## 3. State management

Two signal-based stores in `application/state/`, both `providedIn: 'root'`:

- **`BalanceStore`** — `signal<number>` read by the shared header and the dashboard.
  Written by every use-case call site that mutates the *signed-in client's own* balance
  (transfer, pay-current-bill, pay-selected-factures) and by the dashboard on load (an
  explicit `GET /api/wallets/{phone}/balance` call, not a cached value — see §6.1).
  **Not** written by deposit/withdraw, because those are agent operations on an arbitrary
  *other* wallet; `WalletDetailComponent` updates its own local `wallet` signal instead.
  This split is a deliberate decision made at each call site, not in the use-cases
  themselves — `DepositUseCase`/`WithdrawUseCase`/`TransferUseCase` are identical in
  shape and have no idea whose balance they're touching.
- **`SessionStore`** — the simulated identity (§4), persisted to `sessionStorage`,
  exposing a `role` signal that `roleGuard`/`guestGuard` read.

No NgRx/Akita — two pieces of genuinely cross-cutting state didn't justify a state
library, and Angular 19 signals already give the "header updates without a page reload"
requirement for free.

## 4. Simulated session — why, and how it stays isolated

`badwallet-api` has **no authentication or authorization at all** (verified: no
Security/Auth/CORS classes anywhere in the module). The brief still requires two
role-gated spaces, so `/login` (`features/auth/login.component.ts`) lets a visitor pick:

- **Client** — enters a phone number, which is verified with a real
  `GetWalletByPhoneUseCase` call (not just a regex). The resulting wallet's `id`/`code`
  seed `SessionStore` and `BalanceStore`.
- **Agent** — no phone; an agent has no personal wallet in this domain.

This is a presentation-layer adapter on purpose. `roleGuard`/`guestGuard` and the login
feature are the *only* code that knows sessions are simulated. Swapping in real JWT auth
later means replacing `SessionStore`'s persistence and the login feature; no use-case,
repository, or domain type changes, because none of them reference `SessionStore` at all
— components read it, decide what's "self" vs "other", and pass plain phone
numbers/wallet ids into the same use-cases either way.

## 5. CORS, solved without touching the backend

Also unconfigured in `badwallet-api`. Rather than add a `WebMvcConfigurer` to someone
else's already-tagged exam submission, `proxy.conf.json` + `angular.json`'s
`serve.options.proxyConfig` forward every `/api/*` request from the dev server's own
origin (`localhost:4200`) to `localhost:8080` server-side. The Angular app only ever
calls relative `/api/...` (`environment.apiBaseUrl = '/api'`) — from the browser's
perspective every request is same-origin, so no preflight, no CORS error, zero backend
changes. A production deployment behind a reverse proxy that maps `/api` to the backend
keeps the same `environment.prod.ts` value working unchanged.

## 6. Notable decisions

### 6.1 Dashboard re-fetches the balance; it doesn't trust the store

Early on, `DashboardComponent` just read `BalanceStore.balance()`. That's wrong after a
page refresh: `SessionStore` rehydrates from `sessionStorage`, but `BalanceStore` is an
in-memory signal that resets to `0` on reload, and nothing re-populates it unless the
user transfers money or pays a bill. The dashboard now calls
`GetWalletBalanceUseCase` (`GET /api/wallets/{phone}/balance`) on every load — which is
also just what the brief actually asks for ("Affichage **en temps réel** du solde
actuel").

### 6.2 Two payment paths on `/bills/current`, both real backend capabilities

The brief lists both `POST /api/wallets/pay-factures` and `POST /api/wallets/pay` as
valid endpoints for "payer en un clic". They have different shapes: pay-by-references
takes exact factures (the checkbox flow, primary), pay-by-amount takes a free amount for
*one* supplier. Since the backend accepts a single `serviceName` per pay-factures call,
the UI disables "Payer la sélection" with an explicit hint if the checked factures span
two suppliers, rather than silently guessing one.

### 6.3 Deliberately skipped: `Money`/`PhoneNumber` value-object classes

An earlier draft wrapped `balance`/`amount` in a `Money` class (currency-checked
arithmetic) and `phoneNumber` in a `PhoneNumber` class. Neither survived: every wallet in
this domain operates in one fixed currency, so there is no cross-currency arithmetic to
protect against, and a `PhoneNumber` wrapper would force every entity field, mapper, and
template to unwrap `.value` for a benefit (centralizing a regex) that a plain
`isValidPhoneFormat()` helper in `domain/shared/phone.ts` gets just as well. Both would
have been Clean-Architecture ceremony without a real problem behind them. The phone
*format rule itself* is real domain knowledge worth centralizing — which is why that one
helper exists and is reused by every validator that needs it.

### 6.4 Deliberately skipped: a custom `minAmountValidator`

`Validators.min(0.01)` already expresses "amount must be at least 0.01" — the same rule
the backend enforces via `@DecimalMin`. A wrapper function would just rename a built-in.

## 7. Reactive Forms & validation

- **Sync**: `phoneFormatValidator()` (mirrors the backend's phone regex),
  `differentPhoneValidator(selfPhone)` (group-level — transfer destination ≠ sender),
  built-in `Validators.required`/`.min`/`.email`.
- **Async**: `walletExistsValidator(checkWalletExists)` on the transfer form's
  destination field, backed by `CheckWalletExistsUseCase` (a 404 from the repository is
  swallowed into `false`, not propagated as an error — "doesn't exist" is an expected
  outcome here). Debounced via the control's `updateOn: 'blur'` rather than a manual
  `debounceTime` stream — the field validates once per edit instead of per keystroke.

## 8. Testing

`application/transactions/transfer.use-case.spec.ts` is the clearest demonstration of
the payoff: it tests `TransferUseCase` against a hand-written fake
`TransactionRepository` with no `HttpClient`, no `TestBed`, no Angular test harness at
all — because the use-case only ever depends on the abstract repository class. The same
approach covers the validators (`shared/validators/*.spec.ts`, fake use-cases where
needed), the DTO↔entity mappers (`wallet.mapper.spec.ts`), the HTTP error→DomainError
mapping (`api-error.mapper.spec.ts`), and the formatting pipes.

## 9. Design patterns, named

- **Repository / Ports & Adapters** — `WalletRepository`/`TransactionRepository`/
  `BillingRepository` are the ports; `Http*Repository` are the only adapters.
- **Facade** — each use-case is a minimal facade over its repository, giving components
  a single, uniformly-shaped (`execute()`) thing to call instead of reaching into HTTP
  details.
- **Strategy / Chain of Responsibility** — the functional HTTP interceptor pipeline
  (`provideHttpClient(withInterceptors([errorInterceptor]))`) and route guards
  (`canActivate: [roleGuard('CLIENT')]`) are both swappable strategies plugged in at
  composition time in `app.config.ts`/`app.routes.ts`.
- **Observer** — Angular signals (`BalanceStore`, `SessionStore`) and RxJS
  (`Observable`-returning use-cases) are both push-based observer implementations; it's
  what makes "the header updates with no reload" require zero manual wiring.
