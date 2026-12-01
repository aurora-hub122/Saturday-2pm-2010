import * as T from 'three';

function owner(object) {
  for (let current = object; current; current = current.parent) if (current.userData.interaction) return current.userData.interaction.id;
  return null;
}

// Render the actual meshes into an ID mask, with the rest of the room retaining
// depth. The soft edge is sampled from that mask, never from a bounding shape.
export class ObjectContours {
  constructor(scene, interactives) {
    this.scene = scene; this.entries = []; this.hidden = [];
    this.codes = new Map([...interactives.keys()].map((id, i) => [id, (i + 1) / 32]));
    this.black = new T.MeshBasicMaterial({ color: '#000000', toneMapped: false });
    this.materials = new Map([...this.codes].map(([id, code]) => [id, new T.MeshBasicMaterial({ color: new T.Color().setRGB(code, 0, 0), toneMapped: false })]));
    scene.traverse(object => {
      if (object.isMesh) this.entries.push({ object, mask: this.materials.get(owner(object)) || this.black });
      if (object.isPoints) this.hidden.push(object);
    });
    this.mask = new T.WebGLRenderTarget(1, 1, { minFilter: T.NearestFilter, magFilter: T.NearestFilter, depthBuffer: true, stencilBuffer: false });
    this.mask.texture.name = 'interactive-object-silhouettes';
    this.blackBackground = new T.Color('#000000');
    this.overlayScene = new T.Scene(); this.overlayCamera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.overlayMaterial = new T.ShaderMaterial({
      transparent: true, depthTest: false, depthWrite: false, toneMapped: false,
      uniforms: { mask: { value: this.mask.texture }, pixel: { value: new T.Vector2(1, 1) }, uActiveId: { value: 0 } },
      vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
      fragmentShader: `
        uniform sampler2D mask;
        uniform vec2 pixel;
        uniform float uActiveId;
        varying vec2 vUv;
        float edgeAt(vec2 offset, float center) {
          float id = texture2D(mask, vUv + offset * pixel).r;
          float different = step(0.012, abs(id - center)) * step(0.01, id);
          float focused = (1.0 - step(0.012, abs(id - uActiveId))) * step(0.01, uActiveId);
          return different * mix(1.0, 1.65, focused);
        }
        void main() {
          float center = texture2D(mask, vUv).r;
          float nearEdge = 0.0, softEdge = 0.0;
          for (int i = 0; i < 12; i++) {
            float angle = float(i) * 0.523598776;
            vec2 dir = vec2(cos(angle), sin(angle));
            nearEdge += edgeAt(dir * 1.35, center);
            softEdge += edgeAt(dir * 3.4, center);
          }
          nearEdge /= 12.0; softEdge /= 12.0;
          float alpha = clamp(nearEdge * 0.55 + softEdge * 0.24, 0.0, 0.58);
          if (alpha < 0.002) discard;
          gl_FragColor = vec4(mix(vec3(1.0, 0.82, 0.89), vec3(1.0, 0.95, 0.88), clamp(nearEdge * 2.0, 0.0, 1.0)), alpha);
        }`,
    });
    this.quad = new T.Mesh(new T.PlaneGeometry(2, 2), this.overlayMaterial); this.quad.frustumCulled = false; this.overlayScene.add(this.quad);
    this.lastWidth = 0; this.lastHeight = 0;
  }
  render(renderer, camera, activeId) {
    const width = innerWidth, height = innerHeight;
    if (width !== this.lastWidth || height !== this.lastHeight) {
      const scale = Math.min(1, 1400 / Math.max(width, height));
      this.mask.setSize(Math.ceil(width * scale), Math.ceil(height * scale));
      this.overlayMaterial.uniforms.pixel.value.set(1 / width, 1 / height);
      this.lastWidth = width; this.lastHeight = height;
    }
    const previousTarget = renderer.getRenderTarget(), autoClear = renderer.autoClear, shadows = renderer.shadowMap.enabled;
    const background = this.scene.background, fog = this.scene.fog;
    try {
      for (const entry of this.entries) { entry.original = entry.object.material; entry.object.material = entry.mask; }
      for (const object of this.hidden) { object.userData.contourVisible = object.visible; object.visible = false; }
      this.scene.background = this.blackBackground; this.scene.fog = null;
      renderer.shadowMap.enabled = false; renderer.autoClear = true;
      renderer.setRenderTarget(this.mask); renderer.render(this.scene, camera);
    } finally {
      for (const entry of this.entries) entry.object.material = entry.original;
      for (const object of this.hidden) object.visible = object.userData.contourVisible;
      this.scene.background = background; this.scene.fog = fog;
      renderer.shadowMap.enabled = shadows; renderer.autoClear = autoClear; renderer.setRenderTarget(previousTarget);
    }
    this.overlayMaterial.uniforms.uActiveId.value = this.codes.get(activeId) || 0;
    renderer.autoClear = false;
    try { renderer.render(this.overlayScene, this.overlayCamera); }
    finally { renderer.autoClear = autoClear; }
  }
  diagnostics() { return { ids: [...this.codes.keys()], maskWidth: this.mask.width, maskHeight: this.mask.height, source: 'visible-mesh-silhouettes', radius: 3.4 }; }
}
