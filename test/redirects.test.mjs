import assert from 'node:assert/strict';
import test from 'node:test';
import { page, redirects, target } from '../scripts/build.mjs';

const storage = (o) => ({ length: Object.keys(o).length, key: (i) => Object.keys(o)[i], getItem: (k) => o[k] });
const none = storage({});
const LAB = 'https://learn.flisk.si/labs/30-harness';

test('all 31 old addresses go somewhere', () => {
  assert.equal(redirects.size, 31);
  for (const to of redirects.values()) assert.match(to, /^https:\/\/(learn\.flisk\.si|github\.com\/flisk-sh)\//);
  assert.equal(redirects.get('/labs/30-harness/'), LAB);
});
test('a link to a part of the course opens that course', () => {
  assert.equal(target('https://learn.flisk.si/', ['models'], '#models', none), 'https://learn.flisk.si/courses/models');
  assert.equal(target('https://learn.flisk.si/', ['models'], '#other', none), 'https://learn.flisk.si/');
});
test('finished steps go along, and nothing else from the browser does', () => {
  const store = storage({ 'practice:done:01-installed': '["version","doctor"]', 'practice:done:10-local-model': '[]', 'fleet:key': '"secret"', 'practice:done:<x>': '["a"]' });
  assert.equal(target(LAB, [], '', store), `${LAB}#done=01-installed:version,doctor`);
});
test('blocked or broken storage still redirects', () => {
  assert.equal(target(LAB, [], '', storage({ 'practice:done:01-installed': 'not json' })), LAB);
  assert.equal(target(LAB, [], '', { get length() { throw new Error('blocked'); } }), LAB);
});
test('the page works without JavaScript and names the new address to search engines', () => {
  const html = page('/labs/30-harness/', LAB);
  assert.ok(html.includes(`<link rel="canonical" href="${LAB}">`));
  assert.ok(html.includes(`content="0; url=${LAB}"`));
});
