import { Injectable, inject, signal } from '@angular/core';
import { SwUpdate, VersionReadyEvent } from '@angular/service-worker';
import { filter } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class PwaService {
  private swUpdate = inject(SwUpdate);
  private installEvent: any = null; // BeforeInstallPromptEvent (not in TS lib typings)

  readonly swEnabled = this.swUpdate.isEnabled; // false in `ng serve`
  readonly canInstall = signal(false);
  readonly updateReady = signal(false);
  readonly online = signal(typeof navigator === 'undefined' ? true : navigator.onLine);

  constructor() {
    if (typeof window === 'undefined') return; // SSR safe

    window.addEventListener('online', () => this.online.set(true));
    window.addEventListener('offline', () => this.online.set(false));

    // Browser says the app is installable: keep the event and show our own button.
    window.addEventListener('beforeinstallprompt', e => {
      e.preventDefault();
      this.installEvent = e;
      this.canInstall.set(true);
    });

    // New version downloaded in the background.
    if (this.swUpdate.isEnabled) {
      this.swUpdate.versionUpdates
        .pipe(filter((e): e is VersionReadyEvent => e.type === 'VERSION_READY'))
        .subscribe(() => this.updateReady.set(true));
    }
  }

  async install() {
    if (!this.installEvent) return;
    this.installEvent.prompt();
    await this.installEvent.userChoice;
    this.installEvent = null;
    this.canInstall.set(false);
  }

  checkForUpdate() { return this.swUpdate.isEnabled ? this.swUpdate.checkForUpdate() : Promise.resolve(false); }
  applyUpdate() { document.location.reload(); }
}
