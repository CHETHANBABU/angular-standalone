import { Injectable, NgZone, inject } from '@angular/core';
import { Observable } from 'rxjs';

/** Wraps the browser EventSource (Server-Sent Events) in an Observable.
 *  Unsubscribing closes the connection. SSE is one-way (server -> client) over plain HTTP. */
@Injectable({ providedIn: 'root' })
export class SseService {
  private zone = inject(NgZone);

  stream<T>(url: string): Observable<T> {
    return new Observable<T>(subscriber => {
      const source = new EventSource(url);

      // Re-enter Angular's zone so the UI updates.
      source.onmessage = (event: MessageEvent<string>) =>
        this.zone.run(() => subscriber.next(JSON.parse(event.data) as T));

      source.onerror = err =>
        this.zone.run(() => {
          // EventSource auto-reconnects while CONNECTING; only fail when it gives up.
          if (source.readyState === EventSource.CLOSED) subscriber.error(err);
        });

      return () => source.close(); // teardown on unsubscribe
    });
  }
}
