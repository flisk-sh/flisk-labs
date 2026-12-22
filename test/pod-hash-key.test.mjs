import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../assets/js/pod.js', import.meta.url), 'utf8');
// The format check pod.js applies to a fleet key arriving in the URL hash.
const re = (() => {
  const m = src.match(/if \(fromHash && (\/.*\/)\.test\(fromHash\)\)/);
  assert.ok(m, 'pod.js checks the hash key format before storing it');
  return new Function(`return ${m[1]}`)();
})();

test('a real fleet key from the hash is accepted', () => {
  assert.ok(re.test('fleet_' + 'a1'.repeat(24)));
  assert.ok(re.test('fleet_test'));
});

test('anything else in the hash is ignored', () => {
  for (const bad of ['', 'ATTACKER', 'fleet_', 'fleet_<script>', 'fleet_a b', 'x'.repeat(300), 'fleet_' + 'a'.repeat(300)]) {
    assert.ok(!re.test(bad), bad);
  }
});
