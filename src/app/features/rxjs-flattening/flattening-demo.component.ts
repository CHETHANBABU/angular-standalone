import { HttpClient } from '@angular/common/http';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import {
  EMPTY, Observable, OperatorFunction, Subject, catchError, concatMap, delay,
  exhaustMap, finalize, from, mergeMap, switchMap, tap, toArray,
} from 'rxjs';
import { API_URL } from '../../shared/api';
import { Post } from '../../shared/models/models';

type OpName = 'switchMap' | 'concatMap' | 'mergeMap' | 'exhaustMap';
type Flatten = (project: (id: number) => Observable<Post>) => OperatorFunction<number, Post>;

/**
 * All four operators do the same thing: for each outer value, start an inner Observable
 * (here an HTTP call) and flatten its result into one stream. They differ only in what
 * happens when a NEW outer value arrives while the previous inner is still running.
 */
@Component({
  selector: 'app-flattening-demo',
  standalone: true,
  template: `
    <h2>RxJS flattening operators (real HTTP calls)</h2>
    <p>API: <code>GET {{ api }}/posts/:id</code>. Each button fires 3 quick clicks (ids 1, 2, 3).
       An artificial 800ms delay is added so the difference is easy to see.</p>

    @for (op of ops; track op.name) {
      <section>
        <h3>{{ op.name }}</h3>
        <p>{{ op.rule }} <br /><i>Use for: {{ op.useCase }}</i></p>
        <button (click)="fire(op.name)">Fire 3 clicks</button>
        <button (click)="logs[op.name].set([])">Clear</button>
        <ul class="log">
          @for (line of logs[op.name](); track $index) { <li>{{ line }}</li> }
        </ul>
      </section>
    }

    <h2>Realistic examples</h2>

    <h3>switchMap: pick a user, load their posts</h3>
    <p>Switching quickly cancels the older request, so a slow old response can never overwrite a newer one.</p>
    @for (id of [1, 2, 3]; track id) {
      <button (click)="userId.set(id)" [disabled]="userId() === id">User {{ id }}</button>
    }
    <ul>
      @for (p of userPosts(); track p.id) { <li>#{{ p.id }} {{ p.title }}</li> }
    </ul>

    <h3>exhaustMap: submit button (POST)</h3>
    <p>Double-clicking sends only one POST. Extra clicks are ignored until it finishes.</p>
    <button (click)="submit$.next()" [disabled]="saving()">{{ saving() ? 'Saving...' : 'Save post' }}</button>
    @if (saved(); as p) { <p>Saved with id {{ p.id }} (the API simulates this, nothing is stored).</p> }

    <h3>mergeMap with concurrency: load 5 posts, 2 at a time</h3>
    <button (click)="loadMany()">Load posts 1 to 5</button>
    <ul>
      @for (p of many(); track p.id) { <li>#{{ p.id }} {{ p.title }}</li> }
    </ul>

    <h3>Quick guide</h3>
    <table>
      <tr><th>Operator</th><th>New value arrives while busy</th><th>Order kept</th></tr>
      <tr><td>switchMap</td><td>cancels the old one, starts the new one</td><td>latest only</td></tr>
      <tr><td>concatMap</td><td>queues it, runs after the current one</td><td>yes</td></tr>
      <tr><td>mergeMap</td><td>runs it in parallel</td><td>no</td></tr>
      <tr><td>exhaustMap</td><td>ignores it</td><td>first only</td></tr>
    </table>
  `,
  styles: [`
    section { border: 1px solid #ccd; border-radius: 6px; padding: 8px 12px; margin: 10px 0; }
    .log { font-family: monospace; font-size: 13px; min-height: 20px; }
    table { border-collapse: collapse; } td, th { border: 1px solid #ccd; padding: 4px 8px; text-align: left; }
  `],
})
export class FlatteningDemoComponent {
  private http = inject(HttpClient);
  private destroyRef = inject(DestroyRef);
  api = API_URL;

