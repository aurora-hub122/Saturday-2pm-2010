export const ROOM = { minX: -3.64, maxX: 3.64, minZ: -3.54, maxZ: 3.54 };
export const RADIUS = .19;
// Axis-aligned furniture footprints. Shared by walking, click navigation and the tests.
export const OBSTACLES = [
  { minX: -3.5, maxX: -1.53, minZ: -3.43, maxZ: .3 }, // bed
  { minX: 1.84, maxX: 3.58, minZ: -3.49, maxZ: -2.7 }, // tall shelves
  { minX: 2.65, maxX: 3.65, minZ: -1.9, maxZ: .9 }, // TV console
  { minX: 2.76, maxX: 3.65, minZ: 1.55, maxZ: 3.35 }, // wardrobe
  { minX: -3.5, maxX: -1.15, minZ: 2.53, maxZ: 3.5 }, // desk
  { minX: -.73, maxX: .57, minZ: -.25, maxZ: 1.13 }, // inflatable chair
  { minX: -3.5, maxX: -2.55, minZ: .65, maxZ: 1.5 }, // bedside table
  { minX: -1.67, maxX: -1.02, minZ: .32, maxZ: .78 }, // day bag leaning against bed
  { minX: -2.71, maxX: -1.75, minZ: 1.46, maxZ: 2.42 }, // swivel chair and caster base
];

export function canWalk(x, z, radius = RADIUS) {
  if (x < ROOM.minX + radius || x > ROOM.maxX - radius || z < ROOM.minZ + radius || z > ROOM.maxZ - radius) return false;
  return !OBSTACLES.some(o => x > o.minX - radius && x < o.maxX + radius && z > o.minZ - radius && z < o.maxZ + radius);
}

export function moveWithCollision(position, dx, dz) {
  const next = { x: position.x, z: position.z };
  const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / .08));
  for (let i = 0; i < steps; i++) {
    if (canWalk(next.x + dx / steps, next.z)) next.x += dx / steps;
    if (canWalk(next.x, next.z + dz / steps)) next.z += dz / steps;
  }
  return next;
}

export function segmentClear(a, b) {
  const count = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / .08));
  for (let i = 0; i <= count; i++) if (!canWalk(a.x + (b.x - a.x) * i / count, a.z + (b.z - a.z) * i / count)) return false;
  return true;
}

export function findPath(start, end) {
  if (!canWalk(end.x, end.z)) return null;
  if (segmentClear(start, end)) return [end];
  const step = .2, n = 35, base = -3.4;
  const point = (x, z) => ({ x: base + x * step, z: base + z * step });
  const index = p => [Math.max(0, Math.min(n - 1, Math.round((p.x - base) / step))), Math.max(0, Math.min(n - 1, Math.round((p.z - base) / step)))];
  const nearestVisible = p => {
    const [cx, cz] = index(p); let best = null, bestD = Infinity;
    for (let x = Math.max(0, cx - 3); x <= Math.min(n - 1, cx + 3); x++) for (let z = Math.max(0, cz - 3); z <= Math.min(n - 1, cz + 3); z++) {
      const v = point(x, z), d = Math.hypot(v.x - p.x, v.z - p.z);
      if (d < bestD && segmentClear(p, v)) { best = [x, z]; bestD = d; }
    }
    return best;
  };
  const s = nearestVisible(start), e = nearestVisible(end);
  if (!s || !e) return null;
  const key = (x, z) => z * n + x;
  const queue = [s], visited = new Map([[key(...s), null]]);
  for (let i = 0; i < queue.length; i++) {
    const [x, z] = queue[i]; if (x === e[0] && z === e[1]) break;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, nz = z + dz, k = key(nx, nz);
      if (nx < 0 || nz < 0 || nx >= n || nz >= n || visited.has(k) || !canWalk(...Object.values(point(nx, nz)))) continue;
      visited.set(k, [x, z]); queue.push([nx, nz]);
    }
  }
  if (!visited.has(key(...e))) return null;
  const raw = [end]; let cursor = e;
  while (cursor) { raw.push(point(...cursor)); cursor = visited.get(key(...cursor)); }
  raw.push(start); raw.reverse();
  const path = []; let last = 0;
  while (last < raw.length - 1) {
    let farthest = last + 1;
    for (let i = last + 2; i < raw.length; i++) if (segmentClear(raw[last], raw[i])) farthest = i;
    path.push(raw[farthest]); last = farthest;
  }
  return path;
}
