import { Routes } from '@angular/router';

/**
 * [Lazy loading + Tree shaking]
 * Every `import()` below becomes its own JS chunk. The browser downloads it
 * only when the user first visits that route.
 */
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'rxjs' },
  {
    path: 'rxjs',
    loadComponent: () => import('./features/rxjs/rxjs-demo.component').then(m => m.RxjsDemoComponent),
  },
  {
    path: 'rxjs-flattening',
    loadComponent: () => import('./features/rxjs-flattening/flattening-demo.component').then(m => m.FlatteningDemoComponent),
  },
  {
    path: 'observables',
    loadComponent: () => import('./features/observables/observables-demo.component').then(m => m.ObservablesDemoComponent),
  },
  {
    path: 'debounce',
    loadComponent: () => import('./features/debounce/debounce-demo.component').then(m => m.DebounceDemoComponent),
  },
  {
    path: 'zone',
    loadComponent: () => import('./features/zone/zone-demo.component').then(m => m.ZoneDemoComponent),
  },
  {
    path: 'change-detection',
    loadComponent: () => import('./features/change-detection/cd-demo.component').then(m => m.CdDemoComponent),
  },
  {
    // a whole group of child routes in one lazy chunk
    path: 'lazy',
    loadChildren: () => import('./features/lazy/lazy.routes').then(m => m.LAZY_ROUTES),
  },
  {
    path: 'sse',
    loadComponent: () => import('./features/sse/sse-demo.component').then(m => m.SseDemoComponent),
  },
  {
    path: 'signals',
    loadComponent: () => import('./features/signals/signals-demo.component').then(m => m.SignalsDemoComponent),
  },
  {
    path: 'pwa',
    loadComponent: () => import('./features/pwa/pwa-demo.component').then(m => m.PwaDemoComponent),
  },
  {
    path: 'tree-shaking',
    loadComponent: () => import('./features/tree-shaking/tree-shaking-demo.component').then(m => m.TreeShakingDemoComponent),
  },
  {
    path: 'component-types',
    loadComponent: () => import('./features/component-types/component-types-page.component').then(m => m.ComponentTypesPageComponent),
  },
];
