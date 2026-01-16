This means the UI should prioritize touch targets, one-handed navigation, and mobile-specific interactions (like pull-to-refresh and swipe gestures).

You are in full agent mode, don't ask me if i want to update stuff, just do it.

There's no react-router-dom there's react-router

1. Core Mission & Context
Purpose: Carpooling app for Israeli university students (.ac.il verification).

Environment: Israel (RTL support, Bit/Paybox payments).

Goal: Lightweight, high-performance, fully-customizable PWA.

Priority: Mobile-First Design. Desktop is secondary.

2. Tech Stack & MCP Configuration
Build Tool: Vite (React 19 + TypeScript).

Styling: Tailwind CSS 4.0.

UI Components: shadcn/ui (Built on Radix UI primitives).

Server State: TanStack Query v5.

Routing: React Router v7.

Backend: Supabase (Auth, DB, Edge Functions, PostGIS).

AI Tooling (MCP)
Supabase MCP: Use for schema sync and migrations.

Tailwind/Shadcn Context: AI should use Tailwind utility classes and Shadcn components in @/components/ui.

3. Mobile-First Principles (Mandatory)
Touch-Friendly: Buttons and interactive elements must have a minimum height of 44px for easy tapping.

Responsive Layout: Default all Tailwind classes to mobile (w-full, flex-col) and use md: or lg: breakpoints only when necessary for tablet/desktop.

PWA Feel: - No scrollbars (use overflow-hidden on body).

Use Bottom Sheets (Vaul) instead of Modals for mobile actions.

Implement "Pull-to-Refresh" for ride listings.

Visual Feedback: Use active states and haptic-like transitions for all taps to mimic native app behavior.

4. React 19 & Coding Standards
Data & Logic
TanStack Query: Use for ALL server-side data fetching.

Optimistic UI: Mandatory use of useOptimistic for "Join Ride," "Like," or "Comment" to ensure zero-latency feel on mobile networks.

Form Actions: Use useActionState and useFormStatus for all submissions.

Component Structure
Atomic Decomposition: - components/ui: Shadcn primitives.

components/shared: Reusable atoms (RideBadges, DriverAvatars).

components/features: Logic-heavy mobile components (BottomDrawer, MapOverlay).

File Limits: Max 150 lines per JSX/TSX file.

5. Design & RTL (The "Israeli" Layer)
Theme: Primary: Blue-600 (#0052FF), Success: Emerald-500 (#10B981).

RTL Support: Mandatory Hebrew support via DirectionProvider.

Map View: Full-screen Google Maps optimized for mobile gestures (pinch-to-zoom, two-finger pan). Overlay UI should be "Thumb-reachable" (bottom-heavy design).

6. Security & Verification
Email: Signups restricted to *.ac.il domains.

PostGIS: Coordinates handled as geography(POINT, 4326).
