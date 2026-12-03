# Angular concepts demo

One small, runnable example per concept. Standalone components, Angular 19+ (`@for` / `@if` / `@defer`, signals).

## Setup

```bash
ng new concepts-demo --routing --style=css --ssr=false
cd concepts-demo
ng add @angular/pwa          # adds @angular/service-worker, manifest, icons, ngsw-config.json
```

Copy from this folder into the new project (overwrite when asked):

| From | To |
|---|---|
| `src/app/**` | `src/app/` |
| `src/main.ts` | `src/main.ts` |
| `sse-server/` | project root |
| `ngsw-config.json`, `src/public/manifest.webmanifest` | optional: only if you prefer mine over the generated ones |

If your CLI generated `app.ts` / `App` instead of `app.component.ts` / `AppComponent`, delete the generated one (or change the import in `main.ts`).

```bash
npm start                    # http://localhost:4200
node sse-server/server.js    # second terminal, for the SSE page
```

## Where each concept lives

| # | Concept | Files | What to look at |
|---|---|---|---|
| 1 | RxJS | `features/rxjs/` | typeahead (`debounceTime`, `switchMap`), `forkJoin`, `combineLatest`, `scan`, `catchError`, `takeUntilDestroyed` |
| 1b | switchMap, concatMap, mergeMap, exhaustMap | `features/rxjs-flattening/` | same HTTP call, four operators; log shows cancelled / queued / parallel / ignored |
| 2 | Observables | `features/observables/` | custom Observable + teardown, Subject / BehaviorSubject / ReplaySubject, cold vs hot |
| 3 | Debounce | `shared/utils/debounce.ts`, `features/debounce/` | typed `debounce` (`cancel`, `flush`, `leading`) and `throttle` |
| 4 | Zone.js | `features/zone/` | `runOutsideAngular`, CD counter via `ngDoCheck`, `provideZoneChangeDetection` in `app.config.ts` |
| 5 | Change detection | `features/change-detection/` | OnPush vs mutation, `markForCheck` |
| 6 | Lazy loading | `app.routes.ts`, `features/lazy/` | `loadComponent`, `loadChildren`, `@defer` |
| 7 | SSE | `features/sse/`, `sse-server/server.js` | `EventSource` wrapped in an Observable |
| 8 | Signals | `features/signals/` | `signal`, `computed`, `effect`, `linkedSignal`, `toSignal` |
| 9 | PWA | `features/pwa/`, `ngsw-config.json`, `manifest.webmanifest`, `app.config.ts` | install prompt, update flow, offline |
| 10 | Tree shaking | `shared/utils/math.ts`, `features/tree-shaking/` | named imports, unused exports removed |
| 11 | Standalone vs normal component | `features/component-types/` | `user-card` (standalone), `post-list` + `post-list.module.ts` (NgModule), page that uses both |

## HTTP and public API

Pages 1b and 11 call the free [JSONPlaceholder](https://jsonplaceholder.typicode.com) REST API (`GET /posts`, `GET /users/:id`, `POST /posts`). It needs internet access, and writes are simulated (nothing is stored). `provideHttpClient(withFetch())` was added to `app.config.ts`, and the base URL lives in `shared/api.ts`.

## Flattening operators cheat sheet

| Operator | New outer value while inner is running | Order | Typical use |
|---|---|---|---|
| `switchMap` | cancel old, start new | latest wins | search, route params |
| `concatMap` | queue it | preserved | ordered saves |
| `mergeMap` | run in parallel (optional concurrency limit) | not preserved | bulk / independent calls |
| `exhaustMap` | ignore it | first wins | submit / login button |

Put `catchError` on the INNER Observable so one failed request doesn't terminate the outer stream.

## Standalone vs normal component

Angular 19+ treats components as standalone by default, so the NgModule-style component needs `standalone: false`. On Angular 18 or older, omit `standalone` for the normal one and write `standalone: true` for the standalone one. A standalone component can use a normal one only through the NgModule that exports it.

## 9. Test the PWA (service workers need a production build)

```bash
ng build
npx http-server -p 8080 -c-1 dist/<project-name>/browser
```

Open http://localhost:8080, then DevTools > Application > Service Workers. Tick Offline in Network and reload.
To test updates: change some text, rebuild, and click "Check for updates" on the PWA page.

## 10. Prove tree shaking worked

```bash
ng build
grep -r "TREE_SHAKE_ME_UNUSED_MARKER" dist/     # no output = unused code was removed
```
Tips: use named imports from ESM packages (`lodash-es`, not `lodash`), keep services `providedIn: 'root'`, avoid top-level side effects, and set `"sideEffects": false` in libraries you publish.

## Mental model

- **Observable**: lazy stream of values; nothing happens until `subscribe`.
- **Zone.js** tells Angular *when* something async finished; **change detection** decides *what* to re-render. Signals + OnPush (or zoneless) let Angular skip the guessing.
- **Lazy loading / tree shaking** both shrink the initial bundle: one splits code by route/defer, the other drops code nobody uses.
