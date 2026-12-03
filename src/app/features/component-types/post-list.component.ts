import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../../shared/api';
import { Post } from '../../shared/models/models';

/**
 * NORMAL (NgModule-based) component: `standalone: false`.
 * It MUST be declared in exactly one NgModule (see post-list.module.ts), and gets pipes/directives
 * like *ngIf and async from that module's imports (CommonModule), not from the component itself.
 * (Angular 18 and older: just omit `standalone`, it defaults to false.)
 */
@Component({
  selector: 'app-post-list',
  standalone: false,
  template: `
    <ul *ngIf="posts$ | async as posts; else loading">
      <li *ngFor="let post of posts; trackBy: trackById">#{{ post.id }} {{ post.title }}</li>
    </ul>
    <ng-template #loading><p>Loading posts...</p></ng-template>
  `,
})
export class PostListComponent implements OnInit {
  posts$!: Observable<Post[]>;

  // classic style: constructor injection
  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.posts$ = this.http.get<Post[]>(`${API_URL}/posts`, { params: { _limit: 5 } });
  }

  trackById(_: number, post: Post) { return post.id; }
}
