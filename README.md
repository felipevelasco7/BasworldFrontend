# BAS World PMS Frontend

A modern product management interface for the BAS World platform. The frontend provides tools for managing products, categories, depots, countries, depot availability, and eligibility rules.

Built with Next.js 16, React 19, TypeScript, Tailwind CSS, and pnpm.

## Features

### Dashboard

- Central entry point for the product management workflows.
- Quick actions for creating products, categories, depots, countries, and eligibility rules.
- Responsive application shell with sidebar navigation and user information.

### Products

- Browse, search, filter, inspect, edit, and delete products.
- Filter by product name, type, category, subcategory, and status.
- Create products through a guided multi-step form.
- Configure product information and cross-selling or availability-related data.

### Categories

- Manage root categories and nested subcategories.
- Organize categories by `PHYSICAL`, `SERVICE`, and `DOCUMENT` product types.
- Create, edit, activate, deactivate, and delete categories and subcategories.

### Availability

- Display product availability for each depot.
- Filter by product name, depot, availability state, and offering mode.
- Assign products to depots and update price, cost, stock quantity, status, and availability.

### Eligibility Rules

- Create and manage the conditions that determine whether products can be offered in a context.
- Filter rules by product, depot, and status.
- Configure conditions, selected options, logical operators, and offering modes.

### Depots and Countries

- Manage countries and depots.
- Organize depots under countries and filter the depot tree by search criteria and status.
- Create, edit, and delete depots and countries.

### Real-Time Updates

- Global STOMP/SockJS WebSocket context.
- Automatic reconnection and queued subscriptions.
- Entity subscriptions under `/topic/{entityType}` for create, update, delete, and refresh events.

## Technology

- Node.js 20
- Next.js 16 App Router
- React 19
- TypeScript
- Tailwind CSS 4
- pnpm
- STOMP/SockJS
- Sonner notifications
- Radix UI and Base UI components

## Project Structure

```text
src/
  app/
    page.tsx                 Dashboard
    products/                Product list and guided creation flow
    categories/              Category and subcategory management
    availability/            Depot availability management
    eligibility-rules/       Eligibility rule management
    depots/                  Country and depot management
  components/
    layout/                  Application shell, sidebar, and header
    shared/                  Tables, forms, filters, dialogs, cards, and steps
    ui/                      Reusable interface primitives
  context/
    websocket-context.tsx    Global STOMP/SockJS provider
  hooks/
    useWebSocket.ts          Standalone WebSocket hook
  lib/
    api/                     REST API clients
    mock/                    Mock data retained by some legacy features
    types/                   Shared domain and API types
```

## Backend Integration

The API base URL is configured with `NEXT_PUBLIC_API_URL`. The shared API utility appends resources to `/api` by default.

```text
NEXT_PUBLIC_API_URL=http://localhost:8080
```

The resulting endpoints use paths such as:

```text
/api/products
/api/categories
/api/countries
/api/depots
/api/product-depots
/api/eligibility-rules
/api/rule-conditions
```

The WebSocket endpoint is derived from the same backend URL:

```text
http://localhost:8080/ws
```

Some mock-backed areas may still remain, including the dashboard user/statistics data and selected legacy services. Core product, category, depot, availability, country, and eligibility-rule screens use the REST API.

## Run Locally

### Requirements

- Node.js 20.9 or later
- pnpm
- A running BAS World backend on port `8080`

### Quick start

```bash
cd BasworldFrontend
pnpm install
```

Create `.env.local` if you need to override the backend URL:

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:8080
```

Start the frontend:

```bash
pnpm dev
```

Open `http://localhost:3000`.

Start the backend separately:

```bash
cd ../BasworldBackend
./gradlew bootRun
```

### Available commands

```bash
pnpm dev           # Start the development server
pnpm build         # Create a production build
pnpm start         # Serve the standalone production build
pnpm lint          # Run ESLint
pnpm format        # Format files with Prettier
pnpm format:check  # Check formatting
```

## Docker

The frontend Docker build uses a three-stage Alpine Node 20 image:

1. Installs pnpm and frozen lockfile dependencies.
2. Builds Next.js with the public API URL argument.
3. Copies the standalone output into a small production runtime and runs as a non-root user.

Build locally:

```bash
docker build \
  --build-arg NEXT_PUBLIC_API_URL=http://localhost:8080 \
  -t basworld-frontend:local \
  .

docker run --rm -p 3000:3000 basworld-frontend:local
```

Because `NEXT_PUBLIC_API_URL` is used by browser code, pass it as a build argument to `docker build`; changing it at runtime does not rebuild Next.js public variables.

## CI/CD with GitLab

The `.gitlab-ci.yml` pipeline has three stages:

1. **test** — installs dependencies with `pnpm install --frozen-lockfile --ignore-scripts`, checks formatting, and runs ESLint.
2. **build-and-push** — builds the production Docker image and pushes it to `145.220.72.102:5000/basworld-frontend:latest`.
3. **deploy** — connects to the deployment VM over SSH and refreshes the Docker Compose services.

The pipeline runs test jobs on normal branches and merge request changes. The build-and-push and deploy jobs run only for the `main` branch.

Before deployment, GitLab requires these CI/CD variables:

- `SSH_PRIVATE_KEY_B64`: Base64-encoded private SSH key for the deployment user.
- Docker daemon access on the GitLab runner for building and pushing images.
- Network access from the runner to the private registry and deployment host.

The deployment host is configured as `ubuntu@145.220.72.102`. The pipeline decodes the SSH key, accepts the host key, then executes:

```bash
docker compose -f /home/ubuntu/docker-compose.local.yml pull
docker compose -f /home/ubuntu/docker-compose.local.yml down
docker compose -f /home/ubuntu/docker-compose.local.yml up -d --remove-orphans
docker image prune -f
```

The Docker build receives:

```text
NEXT_PUBLIC_API_URL=http://145.220.72.102:8080/api
```

A CI/CD change should update the deployment host, registry, SSH variables, or Compose path in `.gitlab-ci.yml` and keep them consistent with the backend deployment pipeline.

## Deployment Architecture

```text
GitLab Runner
  -> format and lint checks
  -> docker build
  -> private Docker registry
  -> SSH deployment
  -> Docker Compose on 145.220.72.102
       -> Next.js frontend on port 3000
       -> Spring Boot backend on port 8080
       -> MySQL database
```

The frontend container is served through port `3000`. The application must have network access to the backend and SockJS endpoint at port `8080`.

## UI Preview

### Dashboard

![Dashboard](public/BasWorld-Frontend7.png)

### Products

![Products](public/BasWorld-Frontend6.png)

### Categories

![Categories](public/BasWorld-Frontend4.png)

### Availability

![Availability](public/BasWorld-Frontend3.png)

### Eligibility Rules

![Eligibility Rules](public/BasWorld-Frontend2.png)

### Depots

![Depots](public/BasWorld-Frontend1.png)

