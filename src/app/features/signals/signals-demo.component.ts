import { Component, computed, effect, linkedSignal, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { interval, map } from 'rxjs';

interface Item { name: string; price: number; qty: number }

@Component({
  selector: 'app-signals-demo',
  standalone: true,
  template: `
    <h2>8. Signals</h2>

    <h3>signal + computed</h3>
    <ul>
      @for (item of items(); track item.name) {
        <li>
          {{ item.name }} ({{ item.price }}) x {{ item.qty }}
          <button (click)="changeQty(item.name, 1)">+</button>
          <button (click)="changeQty(item.name, -1)">-</button>
        </li>
      }
    </ul>
    <p>Total qty: {{ totalQty() }} | Total price: {{ totalPrice() }}</p>

    <h3>linkedSignal (resets when its source changes, but stays writable)</h3>
    <select (change)="onCategory($event)">
      @for (c of categories; track c) { <option>{{ c }}</option> }
    </select>
    <p>Selected size: {{ size() }} <button (click)="size.set('XL')">Force XL</button></p>

    <h3>toSignal (RxJS to signal)</h3>
    <p>Seconds since open: {{ seconds() }}</p>
    <p>Open the console to see the <code>effect</code> log.</p>
  `,
})
export class SignalsDemoComponent {
  items = signal<Item[]>([
    { name: 'Pen', price: 10, qty: 1 },
    { name: 'Book', price: 120, qty: 2 },
  ]);

  // computed: lazy, cached, re-evaluated only when a dependency changes
  totalQty = computed(() => this.items().reduce((s, i) => s + i.qty, 0));
  totalPrice = computed(() => this.items().reduce((s, i) => s + i.qty * i.price, 0));

  changeQty(name: string, delta: number) {
    // immutable update: signals compare by reference
    this.items.update(list =>
      list.map(i => (i.name === name ? { ...i, qty: Math.max(0, i.qty + delta) } : i)),
    );
  }

  categories = ['Shirt', 'Shoes'];
  category = signal('Shirt');
  size = linkedSignal(() => (this.category() === 'Shirt' ? 'M' : '9'));
  onCategory(e: Event) { this.category.set((e.target as HTMLSelectElement).value); }

  seconds = toSignal(interval(1000).pipe(map(n => n + 1)), { initialValue: 0 });

  constructor() {
    // effect: side effects only (logging, storage, analytics). Don't use it to derive state.
    effect(() => console.log(`[effect] total price is now ${this.totalPrice()}`));
  }
}
