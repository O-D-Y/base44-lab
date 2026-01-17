# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a React playground for prototyping components and modules locally before importing them into Base44 (JS/JSX) or packaging for the Base44 marketplace. It uses Vite + React + Tailwind CSS + shadcn/ui.

## Commands

### Development
```bash
npm run dev        # Start development server
npm run build      # Build for production
npm run preview    # Preview production build
npm run lint       # Run ESLint
```

## Architecture

### Directory Structure

The project follows Base44's modular architecture pattern with strict separation of concerns:

```
src/
  components/        # Reusable modules + shadcn/ui primitives
    ui/              # shadcn/ui components (Button, Card, Input, etc.)
    <module-name>/   # Feature modules (e.g., stretch-goals, subscription-plans)
      components/    # Internal module components
      hooks/         # Module-specific hooks
      api/           # Storage/actions/services layer
      data/          # Core constants and defaults (NOT demo data)
      types/         # JSDoc typedefs and runtime schemas (NO TypeScript)
      index.ts       # Public API exports (core only)
  pages/             # Route-level screens and demos
    <module-name>/   # Module demo pages (e.g., App.jsx, Editor.js, Pricing.js)
  lib/               # Shared utilities (utils.js, etc.)
  App.jsx            # Root app component
  main.jsx           # Entry point
```

### Module System

Modules follow a 3-layer architecture (see README for full details):

1. **Core Module** (`components/<name>/`): Shippable UI components, hooks, types, and core functionality. Exported via `index.ts`.

2. **Tooling Layer** (optional, `components/<name>/tooling/`): Admin/editor components for CRUD operations. Must NOT be imported by core.

3. **Demo Layer** (`pages/<name>/`): Demo pages for previewing and generating screenshots. Can import from core or tooling.

**Critical dependency rules:**
- Core exports via `components/<name>/index.ts` (public API only)
- Nothing in `components/` may import from `pages/`
- Tooling may import core — core must NEVER import tooling
- Demo pages may import both core and tooling

### Import Aliases

Configured in `vite.config.js`:
- `@/` → `src/`
- Use `@/components`, `@/lib`, etc. for imports

Example:
```js
import { Button } from "@/components/ui/button"
import { useStretchGoals } from "@/components/stretch-goals"
```

### Styling

- **Tailwind CSS 4** with CSS variables for theming
- **shadcn/ui** components in `src/components/ui/`
- shadcn config in `components.json` (New York style, no TypeScript, Lucide icons)
- `cn()` utility in `src/lib/utils.js` for className merging

### Module Export Pattern

Each module exports a clean public API from `index.ts`:

```js
// Types
export * from "./types/types"

// API / Services
export { loadGoals, saveGoals } from "./api/store"

// Hooks
export { useStretchGoals } from "./hooks/useStretchGoals"

// Components
export { ActiveGoalHero } from "./components/ActiveGoalHero"
export { GoalCard } from "./components/GoalCard"
```

**Always import from the module root**, not internal paths:
- ✅ `import { GoalCard } from "@/components/stretch-goals"`
- ❌ `import { GoalCard } from "@/components/stretch-goals/components/GoalCard"`

### Placement-Ready Contract

Components must be embeddable anywhere (Card/Sidebar/Dialog/etc.). Key requirements:

1. **Container-driven sizing**: No `100vh/100vw` unless via prop
2. **No layout assumptions**: Works anywhere in the tree
3. **Responsive**: ResizeObserver for canvas/visual modules, DPR handling
4. **Scroll-safe**: Works inside scroll containers
5. **Dialog-compatible**: Handles mount/unmount, cleans up listeners/RAF/observers/AudioContext
6. **Accessibility**: Keyboard reachable, honors `prefers-reduced-motion`
7. **State control**: Uncontrolled by default + optional controlled mode
8. **Prop passthrough**: Supports `className`, `style`, `...props`

### Data Storage

Modules use localStorage-based storage adapters:
- `components/<name>/api/store.js` handles CRUD operations
- `components/<name>/data/` contains defaults and sample data
- Storage is namespaced per module (avoid collisions)

## Code Style

- **JS/JSX only** (no TypeScript, but `.ts` extensions exist for legacy reasons)
- Use JSDoc for type documentation where helpful
- ESLint configured with React hooks plugin
- Variables starting with uppercase or `_` ignore unused-vars rule

## Current Modules

Active modules in development:
- `stretch-goals`: Goal tracking with hero cards, rails, and editor
- `subscription-plans`: Pricing cards, account management, admin panel, analytics
- `particle-canvas`: Canvas-based particle effects (WIP)
- `eyes`: Eye-follow cursor effect (WIP)
- `scratch-off`: Scratch card interaction (WIP)
- `coin-flip`: Coin flip animation (WIP)

See README.md for detailed module TODOs and ship checklist.

## Development Workflow

1. Create or modify components in `src/components/<module>/`
2. Export public API from `src/components/<module>/index.ts`
3. Create demo pages in `src/pages/<module>/` for testing
4. Use shadcn/ui primitives from `@/components/ui` for consistent UI
5. Ensure Placement-ready compliance before shipping
6. Test in multiple containers (Card, Sidebar, Dialog)

## Important Notes

- **No TypeScript**: Despite `.ts` extensions, this is a JavaScript project. Use JSDoc for types.
- **No Entities folder yet**: Unlike Base44 apps, this playground doesn't have `Entities/` yet. Add when needed for data models.
- **No Layout.js/routing yet**: This is a component playground, not a full app. Pages are accessed directly during development.
- **Decoupling is critical**: Future modules will be extracted for marketplace. Keep dependencies clean.
