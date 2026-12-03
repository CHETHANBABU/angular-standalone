import { Injectable } from '@angular/core';

/** providedIn:'root' services are tree-shakable: if nobody injects it, it is dropped.
 *  (Services listed in a module's `providers: []` array are NOT tree-shakable.) */
@Injectable({ providedIn: 'root' })
export class UnusedService {
  marker = 'TREE_SHAKE_ME_UNUSED_SERVICE_MARKER';
}
