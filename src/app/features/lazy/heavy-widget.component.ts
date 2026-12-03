import { Component } from '@angular/core';

/** Pretend this imports a big chart library. With @defer it stays out of the route chunk. */
@Component({
  selector: 'app-heavy-widget',
  standalone: true,
  template: `<div style="padding:12px;background:#eef;border-radius:6px">Heavy widget loaded on demand.</div>`,
})
export class HeavyWidgetComponent {}
