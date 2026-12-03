import { Component } from '@angular/core';
import { add } from '../../shared/utils/math'; // named import: only `add` is kept

// GOOD: named import from an ES-module package: unused functions are dropped.
//   import { debounce } from 'lodash-es';
// BAD: CommonJS / whole-library import: the entire library ends up in the bundle.
//   import _ from 'lodash';
//   import * as moment from 'moment';
// Also avoid barrel files (index.ts re-exporting everything) that hide side effects.

@Component({
  selector: 'app-tree-shaking-demo',
  standalone: true,
  template: `
    <h2>10. Tree shaking</h2>
    <p>add(2, 3) = {{ result }}</p>
    <p><code>multiply</code>, <code>neverUsedHeavyFunction</code> and <code>UnusedService</code> exist but are never used.</p>

    <h3>Verify it yourself</h3>
    <pre>{{ commands }}</pre>
    <p>Dev builds (<code>ng serve</code>) keep unused code. Only production builds shake it.</p>
  `,
})
export class TreeShakingDemoComponent {
  result = add(2, 3);
  commands = [
    'ng build',
    'grep -r "TREE_SHAKE_ME_UNUSED_MARKER" dist/   # no output = removed',
    'grep -r "TREE_SHAKE_ME_UNUSED_SERVICE_MARKER" dist/',
  ].join('\n');
}
