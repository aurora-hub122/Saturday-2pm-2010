import * as T from 'three';
import { OBSTACLES } from './navigation.js';

const COLLIDERS = { bed: 0, collection: 1, chair: 5, bag: 7, swivelChair: 8 };
const FIXED = new Set(['window', 'door', 'lamp', 'bed']);
const WALL = new Set(['posters', 'summer']);
const SMALL = new Set(['player', 'headphones', 'flyer', 'foldedMap', 'phone', 'camera', 'laptop', 'tv']);
export class ObjectDrag {
  constructor(room, camera) { this.room = room; this.camera = camera; this.active = null; this.plane = new T.Plane(); this.point = new T.Vector3(); }
  begin(id, hit, hitMesh) {
    if (FIXED.has(id)) return false;
    let object = this.room.interactives.get(id); if (!object) return false;
    if (id==='player'||id==='headphones') object=this.room.afternoonProps.musicSet;
    if (object.userData.fixed || object.userData.occupied) return false;
    // Each taped poster is its own picture group, even though clicking any of
    // them opens the collection. Move the touched picture, not the whole wall.
    if (id === 'posters' && hitMesh?.parent?.parent === object) object = hitMesh.parent;
    object.updateWorldMatrix(true, true);
    const world = object.getWorldPosition(new T.Vector3()), bounds = new T.Box3().setFromObject(object);
    const small = SMALL.has(id) || object.userData.loose === true;
    if (small) this.room.scene.attach(object);
    const wall = WALL.has(id) || object.userData.wall === true;
    // A raised laptop screen can sit above a child's eye line. A view-facing
    // plane prevents its drag from exploding near a horizontal ray's horizon.
    const wallAxis = object.userData.wallAxis || (Math.abs(world.x) > 3.2 ? 'x' : 'z');
    const normal = wall ? new T.Vector3(wallAxis === 'x' ? 1 : 0, 0, wallAxis === 'z' ? 1 : 0) : hit.y > this.camera.position.y - .14 ? this.camera.getWorldDirection(new T.Vector3()) : new T.Vector3(0, 1, 0);
    this.plane.setFromNormalAndCoplanarPoint(normal, hit);
    this.active = { id, object, start: world.clone(), hit: hit.clone(), bottom: world.y - bounds.min.y, wall, wallAxis, small };
    return true;
  }
  move(ray) {
    const a = this.active; if (!a || !ray.intersectPlane(this.plane, this.point)) return false;
    const desired = a.start.clone().add(this.point.clone().sub(a.hit));
    if (a.wall) {
      const across = a.wallAxis === 'x' ? 'z' : 'x';
      desired[a.wallAxis] = a.start[a.wallAxis];
      desired[across] = T.MathUtils.clamp(desired[across], a.start[across] - .4, a.start[across] + .4);
      desired.y = T.MathUtils.clamp(desired.y, a.start.y - .35, a.start.y + .35);
    } else {
      desired.x = T.MathUtils.clamp(desired.x, -3.45, 3.45); desired.z = T.MathUtils.clamp(desired.z, -3.2, 3.2);
      if (a.small) {
        let surface = .025;
        if (desired.x < -1.5 && desired.z > -3.4 && desired.z < .15) surface = .78;
        if (desired.x < -1.2 && desired.z > 2.62) surface = .91;
        if (desired.x > 2.65 && desired.z > -1.9 && desired.z < .9) surface = 1.1;
        if (desired.x > 2.9 && desired.z > 1.6) surface = .075;
        const shelf = this.room.interactives.get('collection');
        if (shelf) {
          const local = shelf.worldToLocal(desired.clone());
          if (Math.abs(local.x) < .77 && Math.abs(local.z) < .36) {
            const levels = [.108, .678, 1.258, 1.858, 2.428, 3.058];
            const foot = local.y - a.bottom;
            surface = shelf.getWorldPosition(new T.Vector3()).y + levels.reduce((best, level) => Math.abs(level - foot) < Math.abs(best - foot) ? level : best);
          }
        }
        desired.y = surface + a.bottom;
      } else desired.y = a.start.y;
    }
    const old = a.object.position.clone();
    a.object.position.copy(a.object.parent.worldToLocal(desired)); a.object.updateWorldMatrix(true, true);
    if (a.id in COLLIDERS) {
      const box = new T.Box3().setFromObject(a.object), current = COLLIDERS[a.id];
      const candidate = { minX: box.min.x, maxX: box.max.x, minZ: box.min.z, maxZ: box.max.z };
      const inside = candidate.minX > -3.75 && candidate.maxX < 3.75 && candidate.minZ > -3.65 && candidate.maxZ < 3.65;
      const hitsPerson = this.camera.position.x > candidate.minX - .24 && this.camera.position.x < candidate.maxX + .24 && this.camera.position.z > candidate.minZ - .24 && this.camera.position.z < candidate.maxZ + .24;
      const hitsFurniture = OBSTACLES.some((o, i) => i !== current && candidate.minX < o.maxX - .02 && candidate.maxX > o.minX + .02 && candidate.minZ < o.maxZ - .02 && candidate.maxZ > o.minZ + .02);
      if (!inside || hitsPerson || hitsFurniture) { a.object.position.copy(old); a.object.updateWorldMatrix(true, true); return false; }
      Object.assign(OBSTACLES[current], candidate);
    }
    return true;
  }
  end() { this.active = null; }
}
