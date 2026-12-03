import { ApplicationConfig, isDevMode, provideZoneChangeDetection } from '@angular/core';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideServiceWorker } from '@angular/service-worker'; // added by `ng add @angular/pwa`
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    // [Zone.js] eventCoalescing batches several events in the same tick into one CD run.
    // Zoneless alternative (no zone.js at all): provideZonelessChangeDetection()
    provideZoneChangeDetection({ eventCoalescing: true }),

    // [HTTP] makes HttpClient injectable everywhere, including NgModule-based components
    provideHttpClient(withFetch()),

    // [Lazy loading] routes below use loadComponent / loadChildren
    provideRouter(routes, withComponentInputBinding()),

    // [PWA] service worker only runs in production builds
    provideServiceWorker('ngsw-worker.js', {
      enabled: !isDevMode(),
      registrationStrategy: 'registerWhenStable:30000',
    }),
  ],
};
