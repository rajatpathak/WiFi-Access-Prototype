# C-DAC Guest Authentication & Service Management System

## Overview

This is an enterprise IT management platform for C-DAC (Centre for Development of Advanced Computing) that provides guest WiFi authentication and network service management across multiple centers in India. The system features a dual-experience design: a simple guest portal for WiFi access requests and a comprehensive admin dashboard for managing users, devices, access codes, and system logs.

The application supports multiple authentication methods (OTP, sponsor approval, access codes) and provides hierarchical management capabilities across 12 C-DAC centers nationwide.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React 18 with TypeScript, using Vite as the build tool

**Routing**: Wouter for lightweight client-side routing with two main route groups:
- Guest portal at root (`/`)
- Admin dashboard under `/admin/*`

**State Management**: TanStack Query (React Query) for server state management with custom query client configuration. Local UI state managed with React hooks.

**UI Component Library**: shadcn/ui components built on Radix UI primitives, styled with Tailwind CSS. The design system follows Carbon Design System principles optimized for enterprise data-heavy applications.

**Styling Approach**: 
- Tailwind CSS with custom theme configuration
- CSS variables for theming (light/dark mode support)
- IBM Plex Sans as primary font family

### Backend Architecture

**Framework**: Express.js with TypeScript running on Node.js

**API Design**: RESTful API endpoints under `/api/*` prefix with JSON request/response format

**Key API Routes**:
- `/api/stats` - Dashboard statistics
- `/api/users` - Guest user management (CRUD operations)
- `/api/devices` - Network device monitoring
- `/api/codes` - Access code management
- `/api/logs` - System event logging
- `/api/sponsors` - Sponsor management
- OTP request/verification endpoints

**Build Process**: Custom build script using esbuild for server bundling and Vite for client bundling. Production output goes to `dist/` directory.

### Data Storage

**ORM**: Drizzle ORM with PostgreSQL dialect

**Schema Definition**: Shared schema in `shared/schema.ts` using Zod for validation. Key entities include:
- Guest Users (with status workflow: pending → approved/rejected → active/expired)
- Devices (access points, switches, gateways, controllers)
- Access Codes (with usage tracking and expiration)
- Sponsors (C-DAC employees who can approve guests)
- Log Entries (security, device, client, admin, radio events)

**Storage Interface**: Abstract `IStorage` interface in `server/storage.ts` allowing for different storage implementations. Currently uses in-memory storage for development.

### Multi-Center Architecture

The system supports 12 C-DAC centers with center-specific data filtering. The `centers` array in the schema defines all locations. API queries accept optional `centerId` parameter for filtering.

## External Dependencies

### Database
- PostgreSQL (configured via `DATABASE_URL` environment variable)
- Drizzle Kit for migrations (`drizzle-kit push` for schema sync)
- `connect-pg-simple` for session storage

### Frontend Libraries
- Radix UI primitives (dialog, dropdown, tabs, etc.)
- Embla Carousel for carousel components
- Recharts for data visualization
- `react-day-picker` for calendar/date selection
- `input-otp` for OTP input fields
- `vaul` for drawer components
- `cmdk` for command palette

### Backend Libraries
- Express session management with `express-session`
- `nanoid` for unique ID generation
- `zod` and `zod-validation-error` for request validation

### Development Tools
- TypeScript with strict mode
- Vite with React plugin
- Replit-specific plugins for development (cartographer, dev-banner, runtime-error-modal)

### Fonts
- IBM Plex Sans (primary)
- IBM Plex Mono (code/technical data)
- Loaded via Google Fonts