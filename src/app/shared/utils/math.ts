/** Each export is a separate unit the bundler can keep or drop. */
export function add(a: number, b: number) { return a + b; }

export function multiply(a: number, b: number) { return a * b; }

// Never imported anywhere -> removed from the production bundle.
export function neverUsedHeavyFunction() {
  return 'TREE_SHAKE_ME_UNUSED_MARKER'.repeat(1000);
}
