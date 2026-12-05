# Maa Bhagwati Kisan Seva Kendra (Bhagwati Kisan Mart)
## Engineering Documentation & Architectural Manual

Welcome to the technical documentation repository for **Maa Bhagwati Kisan Seva Kendra** (`Bhagwati-Kisan-Mart`), an agritech commerce platform designed specifically for rural Western Uttar Pradesh (UP).

---

## 1. System Overview

Bhagwati Kisan Mart connects farmers with government-authorized agrochemicals, certified seeds, crop nutrition, and farm tools. The platform combines rural UX ergonomics with production-grade backend engineering.

- **Frontend:** Next.js 16 (Turbopack, App Router), React 19, TypeScript, Vanilla CSS + Tailwind CSS utilities with Stitch design system.
- **Backend:** NestJS 11, TypeScript, PostgreSQL (direct `pg` pool driver with parameterized SQL and explicit repository pattern).
- **Testing:** Playwright E2E suite covering 100% of customer storefront and admin management workflows.

---

## 2. Architecture & Monorepo Structure

```
Bhagwati-Kisan-Mart/
├── backend/                        # NestJS API Server (Port 4000)
│   ├── src/
│   │   ├── common/                 # Interceptors, Filters, Middlewares, DTOs
│   │   │   ├── filters/            # Redacting HttpExceptionFilter
│   │   │   ├── interceptors/       # Envelope TransformInterceptor, LoggingInterceptor
│   │   │   └── middleware/         # RequestIdMiddleware (x-request-id)
│   │   ├── config/                 # Fail-fast Joi environment validation
│   │   ├── database/               # PostgreSQL pool connection and SQL migrations
│   │   │   └── migrations/         # 001_initial_schema.sql, 002_user_profiles_and_staff.sql
│   │   └── modules/
│   │       ├── auth/               # Phone + OTP authentication, JWT tokens, Dev mock
│   │       ├── users/              # Farmer profiles & address book
│   │       ├── products/           # Dynamic catalog query, filters & stock management
│   │       ├── orders/             # Finite state machine, atomic stock decrement, idempotency
│   │       └── admin/              # Staff RBAC, inventory adjustments, order management
│   └── test/                       # Backend unit and integration specs
│
├── frontend/                       # Next.js Web Application (Port 3000)
│   ├── src/
│   │   ├── app/                    # Next.js App Router
│   │   │   ├── page.tsx            # Rural UP Landing Page with Dosage Calculator
│   │   │   ├── products/           # Sticky sidebar catalog with dynamic filters & sorting
│   │   │   │   └── [id]/page.tsx   # Product detail with chemical specs & lab testing seals
│   │   │   ├── cart/page.tsx       # Cart with free delivery progress meter
│   │   │   ├── checkout/page.tsx   # COD / Dukaan pickup checkout with idempotency guard
│   │   │   ├── orders/             # Farmer order history & tracking timeline
│   │   │   ├── profile/page.tsx    # Farmer profile with verified KCC badge & address editor
│   │   │   └── admin/page.tsx      # High-density operator & owner portal
│   │   ├── components/             # Reusable UI components (Header, Footer, ProductCard, LoginModal)
│   │   ├── context/                # AuthContext, CartContext
│   │   └── lib/api/                # Strongly-typed Axios client with automatic envelope unwrapping
│   └── tests/
│       ├── customer-flows.spec.ts  # 5 automated customer journeys
│       └── admin-flows.spec.ts     # 4 automated admin & operator workflows
│
└── docs/                           # Architecture decision records, PRD, and context files
    ├── PRD.md                      # Product Requirements Document
    ├── context/                    # Context files for modules & integrations
    │   ├── products-module.md      # Catalog & filter engineering specs
    │   ├── frontend-integration.md # Next.js frontend architecture & test coverage
    │   ├── orders-module.md        # State machine & atomic decrement rules
    │   ├── auth-module.md          # OTP & JWT security specifications
    │   ├── admin-module.md         # Operator RBAC & staff controls
    │   └── users-module.md         # Profile schema & village delivery addresses
    ├── database-schema-v1.md       # PostgreSQL schema definition & constraints
    ├── order-state-machine.md      # Finite State Machine transitions
    └── engineering-rules.md        # Core engineering principles & anti-patterns
```

---

## 3. Key Capabilities & Engineering Highlights

### A. Dynamic Catalog Filtering & Search (`ProductsModule`)
- **Dynamic Filters Endpoint (`GET /api/v1/products/filters`):** Aggregates product counts across all 8 active categories, active manufacturer brands, and live `minPrice`/`maxPrice` bounds from PostgreSQL in a single round-trip.
- **Parametric Querying (`GET /api/v1/products`):**
  - Search: Full-text search across product name, chemical composition, and category.
  - Multi-brand: Supports single and comma-separated brand filters.
  - Price Range: Bounded by `minPrice` and `maxPrice`.
  - Stock Toggle: `inStockOnly=true` filters items with `stock_qty > 0`.
  - Sorting: Options for `price_asc`, `price_desc`, `name_asc`, and `created_desc`.
