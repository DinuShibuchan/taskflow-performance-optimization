# TaskFlow · Micro Frontend (MFE) Architecture & Performance

A production-ready Angular Micro Frontend (MFE) application built with **Angular 22**, modern **Standalone Components**, and **Native Federation** (`@angular-architects/native-federation`) powered by **esbuild** and **Vite**.

---

## 1. Overview of the MFE Architecture

The TaskFlow application is designed as an enterprise-grade **Monorepo-based Micro Frontend architecture**. Instead of a monolithic single-page application, the system decomposes distinct business domains into independently maintainable, buildable, and deployable applications that integrate at runtime:

* **Shell / Host Application (Port 4200):** Serves as the central orchestrator and shell layout. It provides global navigation, global header with reactive task metrics, fallback routing, and dynamically loads remotes on demand.
* **Tasks Remote Application (Port 4201):** Feature remote encapsulating all task management capabilities (task list, debounced search, filtering, pagination, task detail, live comments polling, and create/edit forms).
* **Stats Remote Application (Port 4202):** Feature remote / dashboard encapsulating analytics, completion rates, overdue metrics, and the Chart.js visual breakdown.
* **Shared Library (`shared`):** Internal monorepo library containing shared domain models, singleton services (`TaskStore`, `TaskApi`), and pure business utilities.

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                               SHELL / HOST (Port 4200)                                 │
│  - App Shell Container (app.ts)                                                        │
│  - Navigation Header with Reactive Badge (layout/header.ts)                            │
│  - 404 Fallback (not-found/not-found-page.ts)                                          │
│  - Dynamic Remote Module Loader (loadRemoteModule)                                     │
└───────────────────────────┬────────────────────────────────┬───────────────────────────┘
                            │                                │
               Dynamic Remote Loading           Dynamic Remote Loading
               (http://localhost:4201)          (http://localhost:4202)
                            │                                │
                            ▼                                ▼
┌──────────────────────────────────────────────┐  ┌──────────────────────────────────────┐
│           TASKS REMOTE (Port 4201)           │  │           STATS REMOTE (Port 4202)   │
│  - Tasks Dashboard & List (/tasks)           │  │  - Analytics Dashboard (/stats)      │
│  - Search Bar (Debounced & Distinct)         │  │  - Metrics & Breakdown               │
│  - Task Details & Live Polling (/tasks/:id)  │  │  - Deferred Chart.js (@defer)        │
│  - Task Form (New / Edit)                    │  └──────────────────┬───────────────────┘
└──────────────────────┬───────────────────────┘                     │
                       │                                             │
                       ▼                                             ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                             SHARED LIBRARY (@shared / shared)                          │
│  - Domain Models (Task, User, Comment, TaskFilter, TaskStats)                          │
│  - Singleton State Store (TaskStore with Signal-based reactivity)                      │
│  - API Client (TaskApi)                                                                │
│  - Domain Utilities (task-sort, task-filter, task-stats, paginate, today)              │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Technology Selected and Why

### Evaluated Alternatives
1. **Angular Module Federation (Webpack 5):**
   - *Limitations:* Requires falling back to the legacy `@angular-devkit/build-angular:browser` Webpack builder, forfeiting modern build performance. It relies on Webpack-proprietary container runtimes and is not natively aligned with modern Angular CLI esbuild directions.
2. **Native Federation (`@angular-architects/native-federation`):**
   - *Selected Solution:* Built natively by Manfred Steyer and the Angular community to support modern Angular's `@angular/build:application` (**esbuild**) bundler and **Vite** dev server.

### Why Native Federation Was Chosen
* **esbuild & Vite Native:** Works out of the box with Angular 22's official application builder, delivering sub-second rebuilds and ultra-fast cold starts.
* **Browser-Native Standards:** Leverages standard ECMAScript Modules (ESM) and W3C Import Maps rather than proprietary bundler runtimes.
* **Zero Rewrite for Standalone Components:** Directly exposes and consumes standalone routes (`loadChildren`) and standalone components.
* **Shared Singleton Management:** Ensures dependencies (`@angular/core`, `@angular/common`, `@angular/router`, `rxjs`, and `TaskStore`) share identical runtime instances across host and remotes, eliminating duplicate scripts and state fragmentation.

---

## 3. Project Structure

```
TASK-17/
├── projects/
│   ├── shell/                       # Host Application (Port 4200)
│   │   ├── public/
│   │   │   └── federation.manifest.json  # Remote manifest endpoints
│   │   ├── src/
│   │   │   ├── app/
│   │   │   │   ├── layout/header.ts      # Global header with reactive openCount
│   │   │   │   ├── not-found/            # 404 page
│   │   │   │   ├── app.routes.ts         # Routes using loadRemoteModule
│   │   │   │   ├── app.config.ts         # App configuration & HttpClient
│   │   │   │   └── app.ts                # Host shell layout
│   │   │   ├── bootstrap.ts              # Async bootstrap entry point
│   │   │   ├── main.ts                   # Native Federation initializer
│   │   │   └── styles.scss               # Global styles & theme
│   │   ├── federation.config.mjs         # Host federation config
│   │   └── tsconfig.app.json
│   │
│   ├── tasks-remote/                # Tasks Feature Remote (Port 4201)
│   │   ├── src/
│   │   │   ├── app/
│   │   │   │   ├── tasks/                # Tasks list, filter bar, row, pagination
│   │   │   │   ├── task-details/         # Task detail & comment polling
│   │   │   │   ├── task-form/            # Create & edit forms + validators
│   │   │   │   ├── tasks.routes.ts       # Exposed feature routes
│   │   │   │   ├── app.routes.ts         # Standalone dev routes
│   │   │   │   └── app.ts                # Standalone container
│   │   │   ├── bootstrap.ts
│   │   │   ├── main.ts
│   │   │   └── styles.scss
│   │   ├── federation.config.mjs         # Exposes './routes'
│   │   └── tsconfig.app.json
│   │
│   ├── stats-remote/                # Stats Feature Remote (Port 4202)
│   │   ├── src/
│   │   │   ├── app/
│   │   │   │   ├── stats/                # Stats page & TaskChart (@defer block)
│   │   │   │   ├── stats.routes.ts       # Exposed feature routes
│   │   │   │   ├── app.routes.ts         # Standalone dev routes
│   │   │   │   └── app.ts                # Standalone container
│   │   │   ├── bootstrap.ts
│   │   │   ├── main.ts
│   │   │   └── styles.scss
│   │   ├── federation.config.mjs         # Exposes './routes'
│   │   └── tsconfig.app.json
│   │
│   └── shared/                      # Shared Library
│       ├── src/
│       │   ├── lib/
│       │   │   ├── models.ts             # Domain interfaces
│       │   │   ├── task-api.ts           # REST API client
│       │   │   ├── task-store.ts         # Signal-based singleton state
│       │   │   ├── task-sort.ts          # Native ES6+ sorting
│       │   │   ├── task-filter.ts        # Search & status filtering
│       │   │   ├── task-stats.ts         # Analytics calculators
│       │   │   ├── paginate.ts           # Pagination math
│       │   │   └── today.ts              # Injection token for testable dates
│       │   └── public-api.ts             # Public API export barrel
│       └── tsconfig.lib.json
│
├── mock-api/                        # Local Mock REST API (Port 3001)
│   ├── db.json                      # Seed database (users, tasks, comments)
│   └── server.mjs                   # Node REST server
│
├── scripts/
│   └── start.mjs                    # Concurrent MFE launcher
├── angular.json                     # Monorepo multi-project configuration
├── package.json                     # Root scripts & shared dependencies
└── tsconfig.json                    # Workspace path mappings
```

---

## 4. How Remotes Communicate with the Host

1. **Dynamic Manifest Loading:**
   The Shell loads remotes dynamically using `federation.manifest.json`:
   ```json
   {
     "tasks-remote": "http://localhost:4201/remoteEntry.json",
     "stats-remote": "http://localhost:4202/remoteEntry.json"
   }
   ```
2. **Router Integration via `loadRemoteModule`:**
   In [projects/shell/src/app/app.routes.ts](file:///c:/BENIEX/TASK-17/projects/shell/src/app/app.routes.ts):
   ```typescript
   {
     path: 'tasks',
     loadChildren: () =>
       loadRemoteModule('tasks-remote', './routes')
         .then((m) => m.TASKS_ROUTES),
   },
   {
     path: 'stats',
     loadChildren: () =>
       loadRemoteModule('stats-remote', './routes')
         .then((m) => m.STATS_ROUTES),
   }
   ```
3. **Shared Singleton State (`TaskStore`):**
   `TaskStore` is declared in `shared` and shared as a singleton mapping bundle across the host and all remotes. When a user creates, edits, or toggles a task in `tasks-remote`, the reactive `store.openCount()` signal updates automatically in the Shell's `Header` component without prop-drilling or custom window events.
4. **Shared Dependency Optimization:**
   All `@angular/*` packages, `rxjs`, and `tslib` are shared singletons. Remotes do not re-download Angular runtime libraries when loaded.

---

## 5. Performance Optimizations Preserved

* **Initial Bundle Reduction:** Initial transfer size reduced by over **52%** (down to 150 kB for the Shell host).
* **`ChangeDetectionStrategy.OnPush` Everywhere:** Applied on every component across all applications.
* **Debounced & Cancellable Search:** Uses `debounceTime(300)` and `switchMap()` to prevent request storms and race conditions.
* **Zero Timer / Stream Leaks:** All intervals and route subscriptions are managed with `takeUntilDestroyed()`.
* **Heavy Widget Deferral:** `Chart.js` in `stats-remote` is deferred via `@defer (on viewport; prefetch on idle)`.
* **Zero CommonJS Bailouts:** `lodash` was eliminated in favor of native ES6+ sorting.

---

## 6. Installation & Quick Start

### Prerequisites
* Node.js: `v22.x` or higher
* npm: `v10.x` or higher

### Installation
```bash
npm install
```

---

## 7. Running the Applications

### Start the Complete MFE System (One Command)
```bash
npm start
```
This runs [scripts/start.mjs](file:///c:/BENIEX/TASK-17/scripts/start.mjs), which builds the shared library if needed and launches all services concurrently:
* 🌐 **Shell Host:** [http://localhost:4200/](http://localhost:4200/)
* 📋 **Tasks Remote:** [http://localhost:4201/](http://localhost:4201/)
* 📊 **Stats Remote:** [http://localhost:4202/](http://localhost:4202/)
* 🗄️ **Mock REST API:** [http://localhost:3001/mock-api](http://localhost:3001/mock-api)

### Running Applications Individually (Standalone Mode)
Each micro frontend is an independent Angular application that can be run on its own:
```bash
npm run serve:shell   # Shell host on http://localhost:4200
npm run serve:tasks   # Tasks remote on http://localhost:4201
npm run serve:stats   # Stats remote on http://localhost:4202
npm run api           # Mock API on http://localhost:3001
```

---

## 8. Building the Applications

### Monorepo Full Build
```bash
npm run build
```
Builds the shared library and all three micro frontend applications in topological order:
1. `ng build shared`
2. `ng build tasks-remote`
3. `ng build stats-remote`
4. `ng build shell`

### Individual Project Builds
```bash
npm run build:shared
npm run build:shell
npm run build:tasks
npm run build:stats
```

---

## 9. Testing & Validation

```bash
npm test
```
Executes all unit and smoke tests across all projects (`shared`, `shell`, `tasks-remote`, `stats-remote`) with Vitest.

---

## 10. Known Limitations & Future Improvements

1. **Server-Side Rendering (SSR):**
   Per architectural requirements, SSR has been deliberately omitted in this phase. It will be added in a subsequent phase after MFE stabilization.
2. **Dynamic Manifest Configuration for Production:**
   Currently, `federation.manifest.json` points to `localhost` ports. For production deployment, manifest URLs can be injected dynamically via environment variables or loaded from a centralized configuration service / edge CDN.
3. **Cross-Micro-Frontend Telemetry:**
   Future enhancements could include an observability / analytics interceptor in `shared` to trace user interactions across remotes.
