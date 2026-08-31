# Technical Requirements Document (TRD)
## Trip-Go — Online Travel and Tourism Management Portal

| | |
|---|---|
| **Document Version** | 1.0 |
| **Related Document** | Trip-Go PRD v1.0 |
| **Document Type** | Technical Requirements Document |
| **Status** | Draft |

> **Note:** No specific technology stack was provided in the source material. This TRD proposes a standard, widely-used, scalable web architecture suitable for an academic/professional travel booking portal. Adjust the stack section (6.1) to match your actual course/technology requirements if different.

---

## 1. Purpose
This document translates the functional and non-functional requirements defined in the Trip-Go PRD into a technical blueprint — covering system architecture, technology stack, data model, APIs, security, and deployment — to guide the engineering implementation.

## 2. System Overview
Trip-Go is a 3-tier web application:
1. **Presentation Layer** — Responsive web frontend for users and admins
2. **Application Layer** — Backend business logic, APIs, and services
3. **Data Layer** — Relational database storing users, destinations, hotels, packages, bookings, and payments

---

## 3. System Architecture

```
                         ┌────────────────────────┐
                         │      Client Browser      │
                         │  (User & Admin Web UI)   │
                         └────────────┬─────────────┘
                                      │ HTTPS
                         ┌────────────▼─────────────┐
                         │      Web / API Server     │
                         │  (Application Layer /     │
                         │   Business Logic, Auth,   │
                         │   Booking Engine)          │
                         └───┬───────────┬───────────┘
                             │           │
                 ┌───────────▼──┐   ┌────▼─────────────┐
                 │   Database    │   │ Third-Party APIs  │
                 │ (Users, Hotels,│   │ (Payment Gateway, │
                 │ Bookings, etc.)│   │ Flight/Train data)│
                 └────────────────┘   └───────────────────┘
```

### 3.1 Architecture Style
- **Pattern:** Layered / MVC (Model-View-Controller), exposed via a RESTful API
- **Deployment model:** Client-server, cloud/on-premise hosted
- **Communication:** HTTPS/REST (JSON payloads); optional WebSocket for real-time booking status updates

---

## 4. User Roles and Access Levels

| Role | Access |
|---|---|
| **Guest** | Browse destinations, hotels, packages (read-only) |
| **Registered User** | All guest access + booking, payment, profile, booking history |
| **Admin** | Full access to Admin Module (manage users, hotels, packages, destinations, bookings, payments, reports) |
| **Super Admin (optional)** | Admin access + system configuration and admin account management |

---

## 5. Module-Level Technical Breakdown

### 5.1 User Module
- **Auth:** Email/password with hashed storage (e.g., bcrypt); session/token-based auth (JWT recommended)
- **Password recovery:** OTP or time-limited reset link via email service
- **Profile management:** CRUD on user profile table
- **Booking history:** Query bookings table filtered by `user_id`

### 5.2 Destination Module
- Destination catalog with category taxonomy (e.g., `destination_category` table)
- Search implemented via indexed query on name/location/category fields
- Gallery: multiple images per destination (stored in object storage / CDN, referenced by URL in DB)

### 5.3 Hotel Module
- Hotel search with filters: location, date range, price range, rating
- Room inventory and availability tracked per hotel per date range
- Reviews/ratings: separate table linked to `hotel_id` and `user_id`, with aggregate rating computed (cached or on-the-fly)

### 5.4 Transportation Module
- **Bus/Flight/Taxi booking:** Internal inventory tables, or integration with third-party transport/aggregator APIs
- **Train information:** Read-only schedule data (can be sourced from a public/third-party API or static dataset), since live train booking typically requires official rail APIs (e.g., IRCTC-equivalent), which may be out of scope
- Seat/slot locking mechanism to prevent double-booking during checkout

### 5.5 Package Module
- Package catalog with type classification (Holiday, Honeymoon, Family, Adventure, Group)
- Comparison feature: client-side or API endpoint returning multiple package objects for side-by-side rendering

### 5.6 Booking Module
- Central `bookings` table referencing hotel/transport/package + user
- **Booking state machine:** `Pending → Confirmed → Cancelled / Completed`
- Instant confirmation via synchronous booking API response + confirmation email
- Cancellation triggers refund workflow (if applicable) and status update

