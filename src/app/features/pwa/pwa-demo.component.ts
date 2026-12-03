import { Component, inject } from '@angular/core';
import { PwaService } from './pwa.service';

@Component({
  selector: 'app-pwa-demo',
  standalone: true,
  template: `
    <h2>9. Progressive Web App</h2>
    <ul>
      <li>Service worker active: <b>{{ pwa.swEnabled }}</b> (production build only, served from localhost or https)</li>
      <li>Network: <b>{{ pwa.online() ? 'online' : 'offline' }}</b></li>
    </ul>

    @if (pwa.canInstall()) { <button (click)="pwa.install()">Install app</button> }
    @if (pwa.updateReady()) {
      <p>A new version is ready. <button (click)="pwa.applyUpdate()">Reload to update</button></p>
    } @else {
      <button (click)="pwa.checkForUpdate()">Check for updates</button>
    }

    <p>Test offline: build, serve, open once, tick Offline in DevTools > Network, reload. The app still loads.</p>
    <p>Setup steps are in README.md, section 9.</p>
  `,
})
export class PwaDemoComponent {
  pwa = inject(PwaService);
}
