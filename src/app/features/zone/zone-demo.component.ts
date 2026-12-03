import { Component, DoCheck, NgZone, OnDestroy, inject } from '@angular/core';

/**
 * Zone.js patches async APIs (setTimeout, events, Promise, XHR/fetch).
 * When a patched task finishes, NgZone notifies Angular, which runs change detection.
 * This demo makes that visible.
 */
@Component({
  selector: 'app-zone-demo',
  standalone: true,
  template: `
    <h2>4. Zone.js</h2>
    <p>Change detection runs so far (ngDoCheck): <b>{{ cdRuns }}</b></p>
    <p>Inside-zone counter: {{ insideCount }} | Outside-zone counter: {{ outsideCount }}</p>

    <button (click)="startInside()">Start interval INSIDE zone</button>
    <button (click)="startOutside()">Start interval OUTSIDE zone</button>
    <button (click)="syncOutside()">Refresh screen</button>
    <button (click)="stop()">Stop</button>

    <ul>
      <li>Inside: every tick triggers change detection, so the CD counter climbs fast.</li>
      <li>Outside: the counter changes but the screen does not, until you click something.</li>
      <li>Use <code>runOutsideAngular</code> for high-frequency work (scroll, mousemove, polling).</li>
    </ul>
  `,
})
export class ZoneDemoComponent implements DoCheck, OnDestroy {
  private zone = inject(NgZone);
  cdRuns = 0;
  insideCount = 0;
  outsideCount = 0;
  private timer?: ReturnType<typeof setInterval>;

  ngDoCheck() { this.cdRuns++; }

  startInside() {
    this.stop();
    this.timer = setInterval(() => this.insideCount++, 200); // patched by zone -> triggers CD
  }

  startOutside() {
    this.stop();
    this.zone.runOutsideAngular(() => {
      this.timer = setInterval(() => this.outsideCount++, 200); // not tracked -> no CD
    });
  }

  /** Re-enter the zone when you want the UI to update. */
  syncOutside() {
    this.zone.run(() => { /* leaving this zone task triggers one CD pass */ });
  }

  stop() { clearInterval(this.timer); }
  ngOnDestroy() { this.stop(); }
}
