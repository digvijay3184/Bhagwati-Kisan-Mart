# Maa Bhagwati Kisan Seva Kendra (माँ भगवती किसान सेवा केंद्र)
### Rural UP Agricultural Commerce & Agro-Services Platform

[![Next.js](https://img.shields.io/badge/Next.js-16%20Turbopack-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-blue?style=flat-square&logo=react)](https://react.dev/)
[![NestJS](https://img.shields.io/badge/NestJS-11-red?style=flat-square&logo=nestjs)](https://nestjs.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-pg%20driver-336791?style=flat-square&logo=postgresql)](https://www.postgresql.org/)
[![Playwright](https://img.shields.io/badge/Playwright-E2E%20100%25%20Passing-brightgreen?style=flat-square&logo=playwright)](https://playwright.dev/)

An agritech commerce platform designed specifically for rural farmers in Western Uttar Pradesh. Providing genuine, government-authorized agrochemicals, hybrid seeds, crop nutrition, and farm equipment with transparent pricing, tamper-proof seals, and rural delivery ergonomics.

---

## 🌾 Platform Highlights

- **Bilingual Hindi & English UX:** Clear rural ergonomics designed for seamless adoption across varying literacy levels.
- **Dynamic Catalog Filtering:** Desktop sticky sidebar and mobile filter drawer with real-time brand checkboxes, dynamic counts (`GET /api/v1/products/filters`), dual-range price slider, and crop shortcut chips (`धान`, `गेहूँ`, `गन्ना`, `सरसों`).
- **Dosage Calculator:** Prevents overuse and calculates exact chemical and fertilizer quantities per acre.
- **Atomic Concurrency-Safe Inventory:** Prevents overselling with parameterized SQL updates and row-level stock checks.
- **Finite State Machine Order Lifecycles:** Deterministic state progression for both Village Delivery and Dukaan Pickup flows.
- **Cash on Delivery (COD) Guarantee:** 100% zero-advance policy allowing farmers to inspect physical seal integrity before paying.
- **Operator Admin Portal:** High-density desktop portal for store operators and owners with order dispatch controls, stock adjustments, and staff RBAC.

---

## 🚀 Quick Start

### 1. Backend Service
```bash
cd backend
npm install
npm run build
npm run start
# API available at http://localhost:4000/api/v1
```

### 2. Frontend Storefront
```bash
cd frontend
npm install
npm run dev
# Web application available at http://localhost:3000
```

### 3. Automated End-to-End Tests
```bash
cd frontend
npx playwright test
# 9/9 critical customer and admin flows passing
```

---

## 📖 In-Depth Documentation

Complete technical guides, architectural decision records (ADRs), and schema definitions are maintained in [`docs/`](./docs):
- [Engineering Overview & Architecture](./docs/README.md)
- [Product Requirements Document (PRD)](./docs/PRD.md)
- [Database Schema (v1)](./docs/database-schema-v1.md)
- [Order Finite State Machine](./docs/order-state-machine.md)
- [Products Module & Dynamic Filters](./docs/context/products-module.md)
- [Frontend Integration & Ergonomics](./docs/context/frontend-integration.md)

---

## 📄 License
Private repository • All rights reserved • Maa Bhagwati Kisan Seva Kendra
