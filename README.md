# NexusEvents

A full-stack event discovery, ticketing, and management platform built with **Spring Boot 3 (Java 21)** and **React 19 + Vite + Tailwind CSS**.

NexusEvents connects attendees with live concerts, conferences, workshops, and community gatherings while giving event hosts a dedicated studio to manage listings, ticket tiers, galleries, and guest rosters—and giving administrators full moderation controls.

---

## Key Features

### Public & Customer Experience
- **Live Event Discovery:** Search by event name, city, state, venue, or keyword; filter by city; sort by date or name.
- **Rich Event Pages:** Multi-image galleries, full venue address, registration deadline, organizer contact details, live ticket availability, and verified attendee reviews with ratings.
- **Seamless Ticketing:** Supports both **free (`$0`) instant registration** and **paid ticket tiers** via Stripe PaymentIntents, with stock-capped quantity selection and copyable digital ticket codes.
- **Customer Dashboard:** Track order history, view digital passes, and initialize payment for pending orders.
- **Light & Dark Mode:** Persistent editorial light/dark theme toggle with accessible focus states and mobile-first navigation.

### Host Studio (`HOST` Role)
- **Event Lifecycle Management:** Create, edit (basics, schedule, venue address, contact info), and cancel events (automatically cancels pending orders, releases reserved ticket inventory, and notifies confirmed attendees).
- **Ticket Tier Manager:** Create, inline-edit, and delete free or paid ticket tiers with live sold/available progress bars and protection against reducing capacity below sold tickets.
- **Gallery Manager:** Upload and manage event photos via Cloudinary with MIME-type and 5 MB size validation.
- **Attendee Roster:** Search confirmed guests by name, email, or ticket tier and export formula-safe CSV lists.

### Admin Console (`ADMIN` Role)
- **User Management:** View registered users and update roles (`CUSTOMER` / `HOST`) with self-demotion protection.
- **Event Moderation:** Update event statuses (`UPCOMING`, `ACTIVE`, `COMPLETED`, `CANCELLED`) with automatic pending-order inventory release on cancellation.
- **Order Management:** Inspect all platform orders and manually confirm pending orders as paid.
- **Category Management:** Create and delete event categories (protected when in use).

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Backend** | Java 21, Spring Boot 3.3.2, Spring Security (JWT + Method RBAC), Spring Data JPA / Hibernate, MySQL, MapStruct, Lombok, Stripe Java SDK, Cloudinary SDK, Spring Mail, SpringDoc OpenAPI (Swagger) |
| **Frontend** | React 19, Vite 7, React Router 7 (route-level code splitting), TanStack React Query 5, React Hook Form + Zod, Tailwind CSS 3, Lucide Icons |
| **Testing** | JUnit 5, Spring Boot MockMvc, H2 in-memory database (`test` profile), ESLint 9 |

---

## Project Structure

```text
Nexus-Events/
├── Backend/
│   └── NexEvent/
│       ├── pom.xml
│       ├── .env.example
│       └── src/
│           ├── main/java/com/nexevent/
│           │   ├── config/             # Security, CORS, JWT & Async config
│           │   ├── controller/         # Public, Auth, Order, Review, Host, Admin, Stripe Webhook
│           │   ├── dao/                # JPA repositories (with pessimistic locking & JOIN FETCH)
│           │   ├── dto/                # Validated request & response DTOs
│           │   ├── entities/           # JPA domain models
│           │   ├── global_exception/   # Centralized HTTP status & validation error mapping
│           │   ├── mapper/             # MapStruct mappers
│           │   ├── security/           # JWT generation & stateless filter
│           │   └── service/            # Business logic interfaces & implementations
│           ├── main/resources/
│           │   └── application.yaml    # Environment-driven configuration
│           └── test/                   # H2-backed MockMvc integration tests
└── Frontend/
    └── New folder (4)/
        ├── package.json
        ├── .env.example
        ├── public/images/              # Hero & fallback editorial visuals
        └── src/
            ├── components/             # Layout, HeroSection, EventCard, ProtectedRoute, UI primitives
            ├── contexts/               # AuthContext (JWT hydration/RBAC) & ThemeContext
            ├── lib/                    # Centralized API client & Zod validation schemas
            └── pages/                  # Explore, Event Detail, Auth, Customer, Host Studio & Admin Console
```

---

## Getting Started

