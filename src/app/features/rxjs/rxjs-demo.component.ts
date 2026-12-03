import { AsyncPipe, JsonPipe } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  catchError, combineLatest, debounceTime, delay, distinctUntilChanged, filter,
  forkJoin, interval, map, of, scan, switchMap, take, tap, throwError, timer,
} from 'rxjs';

/** Fake API so the demo needs no backend. */
const FRUITS = ['apple', 'apricot', 'banana', 'blueberry', 'cherry', 'grape', 'mango', 'orange'];
const fakeSearch = (term: string) =>
  of(FRUITS.filter(f => f.includes(term.toLowerCase()))).pipe(delay(400));

@Component({
  selector: 'app-rxjs-demo',
  standalone: true,
  imports: [AsyncPipe, JsonPipe, ReactiveFormsModule],
  template: `
    <h2>1. RxJS operators</h2>

    <h3>Typeahead: debounceTime + distinctUntilChanged + switchMap</h3>
    <input [formControl]="search" placeholder="type 'ap', 'an', 'gr'..." />
    <pre>{{ results$ | async | json }}</pre>

    <h3>forkJoin / combineLatest</h3>
    <button (click)="runForkJoin()">Run forkJoin (waits for both)</button>
    <pre>{{ forkJoinResult() | json }}</pre>
    <pre>combineLatest: {{ combined$ | async | json }}</pre>

    <h3>scan (running total) + takeUntilDestroyed</h3>
    <pre>{{ runningTotal() }}</pre>

    <h3>catchError</h3>
    <button (click)="triggerError()">Trigger error</button>
    <pre>{{ errorMessage() }}</pre>
  `,
})
export class RxjsDemoComponent {
  private destroyRef = inject(DestroyRef);

  search = new FormControl('', { nonNullable: true });

  // switchMap cancels the previous in-flight request when a new term arrives
  results$ = this.search.valueChanges.pipe(
    debounceTime(300),
    map(v => v.trim()),
    filter(v => v.length >= 2),
    distinctUntilChanged(),
    switchMap(term => fakeSearch(term).pipe(catchError(() => of([])))),
  );

  // emits whenever EITHER source emits (after both emitted once)
  combined$ = combineLatest([interval(1000).pipe(take(5)), timer(1500)]).pipe(
    map(([tick, done]) => ({ tick, done })),
  );

  forkJoinResult = signal<unknown>(null);
  runForkJoin() {
    forkJoin({
      user: of({ name: 'Asha' }).pipe(delay(300)),
      orders: of([1, 2, 3]).pipe(delay(800)),
    }).subscribe(r => this.forkJoinResult.set(r)); // emits ONCE when all complete
  }

  runningTotal = signal(0);
  constructor() {
    interval(1000).pipe(
      map(() => Math.ceil(Math.random() * 10)),
      scan((total, n) => total + n, 0),
      takeUntilDestroyed(this.destroyRef), // auto-unsubscribe, no memory leak
    ).subscribe(t => this.runningTotal.set(t));
  }

  errorMessage = signal('');
  triggerError() {
    throwError(() => new Error('Boom'))
      .pipe(
        tap({ error: e => console.warn('logged', e.message) }),
        catchError(err => of(`Recovered from: ${err.message}`)),
      )
      .subscribe(msg => this.errorMessage.set(msg));
  }
}
