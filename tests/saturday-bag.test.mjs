import test from 'node:test';
import assert from 'node:assert/strict';
import { freshAfternoon, updateAfternoon as update, normalizeAfternoon, isReady, progress, ITEMS } from '../src/afternoon-state.js';
import { buildBagManifest, saturdayBagSVG } from '../src/saturday-bag.js';

function prepared() {
  let state = freshAfternoon();
  for (const action of [{ type: 'reply', id: 'photo' }, { type: 'song', id: 'feeling' }, { type: 'headphones', on: true }, { type: 'destination', id: 'cinema' }, { type: 'route', id: 'riverside' }, { type: 'photo', data: 'data:image/jpeg;base64,YWJj' }]) state = update(state, action);
  return state;
}
test('the generated bag uses the actual song, shop, route, reply, photo and six packed items', () => {
  let state = update(prepared(), { type: 'packAll' }); state = update(state, { type: 'zip' });
  const result = buildBagManifest(state);
  assert.equal(result.complete, true); assert.equal(result.song.title, 'Can’t Stop the Feeling!');
  assert.equal(result.place.name, 'Saturday Cinema'); assert.equal(result.route.id, 'riverside');
  assert.match(result.reply, /new camera/); assert.equal(result.photo, state.photo);
  assert.deepEqual(result.items.map(item => item.id), ITEMS.map(item => item.id));
  assert.match(saturdayBagSVG(result), /Saturday Cinema/); assert.match(saturdayBagSVG(result), /The riverside walk/);
});
test('a walking route is ready and persists while invalid routes cannot replace it', () => {
  const state = prepared(), loaded = normalizeAfternoon(JSON.parse(JSON.stringify(state)));
  assert.equal(isReady(loaded, 'foldedMap'), true); assert.equal(loaded.route, 'riverside');
  assert.equal(update(state, { type: 'route', id: 'unknown' }).route, 'riverside');
});
test('bulk packing cannot skip messages or any other preparation', () => {
  assert.deepEqual(update(freshAfternoon(), { type: 'packAll' }).packed, []);
  const state = prepared(); state.reply = null;
  assert.deepEqual(update(state, { type: 'packAll' }).packed, []);
  assert.equal(buildBagManifest(update(state, { type: 'zip' })).complete, false);
});
test('changing a packed route invalidates the generated bag and preserves unrelated choices', () => {
  let state = update(update(prepared(), { type: 'packAll' }), { type: 'zip' });
  state = update(state, { type: 'route', id: 'bus12' });
  assert.equal(state.zipped, false); assert.equal(state.packed.includes('foldedMap'), false);
  assert.equal(buildBagManifest(state).complete, false); assert.equal(state.song, 'feeling'); assert.equal(progress(state), 6);
  state = update(update(state, { type: 'packAll' }), { type: 'zip' });
  assert.equal(buildBagManifest(state).route.id, 'bus12'); assert.equal(buildBagManifest(state).complete, true);
});
