import { Component } from '@angular/core';
import { HeavyWidgetComponent } from './heavy-widget.component';

@Component({
  selector: 'app-lazy-home',
  standalone: true,
  imports: [HeavyWidgetComponent],
  template: `
    <h2>6. Lazy loading</h2>
    <p>Route level: this page came from a lazy chunk (Network tab, filter JS).</p>

    <h3>Component level: &#64;defer</h3>
    @defer (on interaction(loadBtn)) {
      <app-heavy-widget />
    } @placeholder {
      <button #loadBtn>Click to load the heavy widget</button>
    } @loading (minimum 400ms) {
      <p>Loading...</p>
    } @error {
      <p>Could not load the widget. Check your connection and try again.</p>
    }

    <h3>Other triggers</h3>
    <pre>{{ triggers }}</pre>
  `,
})
export class LazyHomeComponent {
  triggers = [
    'on viewport                    when scrolled into view',
    'on idle                        when the browser is idle',
    'on timer(2s)                   after a delay',
    'when isReady()                 when a condition becomes true',
    'on viewport; prefetch on idle  download early, render later',
  ].join('\n');
}
