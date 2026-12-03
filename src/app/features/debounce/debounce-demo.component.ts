import { Component, DestroyRef, inject, signal } from '@angular/core';
import { debounce, throttle } from '../../shared/utils/debounce';

@Component({
  selector: 'app-debounce-demo',
  standalone: true,
  template: `
    <h2>3. Debounce (plain TypeScript)</h2>
    <p>Type quickly. Raw fires on every key, debounced 500ms after you stop, throttled at most once per second.</p>
    <input (input)="onInput($event)" placeholder="type here" />
    <ul>
      <li>Raw events: {{ raw() }}</li>
      <li>Debounced calls: {{ debounced() }} (last value: "{{ lastValue() }}")</li>
      <li>Throttled calls: {{ throttled() }}</li>
    </ul>
    <p>In RxJS the same idea is <code>debounceTime(500)</code> (see the RxJS page).</p>
  `,
})
export class DebounceDemoComponent {
  raw = signal(0);
  debounced = signal(0);
  throttled = signal(0);
  lastValue = signal('');

  // Create ONCE (not inside the handler), otherwise each call gets its own timer.
  private search = debounce((value: string) => {
    this.debounced.update(n => n + 1);
    this.lastValue.set(value);
  }, 500);

  private throttledFn = throttle(() => this.throttled.update(n => n + 1), 1000);

  constructor() {
    inject(DestroyRef).onDestroy(() => this.search.cancel()); // avoid firing after destroy
  }

  onInput(e: Event) {
    this.raw.update(n => n + 1);
    this.search((e.target as HTMLInputElement).value);
    this.throttledFn();
  }
}
