import * as T from 'three';

// Fabric coordinates follow the sheet over a rounded mattress edge and down
// its sides. One continuous UV surface keeps the print the same size throughout.
export function quiltGeometry() {
  const geometry = new T.PlaneGeometry(2.56, 3.79, 64, 88);
  const position = geometry.attributes.position;
  const bend = (distance, edge, radius) => {
    const extra = Math.max(0, distance - edge), arc = Math.PI * radius / 2;
    if (!extra) return { across: distance, drop: 0 };
    if (extra < arc) return { across: edge + Math.sin(extra / radius) * radius, drop: radius * (1 - Math.cos(extra / radius)) };
    return { across: edge + radius, drop: radius + extra - arc };
  };
  for (let i = 0; i < position.count; i++) {
    const fabricX = position.getX(i), fabricZ = .215 - position.getY(i);
    const side = bend(Math.abs(fabricX), .87, .09), foot = bend(Math.max(0, fabricZ), 1.66, .11);
    const hanging = Math.min(1, (side.drop + foot.drop) * 5);
    const ripple = (Math.sin(fabricZ * 6 + fabricX * 3) * .006 + Math.sin(fabricX * 9 - fabricZ * 2) * .004) * (1 - hanging * .6);
    const corner = Math.min(side.drop, foot.drop);
    const x = Math.sign(fabricX) * (side.across + Math.sin(fabricZ * 17) * side.drop * .035);
    const z = fabricZ < 0 ? fabricZ : foot.across + Math.sin(fabricX * 19) * foot.drop * .035;
    const y = .755 - Math.max(side.drop, foot.drop) - corner * .24 + ripple;
    position.setXYZ(i, x, y, z);
  }
  geometry.computeVertexNormals();
  return geometry;
}
