# Bazarica

Bazarica is an e-commerce platform split into two applications:

- `bazarica-frontend`: a Next.js storefront and dashboard application.
- `bazarica-backend`: an Express and TypeScript API serving the platform data and business logic.

## Repository Layout

```text
bazarica/
|- bazarica-frontend/  Next.js frontend
|- bazarica-backend/   Express TypeScript backend
```

## Tech Stack

### Frontend

- Next.js 15
- React 19
- Redux Toolkit
- Tailwind CSS
- Radix UI

### Backend

- Node.js
- Express 5
- TypeScript
- MongoDB
- Zod
- Cloudinary

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/HosnainRafi/bazarica.git
cd bazarica
```

### 2. Install dependencies

Install packages separately for each app.

```bash
cd bazarica-backend
npm install
cd ..\bazarica-frontend
npm install
```

### 3. Configure environment variables

Create the required environment files for both applications before starting local development.

Typical backend values include:

- database connection string
- JWT secret
- Cloudinary credentials
- client origin / CORS settings

Typical frontend values include:

- API base URL
- NextAuth configuration
- MongoDB connection details where applicable
- mailer and third-party service settings

## Running Locally

Open two terminals from the repository root.

### Start the backend

```bash
cd bazarica-backend
npm run dev
```

### Start the frontend

```bash
cd bazarica-frontend
npm run dev
```

## Build Commands

### Backend

```bash
cd bazarica-backend
npm run build
npm run start
```

### Frontend

```bash
cd bazarica-frontend
npm run build
npm run start
```

## Key Application Areas

The backend is organised into feature modules such as:

- admin
- address
- cart
- contact
- order
- product
- review
- seller
- transaction
- user

The frontend includes:

- App Router pages under `src/app`
- reusable UI and feature components under `src/Components`
- Redux store, APIs, and slices under `redux`

## Deployment Notes

- The backend contains a `vercel.json` configuration.
- The frontend includes deployment scripts under `deploy/`.
- Review environment variables carefully before deploying either application.

## Development Notes

- Backend entry points: `src/app.ts` and `src/server.ts`
- Frontend global layout: `src/app/layout.js`
- Frontend styling: `src/app/globals.css`

## Status

This repository contains the full-stack Bazarica application source code. Update this README with environment variable names, architecture notes, and deployment steps as the project evolves.
