import test from 'node:test';
import assert from 'node:assert/strict';
import { canWalk, moveWithCollision, findPath, segmentClear } from '../src/navigation.js';

test('walls and furniture prevent walking while the central aisle is open', () => {
  assert.equal(canWalk(-2.5, -1.5), false);
  assert.equal(canWalk(0, .4), false);
  assert.equal(canWalk(1.3, 1.5), true);
  assert.equal(canWalk(4, 0), false);
});
test('large movement cannot tunnel through bed or walls and can slide alongside them', () => {
  const blocked = moveWithCollision({ x: -1.05, z: -.8 }, -3, 0);
  assert.ok(blocked.x > -1.4);
  const wall = moveWithCollision({ x: 1.3, z: 1.5 }, 0, 10);
  assert.ok(wall.z < 3.55);
  assert.ok(canWalk(wall.x, wall.z));
  const slide = moveWithCollision({ x: -1.05, z: -.8 }, -1, 1);
  assert.ok(slide.z > -.1);
});
test('all quick-view positions are reachable without crossing furniture', () => {
  const views = [{ x: 1.56, z: 3.03 }, { x: -1.06, z: 1.45 }, { x: .85, z: .4 }, { x: -1.19, z: 1.97 }];
  for (const start of views) for (const end of views) {
    assert.ok(canWalk(start.x, start.z)); assert.ok(canWalk(end.x, end.z));
    const path = findPath(start, end); assert.ok(path, `${JSON.stringify(start)} -> ${JSON.stringify(end)}`);
    let previous = start;
    for (const point of path) { assert.ok(segmentClear(previous, point), 'each route segment avoids furniture'); previous = point; }
    assert.deepEqual(path.at(-1), end);
  }
});
test('chair obstruction produces a safe detour rather than walking through it', () => {
  const start = { x: -.1, z: 2 }, end = { x: -.1, z: -1 };
  assert.equal(segmentClear(start, end), false);
  const path = findPath(start, end); assert.ok(path && path.length > 1);
  let prev = start; for (const point of path) { assert.ok(segmentClear(prev, point)); prev = point; }
  assert.equal(findPath(start, { x: -2.5, z: -1.5 }), null);
});
