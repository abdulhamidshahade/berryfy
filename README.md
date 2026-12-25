# <img align="absmiddle" width="44" height="44" alt="Berryfy logo" src="https://github.com/user-attachments/assets/6392ae45-0de5-4f5f-b804-6f84094f172d" /> Berryfy

Full-stack e-commerce platform built with **.NET 9**, **Next.js 16**, **PostgreSQL 18**, and **Stripe** — containerized with Docker.

[![.NET 9](https://img.shields.io/badge/.NET-9.0-512BD4?style=flat&logo=dotnet)](https://dotnet.microsoft.com/)
[![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?style=flat&logo=next.js)](https://nextjs.org/)
[![React 19](https://img.shields.io/badge/React-19-61DAFB?style=flat&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat&logo=tailwindcss)](https://tailwindcss.com/)
[![PostgreSQL 18](https://img.shields.io/badge/PostgreSQL-18-4169E1?style=flat&logo=postgresql)](https://www.postgresql.org/)
[![Stripe](https://img.shields.io/badge/Stripe-Payments-635BFF?style=flat&logo=stripe)](https://stripe.com/)

<img width="1774" height="887" alt="Berryfy preview" src="https://github.com/user-attachments/assets/c127fc70-8af6-4dc3-b9e4-598c815f5b57" />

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
