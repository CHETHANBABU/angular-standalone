import { Component } from '@angular/core';
import { CdChildComponent, User } from './cd-child.component';

@Component({
  selector: 'app-cd-demo',
  standalone: true,
  imports: [CdChildComponent],
  template: `
    <h2>5. Change detection</h2>
    <p>Parent (Default strategy) sees: <b>{{ user.name }}</b></p>

    <button (click)="mutate()">Mutate object (child will NOT update)</button>
    <button (click)="replace()">Replace object (child updates)</button>

    <app-cd-child [user]="user" />

    <p>Rules of thumb: use OnPush everywhere, pass immutable data, prefer signals or the async pipe.
       Mutating keeps the same reference, so OnPush cannot see the change.</p>
  `,
})
export class CdDemoComponent {
  user: User = { name: 'Asha' };
  private n = 0;

  mutate() { this.user.name = `Mutated ${++this.n}`; }
  replace() { this.user = { ...this.user, name: `Replaced ${++this.n}` }; }
}
