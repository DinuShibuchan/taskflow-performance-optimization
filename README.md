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

## 5. Performance Optimization & Diagnostics (Phase 1 Baseline)

Prior to the Micro Frontend conversion, the application underwent a thorough performance overhaul adhering to the **Angular Advanced Concepts (Performance, SSR & Hybrid Rendering, Architecture and Code Quality)** guidelines.

### Performance Results & Metrics

| Metric | Before Optimization | After Optimization | Impact |
| :--- | :--- | :--- | :--- |
| **Initial Raw Bundle** | `639.11 kB` | `306.14 kB` (monolith) / `150.52 kB` (MFE shell) | **-52.1% to -76.4%** reduction |
| **Estimated Initial Transfer** | `178.31 kB` | `83.18 kB` (monolith) / `45.09 kB` (MFE shell) | **-53.4% to -74.7%** reduction |
| **Initial Bundle Budget** | ⚠️ Exceeded (Budget: 500 kB) | ✅ Well within budget | Zero build warnings |
| **CommonJS Bailouts** | ⚠️ CommonJS warning (`lodash`) | ✅ 100% ESM native code | Tree-shakable & optimized |
| **Chart.js Footprint** | Bundled into initial load | Lazy chunk (`210.16 kB`) via `@defer` | Loaded only on demand |
| **Polling / Stream Leaks** | ⚠️ Unbounded `interval(5000)` & `paramMap` | ✅ Automatically cleaned via `takeUntilDestroyed` | Zero memory leaks |
| **Unit / Smoke Tests** | 6 tests passed | 11 tests passed across workspace | 100% passing |

### Detailed Optimizations Applied

#### A. Ship Less (Bundle Size & Route Splitting)
1. **Route-Level Lazy Loading (`app.routes.ts`)**
   - **Issue:** All route components (`TasksPage`, `TaskFormPage`, `TaskDetailsPage`, `StatsPage`, `NotFoundPage`) were eagerly imported and bundled into `main.js`.
   - **Fix:** Switched each route to lazy loading using `loadComponent: () => import(...)` (and subsequently into federated `loadRemoteModule` routes).
2. **Pruned Heavy CommonJS `lodash` (`core/task-sort.ts` / `shared/task-sort.ts`)**
   - **Issue:** `import _ from 'lodash'` was imported solely for `_.orderBy()`, pulling the entire CommonJS `lodash` library into the main bundle and triggering Angular CLI optimization bailout warnings.
   - **Fix:** Replaced with native JavaScript `sort()` and `localeCompare()`, eliminating `lodash` from the client bundle entirely.
3. **Heavy Widget Deferral with `@defer` (`stats/stats-page.ts`)**
   - **Issue:** The `Chart.js` canvas component was rendered eagerly in the stats view, forcing `chart.js` to be loaded synchronously.
   - **Fix:** Wrapped `<app-task-chart>` in `@defer (on viewport; prefetch on idle)` with a custom `@placeholder` skeleton, keeping the stats page lightweight and deferring Chart.js execution.

#### B. Render Less (Change Detection & Reactivity)
1. **Applied `ChangeDetectionStrategy.OnPush` Across All Components**
   - Configured `changeDetection: ChangeDetectionStrategy.OnPush` on all components (`TasksPage`, `TaskList`, `TaskRow`, `TaskFilterBar`, `Pagination`, `TaskDetailsPage`, `TaskComments`, `StatsPage`, `TaskChart`, `TaskFormPage`, `Header`, `NotFoundPage`, and `App`).
   - Ensures Angular only runs change detection when inputs receive new references, signals change, or events trigger.
2. **Fine-Grained Reactivity with Signals & `computed()`**
   - Derived values (e.g., filtered lists, pagination totals, completion stats, and open counts) use `computed()`, ensuring memoized computations that only recalculate when their dependencies change.
3. **Stable Identity Tracking in `@for` Loops (`tasks/task-list.ts`)**
   - **Issue:** The task list used `@for (task of tasks(); track task)`, which tracks by object reference, forcing Angular to destroy and recreate DOM elements on array updates.
   - **Fix:** Changed to `@for (task of tasks(); track task.id)`, preserving DOM stability during sort/filter operations.
4. **Immutable State Updates in `TaskStore` (`core/task-store.ts` / `shared/task-store.ts`)**
   - **Issue:** `toggle()` mutated task objects in-place (`task.status = saved.status`), which breaks change detection for `OnPush` components.
   - **Fix:** Implemented immutable array mapping: `this.tasks.update(list => list.map(t => t.id === saved.id ? saved : t))`.

#### C. Fetch Less & Clean Up Streams (Data, Memory & Lifecycle)
1. **Debounced & Cancellable Search (`tasks/task-filter-bar.ts` & `tasks/tasks-page.ts`)**
   - **Issue:** Typing into the search input fired immediate API queries per keystroke with no debouncing or cancellation, causing request storms and race conditions where slower, older requests could overwrite fresh results.
   - **Fix:** Integrated `debounceTime(300)`, `distinctUntilChanged()`, and `switchMap()` to automatically cancel previous in-flight requests and avoid redundant network traffic.