### Prerequisites
- **Java 21+** and **Maven 3.9+**
- **Node.js 20+** and **npm 10+**
- **MySQL 8+** (for running the backend locally; tests use H2 in-memory DB)

### 1. Backend Setup (`Backend/NexEvent`)

1. Copy the environment template and fill in your credentials:
   ```bash
   cd Backend/NexEvent
   cp .env.example .env
   ```
2. Export the variables from `.env` (or pass them via your IDE/shell):

   | Variable | Description | Default |
   |---|---|---|
   | `SERVER_PORT` | Backend HTTP port | `9090` |
   | `CORS_ALLOWED_ORIGINS` | Comma-separated frontend origins | `http://localhost:5173,http://localhost:3000` |
   | `JWT_SECRET_KEY` | Base64-encoded 256-bit+ HMAC secret | dev fallback (override in prod) |
   | `JWT_EXPIRATION_MS` | JWT lifetime in milliseconds | `86400000` (24h) |
   | `DB_URL` | MySQL JDBC connection URL | `jdbc:mysql://localhost:3306/eventdb?createDatabaseIfNotExist=true` |
   | `DB_USERNAME` / `DB_PASSWORD` | MySQL credentials | `root` / `root` |
   | `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM` | SMTP settings for transactional emails | Brevo relay defaults |
   | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Stripe API & webhook signing keys | placeholders |
   | `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Cloudinary credentials for event image uploads | placeholders |

3. Run the backend tests (uses H2—no MySQL required):
   ```bash
   mvn test
   ```

4. Start the Spring Boot server:
   ```bash
   mvn spring-boot:run
   ```

   API Swagger UI is available at `http://localhost:9090/swagger-ui.html`.

### 2. Frontend Setup (`Frontend/New folder (4)`)

1. Install dependencies and configure the API URL:
   ```bash
   cd "Frontend/New folder (4)"
   cp .env.example .env
   npm install
   ```
   `.env` sets `VITE_API_BASE_URL=http://localhost:9090/api` by default.

2. Start the development server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` in your browser.

3. Lint and build for production:
   ```bash
   npm run lint
   npm run build
   ```

---

## API Overview

| Scope | Method & Path | Access |
|---|---|---|
| **Auth** | `POST /api/auth/register`, `POST /api/auth/login` | Public |
| **Events** | `GET /api/events`, `GET /api/events/{eventId}`, `GET /api/events/{eventId}/tickets`, `GET /api/events/{eventId}/images`, `GET /api/events/{eventId}/reviews` | Public |
| **Reviews** | `POST /api/events/{eventId}/reviews` | `CUSTOMER` (with completed order) |
| **Orders** | `GET /api/orders`, `GET /api/orders/{orderId}`, `POST /api/orders`, `POST /api/orders/{orderId}/create-payment-intent` | `CUSTOMER` |
| **Host** | `GET/POST /api/host/events`, `GET/PUT/DELETE /api/host/events/{eventId}`, `GET/POST /api/host/events/{eventId}/tickets`, `PUT/DELETE /api/host/events/{eventId}/tickets/{ticketTypeId}`, `POST/DELETE /api/host/events/{eventId}/images[/{imageId}]`, `GET /api/host/events/{eventId}/attendees` | `HOST` (owner) |
| **Admin** | `GET /api/admin/users`, `PUT /api/admin/users/{userId}/role`, `GET /api/admin/events`, `PUT /api/admin/events/{eventId}/status`, `GET /api/admin/orders`, `POST /api/admin/orders/{orderId}/mark-as-paid`, `GET/POST/DELETE /api/admin/categories[/{categoryId}]` | `ADMIN` |
| **Webhooks** | `POST /api/stripe/webhook` | Stripe Signature Verified |

---

## Security & Reliability Highlights
- **Concurrency-safe ticketing:** Pessimistic write locks (`PESSIMISTIC_WRITE`) in deterministic UUID order prevent ticket overselling and deadlocks; duplicate line-item quantities use overflow-safe `Math.addExact`.
- **Verified webhooks:** Stripe webhooks verify signatures, order metadata, amount, and currency, and automatically release ticket inventory on failed or canceled payments.
- **PII protection:** Public review listings and admin summaries expose user display usernames rather than email addresses.
- **Role-based access control:** Enforced both in Spring Security (`@PreAuthorize`) and in the frontend router (`ProtectedRoute` with `allowedRoles`).
