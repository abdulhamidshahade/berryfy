<p align="center">
  <a href="https://berryfy.org">
    <img width="100" height="100" alt="Berryfy logo" src="berryfy-logo.svg" />
  </a>
</p>

<h1 align="center">Berryfy</h1>

<p align="center">
  <a href="#quick-start">Documentation</a> |
  <a href="https://berryfy.org">Website</a> |
  <a href="https://demo.berryfy.org/auth/login">Live Demo</a>
</p>

<p align="center">Self-hosted, single-tenant e-commerce platform</p>

Full-stack e-commerce platform built with **.NET 9**, **Next.js 16**, **PostgreSQL 18**, and **Stripe** — containerized with Docker.

## Live Demo

**[demo.berryfy.org](https://demo.berryfy.org/auth/login)** — explore the storefront and admin dashboard.

## Features

- **Storefront:** Product catalog with search, filtering, sorting, categories, guest & user carts, wishlists, coupons, checkout, and order tracking.
- **Payments & Inventory:** Stripe checkout, webhooks, refunds, PDF receipts, and stock reservation/deduction with low-stock alerts.
- **Auth & Security:** JWT access + rotating refresh tokens, role-based access (`User`, `Admin`, `SuperAdmin`), email OTP verification, and password reset via Resend.
- **Admin Dashboard:** Analytics, product/category/inventory management, order fulfillment, coupon distribution, payment records, user/role management, and shop settings.

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| **Backend** | .NET 9, ASP.NET Core Web API, Clean/Layered Architecture, FluentValidation, AutoMapper, Serilog, OpenAPI + Scalar |
| **Frontend** | Next.js 16 (App Router, Server Actions), React 19, TypeScript 5, Tailwind CSS 4, Stripe Elements |
| **Data & Services** | PostgreSQL 18 (`Npgsql` + `DbUp` SQL migrations), Stripe (`Stripe.net`), Resend |
| **DevOps & Tests** | Docker Compose, xUnit (`Berryfy.Tests`), Node test runner (`Berryfy.Web`) |

## Project Structure

```text
Berryfy/
├── Berryfy.Domain/          # Entities, constants, and repository interfaces
├── Berryfy.Application/     # Services, DTOs, validation, and mapping
├── Berryfy.Infrastructure/  # PostgreSQL repositories, DbUp migrations, Stripe, Resend
├── Berryfy.API/             # REST API controllers, auth, rate limiting, Scalar docs
├── Berryfy.Web/             # Next.js 16 storefront & admin dashboard
├── Berryfy.Tests/           # Backend unit & architecture tests
├── docker-compose.yml       # PostgreSQL + API + Web stack
└── .env.example             # Environment variable template
```

## Quick Start

### Docker Compose (Recommended)

```bash
git clone https://github.com/abdulhamidshahade/Berryfy.git
cd Berryfy
cp .env.example .env   # Fill in PostgreSQL, JWT, superadmin, Stripe, and Resend values
docker compose up --build
```

| Service | URL |
|---------|-----|
| Storefront & Admin | http://localhost:30305 |
| API & Scalar Docs | http://localhost:7105/scalar/v1 |
| Health Check | http://localhost:7105/health/live |
| PostgreSQL | `localhost:5434` |

Database migrations and initial seeding run automatically on API startup.

### Local Development

Requires **.NET 9 SDK**, **Node.js 20+**, and **PostgreSQL 18**.

```bash
# Backend API
dotnet run --project Berryfy.API

# Frontend (in another terminal, runs on http://localhost:3001)
cd Berryfy.Web
npm install
npm run dev
```

### Tests

```bash
# Backend
dotnet test Berryfy.Tests

# Frontend
cd Berryfy.Web && npm test
```

## Contributing & License

Contributions are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md).  
Licensed under the [MIT License](LICENSE.txt).

**Author:** Abdulhamid Shahade — [GitHub](https://github.com/abdulhamidshahade) · [LinkedIn](https://linkedin.com/in/abdulhamidshahade) · [Email](mailto:shahade.abdulhamid@gmail.com)
