# Trip-Go — Online Travel & Tourism Management Portal

A full-stack travel platform built with **Next.js 14**, **Express**, **Prisma ORM**, **Supabase (PostgreSQL & Storage)**, and **Clerk**.

## 📁 Project Structure

```
gotrip/
├── frontend/    # Next.js 14 user-facing app (port 3000)
├── backend/     # Node.js + Express REST API with Prisma (port 5000)
│   ├── prisma/  # Prisma schema & migrations
│   └── src/     # Express routes, controllers, middleware
├── admin/       # Next.js 14 admin dashboard (port 3001)
```

---

## 🚀 Quick Start

### 1. Set Up Supabase Database & Prisma
1. Go to [supabase.com](https://supabase.com) → create a new project
2. Under **Project Settings → Database → Connection String**, copy:
   - **Connection Pooler URL** (Port 6543) → for `DATABASE_URL`
   - **Direct Connection URL** (Port 5432) → for `DIRECT_URL`
3. In `backend/`:
   - Run `npx prisma db push` to synchronize Prisma models with Supabase.
   - Run `npm run db:seed` to populate the database with initial sample destinations, hotels, tour packages, transport schedules, customers, and bookings.

### 2. Set Up Authentication
- **User Website (`frontend/`)**: Uses **Clerk** for customer sign-in/sign-up. Configure `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY`.
- **Admin Dashboard (`admin/`)**: Uses direct **ID & Password** authentication (No Clerk needed).
  - Default Admin ID: `admin`
  - Default Admin Password: `admin123`
  - (Configurable in `backend/.env` via `ADMIN_ID` and `ADMIN_PASSWORD`)

### 3. Configure Environment Variables

Copy `.env.example` to `.env` (or `.env.local`) in each folder and fill in your keys:

**backend/.env** (copy from `backend/.env.example`):
```env
PORT=5000
NODE_ENV=development

# Prisma + Supabase PostgreSQL
DATABASE_URL="postgresql://postgres.[YOUR-PROJECT-REF]:[YOUR-PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://postgres.[YOUR-PROJECT-REF]:[YOUR-PASSWORD]@aws-0-[REGION].pooler.supabase.com:5432/postgres"

# Supabase Storage & Services
SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Clerk Auth (for User Website)
CLERK_SECRET_KEY=your_clerk_secret_key
CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key

# Admin Panel Credentials (ID & Password)
ADMIN_ID=admin
ADMIN_PASSWORD=admin123
JWT_ADMIN_SECRET=tripgo_admin_jwt_secret_key_2026

# Razorpay (Optional - Demo mode works out-of-the-box)
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

**frontend/.env.local** (copy from `frontend/.env.example`):
```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

**admin/.env.local** (copy from `admin/.env.example`):
```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

### 4. Install & Run

```bash
# Backend
cd backend
npm install
npm run prisma:generate   # Generates Prisma client
npm run dev               # Runs on http://localhost:5000

# Frontend (new terminal)
cd frontend
npm install
npm run dev               # Runs on http://localhost:3000

# Admin (new terminal)
cd admin
npm install
npm run dev -- -p 3001    # Runs on http://localhost:3001
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | Next.js 14 (App Router), TypeScript, Tailwind CSS |
| **Admin** | Next.js 14 (App Router), TypeScript, Tailwind CSS |
| **Backend API** | Node.js, Express.js |
| **ORM / Database Access** | **Prisma ORM** |
| **Database** | **Supabase (PostgreSQL)** |
| **Auth** | **Clerk** (users & admin role) |
| **Payment** | Razorpay (demo mode works without keys) |
| **File Storage** | Supabase Storage |

---

## 📊 Prisma Models

The application models in `backend/prisma/schema.prisma` map directly to Supabase:

- `Destination`: Tourist destinations catalog
- `Hotel`: Hotel listings with nested destination relations
- `HotelReview`: Guest reviews and ratings
- `Package`: Curated tour packages
- `Transport`: Bus, Flight, Train, and Taxi schedule & seat inventory
- `UserProfile`: Clerk-synced user records
- `Booking`: User bookings with lifecycle status
- `Payment`: Razorpay transactions and status
- `Invoice`: Invoices for confirmed bookings
- `AuditLog`: Action and change auditing

---

## 📝 Prisma Commands

In `backend/`:
- `npm run prisma:generate` — Generate the Prisma Client
- `npm run prisma:push` — Push the schema changes directly to Supabase PostgreSQL
- `npm run prisma:studio` — Open Prisma Studio GUI for exploring/editing data

---

## 📝 License

MIT — Built for Trip-Go v1.0
