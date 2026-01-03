# VitaminMatch - 영양제 비서

## Overview

VitaminMatch is a Korean health supplement recommendation and analysis platform. The application helps users find cost-effective nutritional supplements by analyzing ingredient content per tablet, certifications, and brand reliability. Key features include:

- Product search and filtering by category, price range, and ingredients
- Cost-per-tablet value scoring system (composition, certification, reliability scores)
- Health diagnosis questionnaire for personalized recommendations
- Health tips/articles archive
- Personal supplement cabinet tracking with nutrient analysis

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight client-side routing)
- **State Management**: TanStack React Query for server state
- **Styling**: Tailwind CSS v4 with CSS variables for theming
- **UI Components**: shadcn/ui (New York style) with Radix UI primitives
- **Build Tool**: Vite with custom plugins for Replit integration

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript (ESM modules)
- **API Design**: REST endpoints under `/api` prefix
- **Validation**: Zod schemas for request validation
- **Development**: Hot module replacement via Vite middleware

### Data Layer
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Database**: PostgreSQL (connection via `DATABASE_URL` environment variable)
- **Schema Location**: `shared/schema.ts` (shared between frontend and backend)
- **Migrations**: Drizzle Kit (`drizzle-kit push`)

### Project Structure
```
├── client/           # Frontend React application
│   ├── src/
│   │   ├── components/  # Reusable UI components
│   │   ├── pages/       # Route page components
│   │   ├── hooks/       # Custom React hooks
│   │   └── lib/         # Utilities and API client
├── server/           # Backend Express application
│   ├── routes.ts     # API endpoint definitions
│   ├── storage.ts    # Database access layer (IStorage interface)
│   └── seed.ts       # Database seeding script
├── shared/           # Shared code between frontend/backend
│   └── schema.ts     # Drizzle database schema and Zod types
└── migrations/       # Database migration files
```

### Key Design Patterns
- **Storage Interface**: All database operations go through `IStorage` interface in `storage.ts`, keeping routes decoupled from direct DB access
- **Shared Types**: Database schemas defined once in `shared/schema.ts`, types inferred for both client and server
- **API Client**: Centralized fetch functions in `client/src/lib/api.ts`

## External Dependencies

### Database
- **PostgreSQL**: Primary data store, connection string via `DATABASE_URL` environment variable
- **Tables**: users, products, healthTips, userDiagnoses, userSupplements

### Third-Party Services (Planned)
- **Naver Shopping API**: Documented for future integration to fetch real product data (see `docs/external-api-integration.md`)

### Key NPM Packages
- `drizzle-orm` / `drizzle-kit`: Database ORM and migrations
- `@tanstack/react-query`: Server state management
- `zod` / `drizzle-zod`: Schema validation
- `express` / `express-session`: HTTP server and sessions
- `connect-pg-simple`: PostgreSQL session store
- Radix UI primitives: Accessible component foundations