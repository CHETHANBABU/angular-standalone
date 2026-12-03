import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="layout">
      <nav>
        @for (link of links; track link.path) {
          <a [routerLink]="link.path" routerLinkActive="active">{{ link.label }}</a>
        }
      </nav>
      <main><router-outlet /></main>
    </div>
  `,
  styles: [`
    .layout { display: grid; grid-template-columns: 220px 1fr; min-height: 100vh; font-family: system-ui, sans-serif; }
    nav { display: flex; flex-direction: column; gap: 2px; padding: 16px; border-right: 1px solid #ddd; }
    nav a { padding: 8px 10px; color: #222; text-decoration: none; border-radius: 6px; }
    nav a.active { background: #e8eefc; font-weight: 600; }
    main { padding: 24px; max-width: 760px; }
    @media (max-width: 640px) { .layout { grid-template-columns: 1fr; } nav { flex-direction: row; flex-wrap: wrap; border: 0; } }
  `],
})
export class AppComponent {
  links = [
    { path: 'rxjs', label: '1. RxJS' },
    { path: 'rxjs-flattening', label: '1b. switchMap / concatMap / mergeMap / exhaustMap' },
    { path: 'observables', label: '2. Observables' },
    { path: 'debounce', label: '3. Debounce' },
    { path: 'zone', label: '4. Zone.js' },
    { path: 'change-detection', label: '5. Change detection' },
    { path: 'lazy', label: '6. Lazy loading' },
    { path: 'sse', label: '7. SSE' },
    { path: 'signals', label: '8. Signals' },
    { path: 'pwa', label: '9. PWA' },
    { path: 'tree-shaking', label: '10. Tree shaking' },
    { path: 'component-types', label: '11. Standalone vs NgModule' },
  ];
}