  ops: { name: OpName; rule: string; useCase: string }[] = [
    { name: 'switchMap', rule: 'New click cancels the request in flight.', useCase: 'typeahead search, route param changes, dropdown that loads data' },
    { name: 'concatMap', rule: 'New clicks wait in a queue, one request at a time, in order.', useCase: 'saves that must stay in order, sequential uploads' },
    { name: 'mergeMap', rule: 'Every click starts its own request immediately. Responses may come back in any order.', useCase: 'independent parallel work, bulk loading, fire-and-forget logging' },
    { name: 'exhaustMap', rule: 'Clicks are ignored while a request is in flight.', useCase: 'login or submit buttons, refresh buttons' },
  ];

  private sources = {
    switchMap: new Subject<number>(),
    concatMap: new Subject<number>(),
    mergeMap: new Subject<number>(),
    exhaustMap: new Subject<number>(),
  };
  logs = {
    switchMap: signal<string[]>([]),
    concatMap: signal<string[]>([]),
    mergeMap: signal<string[]>([]),
    exhaustMap: signal<string[]>([]),
  };
  private startedAt: Record<OpName, number> = { switchMap: 0, concatMap: 0, mergeMap: 0, exhaustMap: 0 };

  constructor() {
    // The only line that differs between the four demos is the operator.
    this.wire('switchMap', p => switchMap(p));
    this.wire('concatMap', p => concatMap(p));
    this.wire('mergeMap', p => mergeMap(p));
    this.wire('exhaustMap', p => exhaustMap(p));

    this.submit$
      .pipe(
        exhaustMap(() => {
          this.saving.set(true);
          return this.http
            .post<Post>(`${API_URL}/posts`, { title: 'foo', body: 'bar', userId: 1 })
            .pipe(delay(1000), catchError(() => EMPTY), finalize(() => this.saving.set(false)));
        }),
        takeUntilDestroyed(),
      )
      .subscribe(p => this.saved.set(p));
  }

  fire(name: OpName) {
    this.startedAt[name] = performance.now();
    [1, 2, 3].forEach(id => this.sources[name].next(id));
  }

  private fetchPost(id: number) {
    return this.http.get<Post>(`${API_URL}/posts/${id}`).pipe(delay(800)); // delay is only for the demo
  }

  private log(name: OpName, msg: string) {
    const ms = Math.round(performance.now() - this.startedAt[name]);
    this.logs[name].update(l => [...l, `+${ms}ms  ${msg}`]);
  }

  private wire(name: OpName, flatten: Flatten) {
    let inFlight = 0;
    this.sources[name]
      .pipe(
        tap(id => this.log(name, name === 'exhaustMap' && inFlight > 0 ? `click #${id} IGNORED (busy)` : `click #${id}`)),
        flatten(id => {
          let finished = false;
          inFlight++;
          return this.fetchPost(id).pipe(
            tap(() => (finished = true)),
            // catch INSIDE the inner stream so one failed request does not kill the outer stream
            catchError(err => { finished = true; this.log(name, `request #${id} failed: ${err.message}`); return EMPTY; }),
            finalize(() => { inFlight--; if (!finished) this.log(name, `request #${id} CANCELLED`); }),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(post => this.log(name, `response #${post.id}`));
  }

  // ---- switchMap: user picker ----
  userId = signal(1);
  userPosts = toSignal(
    toObservable(this.userId).pipe(
      switchMap(id => this.http.get<Post[]>(`${API_URL}/posts`, { params: { userId: id, _limit: 3 } })),
    ),
    { initialValue: [] as Post[] },
  );

  // ---- exhaustMap: submit ----
  submit$ = new Subject<void>();
  saving = signal(false);
  saved = signal<Post | null>(null);

  // ---- mergeMap with a concurrency limit ----
  many = signal<Post[]>([]);
  loadMany() {
    this.many.set([]);
    from([1, 2, 3, 4, 5])
      .pipe(
        mergeMap(id => this.http.get<Post>(`${API_URL}/posts/${id}`), 2), // 2 = max parallel requests
        toArray(),
      )
      .subscribe(posts => this.many.set(posts.sort((a, b) => a.id - b.id)));
  }
}
