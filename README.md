# BadWallet Web Dashboard

Angular 19 SPA for the **Angular / SPA course** exam (L3 S2 2026). Two spaces — Agent de
guichet and Client self-service — consuming the BadWallet API + Payment Service from the
sibling [`badwallet-api`](../badwallet-api) / [`payment-service`](../payment-service)
modules (the Design Patterns exam's backend, in this same repo, treated here as a
read-only dependency).

See [ARCHITECTURE.md](ARCHITECTURE.md) for the Clean Architecture layering and the
reasoning behind each design decision, and [TECHNICAL-REPORT.md](TECHNICAL-REPORT.md)
for the 1-page summary.

## Quick start

You need both backend services running before the frontend is useful — neither has
authentication or CORS configured, which the sections below account for.

```bash
# Terminal 1
cd ../payment-service
./mvnw spring-boot:run        # :8081

# Terminal 2
cd ../badwallet-api
./mvnw spring-boot:run        # :8080
# seed some sample data once it's up:
curl -X POST "http://localhost:8080/api/wallets/seed?numWallets=10&eventsPerWallet=20"

# Terminal 3
cd badwallet-web-dashboard
npm install
npm start                     # ng serve, :4200
```

Open `http://localhost:4200`. You'll land on `/login`: pick **Agent de guichet** (no
phone needed — an agent has no personal wallet) or **Client** with one of the seeded
phone numbers (`+221770000001` through `+221770000010` after seeding).

`npm start` runs `ng serve` with `proxy.conf.json`, which forwards every `/api/*` call
to `localhost:8080`. The Angular app never calls `http://localhost:8080` directly — this
is what lets it talk to a backend with no CORS configuration without touching that
backend's code (see ARCHITECTURE.md for why).

## Scripts

| Command | Does |
|---|---|
| `npm start` | `ng serve` with the dev-server proxy |
| `npm run build` | Production build to `dist/` |
| `npm test` | Unit tests (Karma + Jasmine) |

## Routes

| Route | Space | Notes |
|---|---|---|
| `/login` | — | Role/identity picker (see "Simulated session" in ARCHITECTURE.md) |
| `/dashboard` | Client | Balance, income/expense chart, shortcuts |
| `/transfer` | Client | Send money to another wallet |
| `/transactions` | Client | History with type/date filters |
| `/bills/current` | Client | Unpaid factures this month, pay by selection or by amount |
| `/bills/history` | Client | Factures over a date range |
| `/admin/wallets` | Agent | Paginated list + phone search |
| `/admin/wallets/new` | Agent | Create a wallet |
| `/admin/wallets/:phone` | Agent | Wallet detail, deposit, withdraw |
