import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { ObjectDrag } from '../src/object-drag.js';
import { OBSTACLES, canWalk } from '../src/navigation.js';

test('a screen above the child eye line drags a short finite distance', () => {
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(70, 1.4, .03, 30);
  camera.position.set(0, 1.12, 3); camera.lookAt(0, 1.32, 0); camera.updateMatrixWorld();
  const laptop = new T.Mesh(new T.BoxGeometry(.6, .4, .03)); laptop.position.set(0, 1.32, 0); scene.add(laptop);
  scene.updateMatrixWorld(true);
  const drag = new ObjectDrag({ scene, interactives: new Map([['laptop', laptop]]) }, camera);
  const ray = new T.Raycaster(); ray.setFromCamera(new T.Vector2(0, 0), camera);
  const hit = ray.intersectObject(laptop)[0].point; drag.begin('laptop', hit);
  ray.setFromCamera(new T.Vector2(.08, -.03), camera); drag.move(ray.ray);
  assert.ok(laptop.position.toArray().every(Number.isFinite));
  assert.ok(Math.abs(laptop.position.x) > .02 && Math.abs(laptop.position.x) < .5);
});

test('moving the schoolbag updates walking collision at its new footprint', () => {
  const original = OBSTACLES.map(item => ({ ...item }));
  try {
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(); camera.position.set(1.56, 1.12, 3.03);
    const bag = new T.Mesh(new T.BoxGeometry(.5, .6, .28)); bag.position.set(-1.34, .35, .53); scene.add(bag);
    const drag = new ObjectDrag({ scene, interactives: new Map([['bag', bag]]) }, camera);
    const hit = new T.Vector3(-1.34, .3, .53); drag.begin('bag', hit);
    const target = hit.clone().add(new T.Vector3(0, 0, .7));
    assert.equal(drag.move(new T.Ray(camera.position.clone(), target.sub(camera.position).normalize())), true);
    assert.equal(canWalk(-1.34, 1.23), false); assert.equal(canWalk(-1.34, .53), true);
    assert.ok(Math.abs(OBSTACLES[7].minZ - 1.09) < .01);
  } finally { OBSTACLES.forEach((item, i) => Object.assign(item, original[i])); }
});

test('fixed architectural pieces do not become loose props', () => {
  const drag = new ObjectDrag({ interactives: new Map() }, new T.PerspectiveCamera());
  for (const id of ['window', 'door', 'lamp', 'bed']) assert.equal(drag.begin(id, new T.Vector3()), false);
  assert.equal(drag.active, null);
});

test('a loose collectible moves independently and stays on a bookcase shelf', () => {
  const scene = new T.Scene(), cabinet = new T.Group(); cabinet.position.set(2.65, 0, -3.15); scene.add(cabinet);
  const doll = new T.Group(); doll.position.set(.2, 1.258, .05); doll.userData.loose = true; cabinet.add(doll);
  const body = new T.Mesh(new T.BoxGeometry(.1, .4, .1)); body.position.y = .2; doll.add(body); scene.updateMatrixWorld(true);
  const camera = new T.PerspectiveCamera(); camera.position.set(.85, 1.12, .4); camera.lookAt(2.85, 1.45, -3.1); camera.updateMatrixWorld();
  const drag = new ObjectDrag({ scene, interactives: new Map([['collection', cabinet], ['collectible-doll', doll]]) }, camera);
  const hit = new T.Vector3(2.85, 1.45, -3.1), target = hit.clone().add(new T.Vector3(.12, .03, 0));
  drag.begin('collectible-doll', hit); drag.move(new T.Ray(camera.position.clone(), target.sub(camera.position).normalize()));
  assert.equal(doll.parent, scene); assert.deepEqual(cabinet.position.toArray(), [2.65, 0, -3.15]);
  assert.ok(doll.position.x > 2.9); assert.ok(Math.abs(doll.position.y - 1.258) < .001);
});

test('dragging one poster keeps the other pictures and its wall depth unchanged', () => {
  const scene = new T.Scene(), wall = new T.Group(); scene.add(wall);
  const picture = new T.Group(), other = new T.Group(); wall.add(picture, other);
  picture.position.set(-3.7, 1.7, -1); other.position.set(-3.7, 1.7, -2);
  const paper = new T.Mesh(new T.BoxGeometry(.01, .7, .5)); picture.add(paper); scene.updateMatrixWorld(true);
  const camera = new T.PerspectiveCamera(); camera.position.set(-1, 1.12, 0);
  const drag = new ObjectDrag({ scene, interactives: new Map([['posters', wall]]) }, camera);
  const hit = new T.Vector3(-3.7, 1.7, -1); drag.begin('posters', hit, paper);
  const target = hit.clone().add(new T.Vector3(0, .1, .2)); drag.move(new T.Ray(camera.position.clone(), target.sub(camera.position).normalize()));
  assert.equal(picture.position.x, -3.7); assert.ok(Math.abs(picture.position.z + .8) < .001);
  assert.deepEqual(other.position.toArray(), [-3.7, 1.7, -2]);
});
