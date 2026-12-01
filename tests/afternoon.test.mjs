import test from 'node:test';
import assert from 'node:assert/strict';
import { freshAfternoon, updateAfternoon as update, normalizeAfternoon, progress, ITEMS, PLACES } from '../src/afternoon-state.js';

function prepared() {
  let state = freshAfternoon();
  for (const action of [{ type: 'song', id: 'balloon' }, { type: 'headphones', on: true }, { type: 'destination', id: 'roof' }, { type: 'route' }, { type: 'reply', id: 'photo' }, { type: 'photo', data: 'data:image/jpeg;base64,YWJj' }]) state = update(state, action);
  return state;
}
test('a bag cannot be completed by packing unfinished items or pressing zip early', () => {
  let state = freshAfternoon();
  for (const item of ITEMS) state = update(state, { type: 'pack', id: item.id });
  state = update(state, { type: 'zip' });
  assert.deepEqual(state.packed, []); assert.equal(state.zipped, false); assert.equal(progress(state), 0);
});
test('a complete afternoon requires the six tasks plus packing and closing the bag', () => {
  let state = prepared(); assert.equal(progress(state), 6);
  for (const item of ITEMS) state = update(state, { type: 'pack', id: item.id });
  state = update(state, { type: 'pack', id: 'camera' });
  assert.equal(state.packed.length, 6);
  state = update(state, { type: 'zip' }); assert.equal(progress(state), 7);
  state = update(state, { type: 'unpack', id: 'camera' }); assert.equal(state.zipped, false); assert.equal(progress(state), 6);
});
test('changing a packed choice brings the edited object back and reopens the bag', () => {
  let state = prepared();
  for (const item of ITEMS) state = update(state, { type: 'pack', id: item.id });
  state = update(state, { type: 'zip' });
  const changed = update(state, { type: 'song', id: 'closer' });
  assert.equal(changed.song, 'closer'); assert.equal(changed.packed.includes('player'), false); assert.equal(changed.zipped, false);
  assert.equal(state.zipped, true); assert.equal(state.song, 'balloon');
});
test('serialized state validates choices with sound off; the page never restores it', () => {
  let state = prepared(); for (const item of ITEMS) state = update(state, { type: 'pack', id: item.id }); state = update(state, { type: 'zip' });
  const loaded = normalizeAfternoon(JSON.parse(JSON.stringify(state)));
  assert.equal(progress(loaded), 7); assert.equal(loaded.song, 'balloon'); assert.equal(loaded.destination, 'roof'); assert.equal(loaded.headphonesOn, false); assert.equal(loaded.headphonesTried, true);
});
test('bad or outdated stored data cannot produce a ready bag or inject arbitrary values', () => {
  assert.deepEqual(normalizeAfternoon(null), freshAfternoon());
  const state = normalizeAfternoon({ version: 1, song: '<script>', destination: 'unknown', reply: 'unknown', volume: Infinity, packed: ['camera', 'camera', 'unknown'], zipped: true, photo: 'javascript:bad', photoCount: -3 });
  assert.equal(progress(state), 0); assert.deepEqual(state.packed, []); assert.equal(state.volume, .55);
});

test('all mall destinations persist and changing one returns a packed flyer without losing other progress', () => {
  for (const place of PLACES) {
    let state = prepared();
    state = update(state, { type: 'pack', id: 'flyer' });
    state = update(state, { type: 'destination', id: place.id });
    const loaded = normalizeAfternoon(JSON.parse(JSON.stringify(state)));
    assert.equal(loaded.destination, place.id);
    assert.equal(loaded.song, 'balloon'); assert.equal(loaded.route, 'bus12');
    assert.equal(loaded.packed.includes('flyer'), place.id === 'roof');
    assert.equal(progress(loaded), 6);
  }
});