### 5.7 Payment Module
- Integration with a third-party payment gateway (e.g., Razorpay, Stripe, PayPal) via server-side SDK
- Payment status updated via gateway webhook/callback
- Invoice generation as PDF, stored and linked to the booking record
- Payment history queried per user

### 5.8 Admin Module
- Role-protected routes/endpoints (Admin-only middleware)
- Dashboard: aggregate queries (total bookings, revenue, active users) — consider caching for performance
- CRUD interfaces for Users, Hotels, Packages, Destinations, Bookings, Payments
- Reports: exportable (CSV/PDF) summaries filtered by date range, module, or status

---

## 6. Technology Stack (Proposed)

### 6.1 Suggested Stack
| Layer | Technology Options |
|---|---|
| **Frontend** | HTML5, CSS3, JavaScript (React.js or plain JS); responsive framework (Bootstrap/Tailwind) |
| **Backend** | Node.js (Express) *or* PHP (Laravel) *or* Python (Django/Flask) — choose one based on team expertise |
| **Database** | MySQL / PostgreSQL (relational, given structured booking/payment data) |
| **Authentication** | JWT-based sessions; bcrypt for password hashing |
| **Payment Gateway** | Razorpay / Stripe / PayPal (sandbox for dev, live for production) |
| **File/Image Storage** | Local server storage (dev) or cloud storage/CDN (e.g., AWS S3 + CloudFront) for production |
| **Hosting** | Cloud VM / PaaS (e.g., AWS, Azure, Render, Vercel) or on-campus server for academic deployment |
| **Version Control** | Git + GitHub/GitLab |

*(Adjust to the specific stack mandated by your course/organization if one is required.)*

---

## 7. Data Model (Core Entities)

| Entity | Key Attributes |
|---|---|
| **User** | user_id (PK), name, email, phone, password_hash, created_at |
| **Destination** | destination_id (PK), name, category_id (FK), description, location, images |
| **Hotel** | hotel_id (PK), name, destination_id (FK), address, price_per_night, rating, amenities |
| **HotelReview** | review_id (PK), hotel_id (FK), user_id (FK), rating, comment, created_at |
| **Package** | package_id (PK), name, type (Holiday/Honeymoon/Family/Adventure/Group), destination_id (FK), price, duration, itinerary |
| **Transport** | transport_id (PK), type (Bus/Flight/Train/Taxi), source, destination, departure_time, price |
| **Booking** | booking_id (PK), user_id (FK), booking_type (Hotel/Transport/Package), reference_id (FK), status, booking_date, travel_date |
| **Payment** | payment_id (PK), booking_id (FK), amount, status, payment_method, transaction_id, paid_at |
| **Invoice** | invoice_id (PK), payment_id (FK), invoice_number, generated_at, file_url |
| **Admin** | admin_id (PK), name, email, password_hash, role |

### 7.1 Entity Relationship Summary
- One **User** → many **Bookings**
- One **Booking** → one **Payment**
- One **Payment** → one **Invoice**
- One **Destination** → many **Hotels**, many **Packages**
- One **Hotel** → many **HotelReviews**
- One **Package** → one **Destination** (and an itinerary of activities)

---

## 8. API Design (Representative Endpoints)

