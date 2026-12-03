import { Routes } from '@angular/router';

/** Loaded as a separate chunk only when the user visits /lazy */
export const LAZY_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./lazy-home.component').then(m => m.LazyHomeComponent),
  },
];
