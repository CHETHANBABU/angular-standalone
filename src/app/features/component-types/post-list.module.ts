import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { PostListComponent } from './post-list.component';

/**
 * The NgModule that owns the normal component.
 * - declarations: components that belong to this module
 * - imports: what their templates need (CommonModule gives *ngIf, *ngFor, async)
 * - exports: what other modules / standalone components may use
 *
 * Standalone components can't import PostListComponent directly; they import THIS module.
 * (HttpClient comes from provideHttpClient() in app.config.ts, no HttpClientModule needed.)
 */
@NgModule({
  declarations: [PostListComponent],
  imports: [CommonModule],
  exports: [PostListComponent],
})
export class PostListModule {}