2. **Fixed Memory Leaks in Polling Streams (`task-details/task-comments.ts`)**
   - **Issue:** `interval(5000)` was subscribed to indefinitely without unsubscription, leaking polling timers when navigating away.
   - **Fix:** Piped with `takeUntilDestroyed()`, ensuring active intervals terminate when the component unmounts.
3. **Flattened Nested Subscriptions (`task-details/task-details-page.ts`)**
   - **Issue:** `this.route.paramMap.subscribe()` nested an inner `this.api.getTask().subscribe()`, causing unhandled subscriptions and race conditions.
   - **Fix:** Refactored into a single flattened pipeline using `switchMap()` and `takeUntilDestroyed()`.
4. **Deduplicated Load Requests (`layout/header.ts`)**
   - **Issue:** `Header` independently called `this.api.getTasks()` on initial load, duplicating the call already initiated by `TaskStore`.
   - **Fix:** Injected `TaskStore` directly to consume `store.openCount()`, creating a single source of truth that updates reactively across all user actions.

#### D. Architecture & Code Quality
1. **Removed Global DOM Event Listeners (`tasks/task-row.ts` & `tasks/tasks-page.ts`)**
   - **Issue:** Task deletion dispatched a custom DOM event on the global `document` (`document.dispatchEvent(new CustomEvent('task-delete', ...))`), and `TasksPage` attached a non-cleaned-up `document.addEventListener` in its constructor. This leaked listeners, broke component encapsulation, and violated SSR-safe practices.
   - **Fix:** Replaced with standard Angular component communication: `TaskRow` emits `remove = output<Task>()`, forwarded by `TaskList` to `TasksPage` invoking `store.remove(id)`.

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

### Running Server-Side Rendering (SSR)
To run the production Node Express SSR server:
```bash
# Build all projects first
npm run build

# Start the SSR server
npm run serve:ssr
```
The SSR server starts listening at `http://localhost:4200` (or the port specified by `$env:PORT`).

---

## 9. Server-Side Rendering (SSR) & Hybrid Hydration Architecture

The Shell application implements enterprise-grade Server-Side Rendering aligned with modern Angular SSR architecture (`@angular/ssr`):

### 1. Engine & Runtime
- **Node Express Server (`projects/shell/src/server.ts`):** Driven by `AngularNodeAppEngine` from `@angular/ssr/node`, managing server lifecycle, static asset caching with `express.static`, and stream responses.
- **Server Bootstrap (`projects/shell/src/main.server.ts`):** Server bootstrap receiving `BootstrapContext` for SSR requests.

### 2. Client Hydration with Event Replay
- Configured in `projects/shell/src/app/app.config.ts`:
  ```ts
  provideHttpClient(withFetch()),
  provideClientHydration(withEventReplay(), withIncrementalHydration())
  ```
- **Zero Layout Shift:** Preserves DOM rendered on the server during client boot.
- **Event Replay Contract (`withEventReplay`):** Captures user interactions (clicks, keyboard inputs) occurred prior to hydration via inline jsaction scripts and replays them immediately once client JavaScript initializes.

### 3. Hybrid Server Routing (`ServerRoute[]`)
Configured in `projects/shell/src/app/app.routes.server.ts`:
```ts
export const serverRoutes: ServerRoute[] = [
  { path: '', renderMode: RenderMode.Client },
  { path: 'tasks', renderMode: RenderMode.Client },
  { path: 'tasks/**', renderMode: RenderMode.Client },
  { path: 'stats', renderMode: RenderMode.Client },
  { path: 'stats/**', renderMode: RenderMode.Client },
  { path: '**', renderMode: RenderMode.Server },
];
```
- **Micro Frontend Remotes (`RenderMode.Client`):** Remotes (`tasks` and `stats`) are loaded dynamically in the browser from independent origins via Native Federation without blocking server rendering.
- **Shell & Fallback (`RenderMode.Server`):** Shell layout and server routes (e.g. 404 Not Found) are rendered on the server with full HTML and hydration headers.

---

## 10. Testing & Validation

```bash
npm test
```
Executes all unit and smoke tests across all projects (`shared`, `shell`, `tasks-remote`, `stats-remote`) with Vitest.

---

## 11. Known Limitations & Future Improvements

1. **Dynamic Remote Manifest for Multi-Environment Deployment:**
   Currently, `federation.manifest.json` points to local ports. In multi-stage cloud deployments (dev, staging, prod), manifest URLs can be resolved dynamically via edge config or environment variables.
2. **Cross-Micro-Frontend Telemetry:**
   Future enhancements could include an observability / analytics interceptor in `shared` to trace user interactions across remotes.
