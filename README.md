# TaskFlow · Performance Optimization & Architectural Improvements

This document details the performance diagnostics, architectural improvements, and code quality optimizations implemented for the **TaskFlow** Angular application, following the principles outlined in the **Angular Advanced Concepts (Performance, SSR & Hybrid Rendering, Architecture and Code Quality)** guide.

---

## 1. Summary of Results & Metrics

| Metric | Before Optimization | After Optimization | Impact |
| :--- | :--- | :--- | :--- |
| **Initial Raw Bundle** | `639.11 kB` | `306.14 kB` | **-52.1%** reduction |
| **Estimated Initial Transfer** | `178.31 kB` | `83.18 kB` | **-53.4%** reduction |
| **Initial Bundle Budget** | ⚠️ Exceeded (Budget: 500 kB) | ✅ Well within budget (306 kB) | Zero build warnings |
| **CommonJS Bailouts** | ⚠️ CommonJS warning (`lodash`) | ✅ 100% ESM native code | Tree-shakable & optimized |
| **Chart.js Footprint** | Bundled into initial load | Lazy chunk (`210.16 kB`) via `@defer` | Loaded only on demand |
| **Polling / Stream Leaks** | ⚠️ Unbounded `interval(5000)` & `paramMap` | ✅ Automatically cleaned via `takeUntilDestroyed` | Zero memory leaks |
| **Unit / Smoke Tests** | 6 tests passed | 8 tests passed | 100% passing |

---

## 2. Implemented Optimizations (Aligned with Aurex Guide)

### A. Ship Less (Bundle Size & Route Splitting)
1. **Route-Level Lazy Loading (`app.routes.ts`)**
   - **Issue:** All route components (`TasksPage`, `TaskFormPage`, `TaskDetailsPage`, `StatsPage`, `NotFoundPage`) were eagerly imported and bundled into `main.js`.
   - **Fix:** Switched each route to lazy loading using `loadComponent: () => import(...)`.
2. **Pruned Heavy CommonJS `lodash` (`core/task-sort.ts`)**
   - **Issue:** `import _ from 'lodash'` was imported solely for `_.orderBy()`, pulling the entire CommonJS `lodash` library into the main bundle and triggering Angular CLI optimization bailout warnings.
   - **Fix:** Replaced with native JavaScript `sort()` and `localeCompare()`, eliminating `lodash` from the client bundle entirely.
3. **Heavy Widget Deferral with `@defer` (`stats/stats-page.ts`)**
   - **Issue:** The `Chart.js` canvas component was rendered eagerly in the stats view, forcing `chart.js` to be loaded synchronously.
   - **Fix:** Wrapped `<app-task-chart>` in `@defer (on viewport; prefetch on idle)` with a custom `@placeholder` skeleton, keeping the stats page lightweight and deferring Chart.js execution.

---

### B. Render Less (Change Detection & Reactivity)
1. **Applied `ChangeDetectionStrategy.OnPush` Across All Components**
   - Configured `changeDetection: ChangeDetectionStrategy.OnPush` on all components (`TasksPage`, `TaskList`, `TaskRow`, `TaskFilterBar`, `Pagination`, `TaskDetailsPage`, `TaskComments`, `StatsPage`, `TaskChart`, `TaskFormPage`, `Header`, `NotFoundPage`, and `App`).
   - Ensures Angular only runs change detection when inputs receive new references, signals change, or events trigger.
2. **Fine-Grained Reactivity with Signals & `computed()`**
   - Derived values (e.g., filtered lists, pagination totals, completion stats, and open counts) use `computed()`, ensuring memoized computations that only recalculate when their dependencies change.
3. **Stable Identity Tracking in `@for` Loops (`tasks/task-list.ts`)**
   - **Issue:** The task list used `@for (task of tasks(); track task)`, which tracks by object reference, forcing Angular to destroy and recreate DOM elements on array updates.
   - **Fix:** Changed to `@for (task of tasks(); track task.id)`, preserving DOM stability during sort/filter operations.
4. **Immutable State Updates in `TaskStore` (`core/task-store.ts`)**
   - **Issue:** `toggle()` mutated task objects in-place (`task.status = saved.status`), which breaks change detection for `OnPush` components.
   - **Fix:** Implemented immutable array mapping: `this.tasks.update(list => list.map(t => t.id === saved.id ? saved : t))`.

---

### C. Fetch Less & Clean Up Streams (Data, Memory & Lifecycle)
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

---

### D. Architecture & Code Quality
1. **Removed Global DOM Event Listeners (`tasks/task-row.ts` & `tasks/tasks-page.ts`)**
   - **Issue:** Task deletion dispatched a custom DOM event on the global `document` (`document.dispatchEvent(new CustomEvent('task-delete', ...))`), and `TasksPage` attached a non-cleaned-up `document.addEventListener` in its constructor. This leaked listeners, broke component encapsulation, and violated SSR-safe practices.
   - **Fix:** Replaced with standard Angular component communication: `TaskRow` emits `remove = output<Task>()`, forwarded by `TaskList` to `TasksPage` invoking `store.remove(id)`.

---

## 3. Running and Testing the Application

### Development Server
```bash
npm start
```
Starts both the mock REST API (`http://localhost:3001/mock-api`) and the Angular development server (`http://localhost:4200/`).

### Production Build
```bash
npm run build
```
Generates production bundles with strict budget checks and optimization.

### Unit Tests
```bash
npx ng test --watch=false
```
Executes all unit and smoke test suites using Vitest.
