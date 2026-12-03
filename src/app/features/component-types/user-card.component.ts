import { HttpClient } from '@angular/common/http';
import { Component, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { switchMap } from 'rxjs';
import { API_URL } from '../../shared/api';
import { User } from '../../shared/models/models';

/**
 * STANDALONE component: no NgModule needed.
 * It lists its own dependencies in `imports` and can be used anywhere by importing it.
 * (Angular 19+: `standalone: true` is the default, written here only to make it obvious.)
 */
@Component({
  selector: 'app-user-card',
  standalone: true,
  imports: [], // pipes, directives or other standalone components this template needs
  template: `
    @if (user(); as u) {
      <div class="card">
        <b>{{ u.name }}</b> ({{ u.username }})<br />
        {{ u.email }} | {{ u.phone }}<br />
        {{ u.company.name }}
      </div>
    } @else {
      <p>Loading user...</p>
    }
  `,
  styles: [`.card { border: 1px solid #99a; border-radius: 6px; padding: 10px; }`],
})
export class UserCardComponent {
  private http = inject(HttpClient); // modern style: inject() instead of constructor params
  userId = input(1);                 // signal input

  user = toSignal(
    toObservable(this.userId).pipe(
      switchMap(id => this.http.get<User>(`${API_URL}/users/${id}`)),
    ),
  );
}
