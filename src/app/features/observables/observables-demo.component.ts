import { Component, signal } from '@angular/core';
import { BehaviorSubject, Observable, ReplaySubject, Subject, interval, share, take } from 'rxjs';

@Component({
  selector: 'app-observables-demo',
  standalone: true,
  template: `
    <h2>2. Observables</h2>
    <p>An Observable does nothing until someone subscribes.</p>
    <button (click)="custom()">Custom Observable + teardown</button>
    <button (click)="subjects()">Subject types</button>
    <button (click)="coldVsHot()">Cold vs hot (share)</button>
    <button (click)="log.set([])">Clear</button>
    <pre>{{ log().join('\\n') }}</pre>
  `,
})
export class ObservablesDemoComponent {
  log = signal<string[]>([]);
  private push = (m: string) => this.log.update(l => [...l, m]);

  /** 1) Build an Observable by hand: next / error / complete + teardown function */
  custom() {
    const counter$ = new Observable<number>(subscriber => {
      let n = 0;
      const id = setInterval(() => {
        subscriber.next(++n);
        if (n === 3) subscriber.complete();
      }, 400);
      return () => { clearInterval(id); this.push('teardown ran'); }; // cleanup
    });

    counter$.subscribe({
      next: v => this.push(`next ${v}`),
      error: e => this.push(`error ${e}`),
      complete: () => this.push('complete'),
    });
  }

  /** 2) Subjects are Observables you can push values into (multicast) */
  subjects() {
    const subject = new Subject<number>();           // no memory: late subscribers miss values
    const behavior = new BehaviorSubject<number>(0); // needs initial value, replays the latest
    const replay = new ReplaySubject<number>(2);     // replays the last 2

    [1, 2, 3].forEach(v => { subject.next(v); behavior.next(v); replay.next(v); });

    this.push('Late subscribers received:');
    subject.subscribe(v => this.push(`  Subject: ${v}`));          // nothing
    behavior.subscribe(v => this.push(`  BehaviorSubject: ${v}`)); // 3
    replay.subscribe(v => this.push(`  ReplaySubject(2): ${v}`));  // 2, 3
  }

  /** 3) Cold = each subscriber runs its own producer. Hot = shared producer. */
  coldVsHot() {
    const cold$ = interval(500).pipe(take(3));
    cold$.subscribe(v => this.push(`cold A: ${v}`));
    setTimeout(() => cold$.subscribe(v => this.push(`cold B: ${v}`)), 700); // restarts from 0

    const hot$ = interval(500).pipe(take(3), share()); // one shared run
    hot$.subscribe(v => this.push(`hot A: ${v}`));
    setTimeout(() => hot$.subscribe(v => this.push(`hot B: ${v}`)), 700);  // joins mid-stream
  }
}