| Module | Method | Endpoint | Description |
|---|---|---|---|
| User | POST | `/api/auth/register` | Register a new user |
| User | POST | `/api/auth/login` | Authenticate user, return token |
| User | POST | `/api/auth/forgot-password` | Initiate password recovery |
| User | GET | `/api/users/{id}/bookings` | Get booking history |
| Destination | GET | `/api/destinations` | List/search destinations |
| Destination | GET | `/api/destinations/{id}` | Get destination details + gallery |
| Hotel | GET | `/api/hotels?destination=&dates=&price=` | Search hotels |
| Hotel | GET | `/api/hotels/{id}` | Get hotel details |
| Hotel | POST | `/api/hotels/{id}/reviews` | Submit a review |
| Transport | GET | `/api/transport/bus\|flight\|train\|taxi` | Search transport options |
| Package | GET | `/api/packages?type=` | List packages by type |
| Package | GET | `/api/packages/compare?ids=` | Compare selected packages |
| Booking | POST | `/api/bookings` | Create a booking |
| Booking | PUT | `/api/bookings/{id}/cancel` | Cancel a booking |
| Booking | GET | `/api/bookings/{id}` | Track booking status |
| Payment | POST | `/api/payments` | Initiate payment |
| Payment | GET | `/api/payments/{id}/status` | Get payment status |
| Payment | GET | `/api/payments/{id}/invoice` | Download invoice |
| Admin | GET | `/api/admin/dashboard` | Dashboard summary metrics |
| Admin | CRUD | `/api/admin/{users\|hotels\|packages\|destinations\|bookings\|payments}` | Manage respective entities |
| Admin | GET | `/api/admin/reports?type=&range=` | Generate reports |

All endpoints (except public browse/search) require authentication; Admin endpoints additionally require role-based authorization.

---

## 9. Security Requirements

| Requirement | Detail |
|---|---|
| **Authentication** | JWT or session tokens with expiry; refresh token mechanism |
| **Password storage** | Hashed with bcrypt/argon2, never stored in plain text |
| **Authorization** | Role-based access control (User vs Admin) enforced at API middleware level |
| **Data in transit** | HTTPS/TLS enforced across all endpoints |
| **Payment data** | No raw card data stored on Trip-Go servers; delegate to PCI-DSS compliant gateway |
| **Input validation** | Server-side validation/sanitization to prevent SQL injection and XSS |
| **Rate limiting** | Applied to auth and payment endpoints to mitigate abuse |
| **Audit logging** | Booking, cancellation, and payment events logged with timestamp and user ID |

---

## 10. Non-Functional Requirements (Technical)

| Category | Target |
|---|---|
| **Performance** | API response time target < 2s under normal load |
| **Scalability** | Stateless backend services to allow horizontal scaling; database indexing on search-heavy fields (destination, hotel, price) |
| **Availability** | Target uptime 99%+ for production; graceful degradation if third-party APIs (payment/transport) are unavailable |
| **Backup & Recovery** | Scheduled database backups; recovery point objective (RPO) defined per deployment environment |
| **Browser Compatibility** | Latest versions of Chrome, Firefox, Edge, Safari |
| **Responsiveness** | Mobile-first responsive layout for all user-facing pages |
| **Maintainability** | Modular codebase aligned to the 8 functional modules; documented API contracts |

---

## 11. Deployment Architecture (Proposed)

```
Developer → Git Repository → CI/CD Pipeline → Staging Environment → Production Environment
                                                        │
                                          ┌─────────────┴─────────────┐
                                          │                           │
                                   App Server(s)              Managed Database
                                   (auto-scaled)               (with backups)
                                          │
                                   CDN / Object Storage
                                   (images, invoices)
```

- **Environments:** Development → Staging → Production
- **CI/CD:** Automated build/test/deploy pipeline (e.g., GitHub Actions)
- **Monitoring:** Application logs + uptime monitoring; error tracking (e.g., Sentry) recommended

---

## 12. Testing Strategy

| Test Type | Scope |
|---|---|
| **Unit Testing** | Individual functions (auth, booking calculations, price aggregation) |
| **Integration Testing** | Module interactions (e.g., booking → payment → invoice) |
| **API Testing** | All REST endpoints for correctness and auth enforcement |
| **UI/UX Testing** | Cross-browser, responsive layout validation |
| **Security Testing** | Auth bypass attempts, input validation, payment flow security |
| **Load Testing** | Concurrent booking/search scenarios |
| **UAT** | End-to-end user and admin workflows before go-live |

---

## 13. Assumptions
- A relational database is assumed given the highly structured nature of bookings, payments, and inventory.
- Real-time flight/train seat inventory will depend on availability of a suitable third-party API; if unavailable, these modules will operate with static/informational data.
- Exact technology stack (language/framework) is left flexible and should be finalized based on team skill set or academic requirements.

## 14. Appendix
This TRD complements the Trip-Go PRD v1.0 and should be reviewed alongside it during design and development planning.
