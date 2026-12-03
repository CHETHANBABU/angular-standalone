import { Component, signal } from '@angular/core';
import { PostListModule } from './post-list.module';
import { UserCardComponent } from './user-card.component';

/** A standalone page that uses BOTH kinds of components. */
@Component({
  selector: 'app-component-types-page',
  standalone: true,
  imports: [
    UserCardComponent, // standalone component: import the component itself
    PostListModule,    // normal component: import the NgModule that exports it
  ],
  template: `
    <h2>11. Standalone vs normal (NgModule) component</h2>
    <p>Data comes from the public JSONPlaceholder REST API.</p>

    <h3>Standalone: UserCardComponent</h3>
    @for (id of [1, 2, 3]; track id) {
      <button (click)="userId.set(id)" [disabled]="userId() === id">User {{ id }}</button>
    }
    <app-user-card [userId]="userId()" />

    <h3>Normal (declared in an NgModule): PostListComponent</h3>
    <app-post-list />

    <h3>Differences</h3>
    <table>
      <tr><th></th><th>Standalone</th><th>Normal (NgModule)</th></tr>
      <tr><td>Decorator</td><td><code>standalone: true</code> (default in v19+)</td><td><code>standalone: false</code></td></tr>
      <tr><td>Dependencies</td><td>its own <code>imports: []</code></td><td>its module's <code>imports: []</code></td></tr>
      <tr><td>Registered in</td><td>nowhere, just import it</td><td>exactly one <code>declarations: []</code></td></tr>
      <tr><td>Lazy loading</td><td><code>loadComponent</code></td><td><code>loadChildren</code> (module)</td></tr>
      <tr><td>Use for</td><td>all new code</td><td>legacy code, gradual migration</td></tr>
    </table>
  `,
  styles: [`table { border-collapse: collapse; } td, th { border: 1px solid #ccd; padding: 4px 8px; text-align: left; }`],
})
export class ComponentTypesPageComponent {
  userId = signal(1);
}
