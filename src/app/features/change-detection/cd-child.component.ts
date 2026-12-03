import { ChangeDetectionStrategy, ChangeDetectorRef, Component, DestroyRef, inject, input } from '@angular/core';

export interface User { name: string }

/** OnPush: re-checked only when (a) an input REFERENCE changes, (b) an event fires in
 *  this component, (c) markForCheck() is called, or (d) a signal read in the template changes. */
@Component({
  selector: 'app-cd-child',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="box">
      <b>OnPush child</b>
      <p>Input user: {{ user().name }}</p>
      <p>Ticker (increments every second): {{ ticks }}</p>
      <button (click)="markEnabled = !markEnabled">
        markForCheck is {{ markEnabled ? 'ON' : 'OFF' }} (click to toggle)
      </button>
      <p>OFF: the ticker keeps counting but the screen stays stale. Any event inside this component makes it jump to the current value.</p>
    </div>
  `,
  styles: [`.box { border: 1px solid #99a; padding: 10px; border-radius: 6px; }`],
})
export class CdChildComponent {
  user = input.required<User>();
  ticks = 0;
  markEnabled = false;

  private cdr = inject(ChangeDetectorRef);

  constructor() {
    const id = setInterval(() => {
      this.ticks++;
      if (this.markEnabled) this.cdr.markForCheck(); // mark this view dirty so it re-renders
    }, 1000);
    inject(DestroyRef).onDestroy(() => clearInterval(id));
  }
}
