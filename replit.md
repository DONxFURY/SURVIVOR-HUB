# Survivor Hub

## Overview

Survivor Hub is a DayZ server listing platform for console players (PlayStation and Xbox). Users can browse, search, and filter community servers by platform and category (PVE, PVP, Roleplay), view server details with connection information, and submit new servers to the directory. The application features a dark, survival-themed UI inspired by the DayZ game aesthetic.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight alternative to React Router)
- **State Management**: TanStack React Query for server state and data fetching
- **Styling**: Tailwind CSS with custom DayZ-inspired dark theme using CSS variables
- **UI Components**: Shadcn/ui component library (New York style variant) with Radix UI primitives
- **Animations**: Framer Motion for smooth list and interaction animations
- **Build Tool**: Vite with custom plugins for Replit integration

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript with ESM modules
- **API Design**: RESTful endpoints defined in shared routes file with Zod validation
- **Development**: tsx for TypeScript execution, Vite middleware for HMR

### Data Storage
- **Database**: PostgreSQL via node-postgres (pg)
- **ORM**: Drizzle ORM with drizzle-zod for schema-to-validation integration
- **Schema Location**: `shared/schema.ts` contains table definitions
- **Migrations**: Drizzle Kit with `db:push` command for schema synchronization

### Code Organization
- **Monorepo Structure**: Client (`client/`), server (`server/`), and shared code (`shared/`)
- **Shared Code**: Database schema and API route definitions shared between frontend and backend
- **Path Aliases**: `@/` for client source, `@shared/` for shared modules

### API Structure
- `GET /api/servers` - List servers with optional platform, category, and search filters
- `GET /api/servers/:id` - Get single server details
- `POST /api/servers` - Create new server listing

### Key Design Patterns
- **Type-Safe API Contracts**: Zod schemas defined in `shared/routes.ts` used for both request validation and response typing
- **Storage Abstraction**: `IStorage` interface in server allows swapping database implementations
- **Component Composition**: Shadcn/ui components built on Radix primitives for accessibility

## External Dependencies

### Database
- **PostgreSQL**: Primary database, connection via `DATABASE_URL` environment variable
- **connect-pg-simple**: Session storage (available but sessions not currently implemented)

### UI/UX Libraries
- **Radix UI**: Accessible component primitives (dialogs, dropdowns, forms, etc.)
- **Lucide React**: Icon library
- **Embla Carousel**: Carousel functionality
- **React Hook Form**: Form state management with Zod resolver
- **date-fns**: Date formatting utilities

### Fonts (Google Fonts)
- Oxanium: Display/heading font (sci-fi/military aesthetic)
- Rajdhani: Body text font
- JetBrains Mono: Monospace font

### Build & Development
- **Vite**: Frontend build tool with React plugin
- **esbuild**: Server bundling for production
- **Drizzle Kit**: Database migration tooling