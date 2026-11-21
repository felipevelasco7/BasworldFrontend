# BAS World Product Management Frontend

The BAS World frontend is a web interface for managing product listings and their category hierarchy. It is built with the Next.js App Router and TypeScript.

## Features

- Browse, search, filter, inspect, edit, and delete products.
- Create products through a guided form.
- Organize categories by product type and manage their subcategories.
- Use shared tables, filters, dialogs, notifications, and reusable UI primitives across screens.

## Technology

- Node.js 20.9 or later
- Next.js 16 and React 19
- TypeScript
- Tailwind CSS 4
- pnpm

## Project Structure

```text
src/
  app/                 App Router pages and global application styles
    categories/        Category management page
    products/          Product listing and product creation flow
  components/
    categories/        Category and subcategory forms and tree views
    layout/            Application shell, header, and sidebar
    products/          Product details and editing components
    shared/            Data table, filters, and shared product actions
    ui/                Reusable interface primitives
  hooks/               Category and subcategory data workflows
  lib/
    api/               API client functions
    mock/              Mock data used by selected screens
    types/             Shared TypeScript domain and API types
```

The main screens are `/products` and `/categories`. The product area uses shared table and filter components and includes a guided creation flow under `/products/create`. The category area presents categories and subcategories grouped by product type.

## Run Locally

### Requirements

- Node.js 20.9 or later
- pnpm

### Quick start

From the frontend repository root:

```bash
pnpm install
pnpm dev
```

Open `http://localhost:3000` in a browser.

The API client defaults to `http://localhost:8080`. To override it, create a `.env.local` file in the repository root:

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:8080
```

Restart the development server after changing environment variables. `NEXT_PUBLIC_` values are exposed to browser code and should not contain secrets.

### Useful commands

```bash
pnpm lint          # Run ESLint
pnpm build         # Create a production build
pnpm start         # Serve the production build
pnpm format:check  # Check formatting with Prettier
```

## Backend Integration

The backend exposes REST resources under `/api`, while some frontend API calls currently use root-level resource paths or mock data. The sidebar user and statistics are mock-backed, and API route alignment is still needed for a fully integrated workflow. For backend setup and API documentation, see the README in the BAS World backend repository.


---
# Images:
![Dashboard](public/BasWorld-Frontend7.png)
![Products](public/BasWorld-Frontend6.png)
![Categories](public/BasWorld-Frontend4.png)
![Availability](public/BasWorld-Frontend3.png)
![Eligibility Rules](public/BasWorld-Frontend2.png)
![Depots](public/BasWorld-Frontend1.png)