- **Frontend Catalog Ergonomics:**
  - Sticky desktop sidebar with responsive mobile slide-up filter sheet.
  - Interactive dual-range price slider.
  - Quick-filter chips for primary Western UP crops (`धान`, `गेहूँ`, `गन्ना`, `सरसों`).
  - Active filter dismiss pill bar with 1-click removal and "सभी हटाएं (Clear all)".

### B. Concurrency-Safe Inventory & Finite State Machine (`OrdersModule`)
- **Atomic Stock Decrement:** Stock is reserved at order creation via single atomic SQL:
  ```sql
  UPDATE products 
  SET stock_qty = stock_qty - $1 
  WHERE id = $2 AND stock_qty >= $1 AND is_active = true 
  RETURNING stock_qty;
  ```
- **FSM Order Lifecycles:**
  - **Pickup Flow:** `placed` $\to$ `confirmed` $\to$ `packed` $\to$ `ready_for_pickup` $\to$ `picked_up`
  - **Delivery Flow:** `placed` $\to$ `confirmed` $\to$ `packed` $\to$ `out_for_delivery` $\to$ `delivered`
  - **Cancellation:** Releases reserved stock back to inventory safely.
- **Idempotency Protection:** Enforces `idempotency-key` header to prevent duplicate orders during network retries.

### C. Rural UP UX Ergonomics
- **Bilingual Interface:** Hindi primary labels (`ऑर्डर दर्ज करें`, `सामान मिलने पर नकद भुगतान`) paired with English subtext for unambiguous clarity.
- **Visual Trust Seals:** `प्रयोगशाला परीक्षित` (Lab Tested), `होलोग्राम सील पैक` (Tamper Proof), and `प्राधिकृत डीपो` (Govt. Licensed) badges with GST percentages.
- **Dosage Calculator:** Prevents chemical misuse and guides farmers on exact millilitre/gram requirements per acre.
- **Free Village Delivery Meter:** Dynamic delivery meter encouraging cart threshold qualification (₹1,500).

---

## 4. Local Development & Setup

### Prerequisites
- Node.js $\ge$ 18.0.0
- npm $\ge$ 9.0.0
- PostgreSQL database instance (Supabase or local Postgres)

### Backend Setup
```bash
cd backend
npm install

# Configure environment in .env
# DATABASE_URL=postgresql://...
# JWT_SECRET=...
# PORT=4000

# Run migrations
npm run migration:run

# Build and start dev server
npm run build
npm run start:dev
```

### Frontend Setup
```bash
cd frontend
npm install

# Start Next.js Turbopack development server (Port 3000)
npm run dev

# Or build production bundle
npm run build
npm start
```

---

## 5. Automated Verification & Test Suite

The test suite consists of 9 comprehensive Playwright end-to-end flows validating customer and operator journeys.

```bash
cd frontend

# Run complete test suite (both customer and admin)
npx playwright test

# Run customer storefront & checkout flows
npx playwright test tests/customer-flows.spec.ts

# Run admin operator & inventory management flows
npx playwright test tests/admin-flows.spec.ts
```

### Test Pass Matrix (100% Passing)

| Suite | Flow | Description | Result |
| :--- | :--- | :--- | :---: |
| **Customer** | Flow 1: Landing Page | Rural branding, GSTIN, category grid, dosage calculator, live products | **PASSED** |
| **Customer** | Flow 2: Catalog & Detail | Filter sidebar, price range, brand filters, crop chips, detail page | **PASSED** |
| **Customer** | Flow 3: Cart Management | Quantity increments, badge updates, free delivery threshold meter | **PASSED** |
| **Customer** | Flow 4: Checkout & COD | Phone OTP login, dukaan pickup / delivery toggle, COD order placement | **PASSED** |
| **Customer** | Flow 5: Farmer Profile | Profile data display, KCC badge, inline village address editing | **PASSED** |
| **Admin** | Flow 1: Admin Auth Guard | Route protection, operator login, 6-digit OTP, owner dashboard access | **PASSED** |
| **Admin** | Flow 2: Order Lifecycle | Advances placed order through finite state machine to packing | **PASSED** |
| **Admin** | Flow 3: Inventory Stock | Inline stock adjustment and real-time database update | **PASSED** |
| **Admin** | Flow 4: Staff Management | Operator role assignment and staff controls | **PASSED** |

---

## 6. Architecture & Engineering References

For in-depth specifications, refer to the documents in `docs/`:
- [Product Requirements Document (PRD)](./PRD.md)
- [Database Schema Specification](./database-schema-v1.md)
- [Order Finite State Machine](./order-state-machine.md)
- [Engineering Rules & Anti-Patterns](./engineering-rules.md)
- [Products Module & Dynamic Filters](./context/products-module.md)
- [Frontend Integration & Ergonomics](./context/frontend-integration.md)
