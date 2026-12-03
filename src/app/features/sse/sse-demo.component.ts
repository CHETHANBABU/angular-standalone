import { Component, DestroyRef, inject, signal } from '@angular/core';
import { Subscription } from 'rxjs';
import { SseService } from './sse.service';

interface Tick { id: number; time: string; value: number }

@Component({
  selector: 'app-sse-demo',
  standalone: true,
  template: `
    <h2>7. Server-Sent Events</h2>
    <p>Start the server first: <code>node sse-server/server.js</code></p>
    <button (click)="connect()" [disabled]="connected()">Connect</button>
    <button (click)="disconnect()" [disabled]="!connected()">Disconnect</button>
    <p>Status: {{ status() }}</p>
    <ul>
      @for (t of ticks(); track t.id) { <li>#{{ t.id }} at {{ t.time }}: {{ t.value }}</li> }
    </ul>
  `,
})
export class SseDemoComponent {
  private sse = inject(SseService);
  private sub?: Subscription;

  ticks = signal<Tick[]>([]);
  connected = signal(false);
  status = signal('idle');

  constructor() {
    inject(DestroyRef).onDestroy(() => this.sub?.unsubscribe());
  }

  connect() {
    this.connected.set(true);
    this.status.set('connected');
    this.sub = this.sse.stream<Tick>('http://localhost:3000/events').subscribe({
      next: t => this.ticks.update(list => [t, ...list].slice(0, 10)),
      error: () => { this.status.set('connection lost'); this.connected.set(false); },
    });
  }

  disconnect() {
    this.sub?.unsubscribe();
    this.connected.set(false);
    this.status.set('idle');
  }
}
