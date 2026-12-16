// Reusable Three.js WorldViewport, Studio IBL Environment, Custom Shaders & Procedural PBR Textures
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export class WorldViewport {
  constructor(mountEl, options = {}) {
    this.mountEl = mountEl;
    this.options = {
      fov: 44,
      near: 0.1,
      far: 500,
      cameraPos: [0, 6, 16],
      target: [0, 0, 0],
      minDistance: 2.5,
      maxDistance: 80,
      enablePan: false,
      autoRotate: false,
      autoRotateSpeed: 0.5,
      shadows: true,
      useEnvironment: true,
      envIntensity: 0.78,
      exposure: 1.08,
      ...options,
    };

    this.scene = new THREE.Scene();
    const width = Math.max(mountEl.clientWidth, 300);
    const height = Math.max(mountEl.clientHeight, 300);

    this.camera = new THREE.PerspectiveCamera(
      this.options.fov,
      width / height,
      this.options.near,
      this.options.far
    );
    this.camera.position.set(...this.options.cameraPos);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = this.options.exposure;
    if (this.options.shadows) {
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }

    // Studio Image-Based Lighting (IBL) via RoomEnvironment for silky ceramic, metal & glass reflections
    this._envRT = null;
    if (this.options.useEnvironment) {
      const pmrem = new THREE.PMREMGenerator(this.renderer);
      const room = new RoomEnvironment();
      this._envRT = pmrem.fromScene(room, 0.04);
      this.scene.environment = this._envRT.texture;
      if ('environmentIntensity' in this.scene) {
        this.scene.environmentIntensity = this.options.envIntensity;
      }
      room.dispose();
      pmrem.dispose();
    }

    mountEl.innerHTML = '';
    mountEl.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.enablePan = this.options.enablePan;
    this.controls.minDistance = this.options.minDistance;
    this.controls.maxDistance = this.options.maxDistance;
    this.controls.autoRotate = this.options.autoRotate;
    this.controls.autoRotateSpeed = this.options.autoRotateSpeed;
    this.controls.target.set(...this.options.target);
    this.controls.update();

    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.clickables = [];
    this.onPick = null;
    this.onHover = null;
    this.onUpdate = null;

    this._flyAnim = null;
    this._rafId = null;
    this._clock = new THREE.Clock();
    this._disposed = false;
    this._pointerDownPos = { x: 0, y: 0 };
    this._lastHoverId = null;
    this._bursts = [];

    this._setupEvents();
    this._animate();
  }

  _setupEvents() {
    this._resizeObserver = new ResizeObserver(() => this.resize());
    this._resizeObserver.observe(this.mountEl);

    const dom = this.renderer.domElement;
    this._onPointerDown = (e) => {
      this._pointerDownPos = { x: e.clientX, y: e.clientY };
      this._flyAnim = null; // user takes over smoothly
    };
    this._onPointerUp = (e) => {
      if (!this.onPick || this.clickables.length === 0) return;
      const dx = e.clientX - this._pointerDownPos.x;
      const dy = e.clientY - this._pointerDownPos.y;
      if (Math.hypot(dx, dy) > 6) return; // drag, not click

      const rect = dom.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hits = this.raycaster.intersectObjects(this.clickables, true);
      if (hits.length > 0) {
        let obj = hits[0].object;
        while (obj && !obj.userData?.pickId && obj.parent) {
          obj = obj.parent;
        }
        if (obj?.userData?.pickId) {
          this.spawnClickBurst(hits[0].point);
          this.onPick(obj.userData.pickId, obj, hits[0]);
        }
      }
    };
    this._onPointerMove = (e) => {
      if (this.clickables.length === 0) return;
      const rect = dom.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointer, this.camera);
      const hits = this.raycaster.intersectObjects(this.clickables, true);
      let hitId = null;
      if (hits.length > 0) {
        let obj = hits[0].object;
        while (obj && !obj.userData?.pickId && obj.parent) obj = obj.parent;
        hitId = obj?.userData?.pickId || null;
      }
      dom.style.cursor = hitId ? 'pointer' : 'grab';
      if (this.onHover && hitId !== this._lastHoverId) {
        this._lastHoverId = hitId;
        this.onHover(hitId);
      }
    };

    dom.addEventListener('pointerdown', this._onPointerDown);
    dom.addEventListener('pointerup', this._onPointerUp);
    dom.addEventListener('pointermove', this._onPointerMove);
  }

  resize() {
    if (this._disposed) return;
    const width = Math.max(this.mountEl.clientWidth, 1);
    const height = Math.max(this.mountEl.clientHeight, 1);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  flyTo(posArr, targetArr, duration = 0.85) {
    this._flyAnim = {
      startPos: this.camera.position.clone(),
      endPos: new THREE.Vector3(...posArr),
      startTarget: this.controls.target.clone(),
      endTarget: new THREE.Vector3(...targetArr),
      elapsed: 0,
      duration,
    };
  }

  zoomBy(factor) {
    const offset = this.camera.position.clone().sub(this.controls.target);
    const newLen = THREE.MathUtils.clamp(
      offset.length() * factor,
      this.controls.minDistance,
      this.controls.maxDistance
    );
    offset.setLength(newLen);
    this.camera.position.copy(this.controls.target).add(offset);
  }

  resetView() {
    this.flyTo(this.options.cameraPos, this.options.target, 0.8);
  }

  // Joyful 3D Sparkle Ring + Star Burst right where a kid taps in 3D space!
  spawnClickBurst(worldPos, colorHex = 0xffd166) {
    if (this._disposed || !worldPos) return;
    const grp = new THREE.Group();
    grp.position.copy(worldPos);

    const ringGeo = new THREE.RingGeometry(0.06, 0.12, 28);
    const ringMat = new THREE.MeshBasicMaterial({
      color: colorHex,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.lookAt(this.camera.position);
    grp.add(ring);

    const sparks = [];
    const sparkGeo = new THREE.OctahedronGeometry(0.045, 0);
    const palette = [colorHex, 0x38bdf8, 0xff6b4a, 0xffffff];
    for (let i = 0; i < 10; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: palette[i % palette.length],
        transparent: true,
        opacity: 0.95,
      });
      const m = new THREE.Mesh(sparkGeo, mat);
      const dir = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize();
      grp.add(m);
      sparks.push({ mesh: m, dir, speed: 1.1 + Math.random() * 1.1 });
    }

    this.scene.add(grp);
    this._bursts.push({ grp, ring, ringMat, sparks, age: 0, duration: 0.65 });
  }

  // Project 3D anchor points onto HTML labels with collision-avoidance nudging
  updateLabels(labelLayer, items, selectedId = null, visible = true) {
    if (!labelLayer) return;
    labelLayer.style.display = visible ? 'block' : 'none';
    if (!visible) return;

    const width = this.mountEl.clientWidth;
    const height = this.mountEl.clientHeight;
    const placed = [];

    items.forEach((item) => {
      let el = labelLayer.querySelector(`[data-pin-id="${item.id}"]`);
      if (!el) {
        el = document.createElement('button');
        el.type = 'button';
        el.className = 'pin-label';
        el.dataset.pinId = item.id;
        el.innerHTML = `<span class="pin-dot" style="background:${item.color || '#2589F5'}"></span><span>${item.label}</span>`;
        el.addEventListener('click', (e) => {
          e.stopPropagation();
          item.onClick?.();
        });
        labelLayer.appendChild(el);
      }

      const worldPos = item.getWorldPos();
      const projected = worldPos.clone().project(this.camera);

      // Hide behind camera or far outside frustum
      if (projected.z > 1 || projected.z < -1) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
        return;
      }

      // Optional occlusion check (e.g., far side of globe)
      if (item.isVisible && !item.isVisible(this.camera)) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
        return;
      }

      let x = (projected.x * 0.5 + 0.5) * width;
      let y = (-projected.y * 0.5 + 0.5) * height - (item.offsetY ?? 14);

      if (x < 34 || x > width - 34 || y < 30 || y > height - 88) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
        return;
      }

      // Keep floating 3D pins safely below the top-center instruction pill
      y = Math.max(76, y);

      // Collision avoidance: nudge gently if overlapping an already-placed pin
      for (const prev of placed) {
        if (Math.abs(x - prev.x) < 84 && Math.abs(y - prev.y) < 30) {
          y = prev.y + 32;
        }
      }
      placed.push({ x, y });

      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      el.style.opacity = '1';
      el.style.pointerEvents = 'auto';
      el.classList.toggle('is-selected', selectedId === item.id);
    });
  }

  _animate() {
    if (this._disposed) return;
    this._rafId = requestAnimationFrame(() => this._animate());
    const dt = Math.min(this._clock.getDelta(), 0.05);
    const elapsed = this._clock.elapsedTime;

    if (this._flyAnim) {
      this._flyAnim.elapsed += dt;
      const t = Math.min(this._flyAnim.elapsed / this._flyAnim.duration, 1);
      // Smooth quintic ease-out
      const ease = 1 - Math.pow(1 - t, 4);
      this.camera.position.lerpVectors(this._flyAnim.startPos, this._flyAnim.endPos, ease);
      this.controls.target.lerpVectors(this._flyAnim.startTarget, this._flyAnim.endTarget, ease);
      if (t >= 1) this._flyAnim = null;
    }

    this.controls.update();

    // Update active 3D tap-sparkle bursts
    for (let i = this._bursts.length - 1; i >= 0; i--) {
      const b = this._bursts[i];
      b.age += dt;
      const p = Math.min(1, b.age / b.duration);
      const ease = 1 - Math.pow(1 - p, 3);
      b.ring.scale.setScalar(1 + ease * 4.2);
      b.ring.lookAt(this.camera.position);
      b.ringMat.opacity = (1 - p) * 0.85;
      b.sparks.forEach((s) => {
        s.mesh.position.copy(s.dir).multiplyScalar(ease * 0.72 * s.speed);
        s.mesh.rotation.y += dt * 7;
        s.mesh.scale.setScalar(Math.max(0.01, 1 - p));
        s.mesh.material.opacity = 1 - p;
      });
      if (p >= 1) {
        this.scene.remove(b.grp);
        b.grp.traverse((o) => {
          if (o.geometry) o.geometry.dispose();
          if (o.material) o.material.dispose();
        });
        this._bursts.splice(i, 1);
      }
    }

    if (this.onUpdate) this.onUpdate(dt, elapsed);
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this._disposed = true;
    if (this._rafId) cancelAnimationFrame(this._rafId);
    this._resizeObserver?.disconnect();
    const dom = this.renderer.domElement;
    dom.removeEventListener('pointerdown', this._onPointerDown);
    dom.removeEventListener('pointerup', this._onPointerUp);
    dom.removeEventListener('pointermove', this._onPointerMove);
    this.controls.dispose();
    if (this._envRT) {
      this._envRT.dispose();
      this._envRT = null;
    }
    this.scene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          if (m.map) m.map.dispose();
          if (m.bumpMap) m.bumpMap.dispose();
          if (m.roughnessMap) m.roughnessMap.dispose();
          if (m.alphaMap) m.alphaMap.dispose();
          m.dispose();
        });
      }
    });
    this.renderer.dispose();
  }
}

/* ==========================================================================
   Custom Shaders, Studio Pedestals & Ambient 3D Particles
   ========================================================================== */

// Atmospheric / Holographic Fresnel Rim Glow Sphere
export function createFresnelGlowMesh(radius, colorHex = 0x60a5fa, intensity = 0.85, power = 3.2) {
  const geo = new THREE.SphereGeometry(radius, 48, 48);
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uIntensity: { value: intensity },
      uPower: { value: power },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uIntensity;
      uniform float uPower;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        float fresnel = pow(1.0 - max(0.0, dot(vNormal, vViewDir)), uPower);
        gl_FragColor = vec4(uColor, fresnel * uIntensity);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.FrontSide,
  });
  return new THREE.Mesh(geo, mat);
}

// Soft Contact Shadow Disc (grounds sculptures gracefully with zero hard edges)
export function createContactShadow(radius = 2.0, opacity = 0.24) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 10, 128, 128, 124);
  g.addColorStop(0, `rgba(15, 23, 42, ${opacity})`);
  g.addColorStop(0.55, `rgba(15, 23, 42, ${opacity * 0.42})`);
  g.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(radius * 2, radius * 2),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
  );
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}

// Architectural Museum Turntable Pedestal (Ceramic + Brushed Brass Trim + Contact Shadow)
export function createStudioPedestal(radius = 2.2, options = {}) {
  const {
    topColor = 0xfefcf8,
    rimColor = 0xe8b959,
    dark = false,
    height = 0.24,
  } = options;

  const grp = new THREE.Group();

  const mainMat = new THREE.MeshPhysicalMaterial({
    color: dark ? 0x162238 : topColor,
    roughness: dark ? 0.35 : 0.28,
    metalness: dark ? 0.35 : 0.04,
    clearcoat: 0.55,
    clearcoatRoughness: 0.2,
  });
  const slab = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 1.04, height, 64), mainMat);
  slab.receiveShadow = true;

  const trimMat = new THREE.MeshStandardMaterial({
    color: rimColor,
    metalness: 0.85,
    roughness: 0.22,
  });
  const trimRing = new THREE.Mesh(new THREE.TorusGeometry(radius * 1.005, 0.028, 16, 80), trimMat);
  trimRing.rotation.x = Math.PI / 2;
  trimRing.position.y = height * 0.44;

  const innerRing = new THREE.Mesh(
    new THREE.RingGeometry(radius * 0.78, radius * 0.81, 64),
    new THREE.MeshBasicMaterial({
      color: dark ? 0x38bdf8 : rimColor,
      transparent: true,
      opacity: dark ? 0.32 : 0.35,
      side: THREE.DoubleSide,
    })
  );
  innerRing.rotation.x = -Math.PI / 2;
  innerRing.position.y = height * 0.505;

  const shadow = createContactShadow(radius * 1.25, dark ? 0.35 : 0.18);
  shadow.position.y = -height * 0.51;

  grp.add(slab, trimRing, innerRing, shadow);
  return grp;
}

// Soft Circular Glow Sprite Texture for Stars & Floating Motes
function createSoftGlowSpriteTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.28, 'rgba(255,255,255,0.85)');
  g.addColorStop(0.62, 'rgba(255,255,255,0.22)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Subtle Floating Ambient 3D Light Motes (adds magical museum depth)
export function createAmbientMotes(
  count = 48,
  bounds = { x: 6, y: 4.5, z: 5 },
  colors = ['#38bdf8', '#fbbf24', '#ffffff', '#ff8c6b'],
  size = 0.14
) {
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const cols = new Float32Array(count * 3);
  const palette = colors.map((c) => new THREE.Color(c));

  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * bounds.x * 2;
    positions[i * 3 + 1] = (Math.random() - 0.5) * bounds.y * 2;
    positions[i * 3 + 2] = (Math.random() - 0.5) * bounds.z * 2;
    const c = palette[i % palette.length];
    cols[i * 3] = c.r;
    cols[i * 3 + 1] = c.g;
    cols[i * 3 + 2] = c.b;
  }

  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));

  const mat = new THREE.PointsMaterial({
    size,
    map: createSoftGlowSpriteTexture(),
    vertexColors: true,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const pts = new THREE.Points(geo, mat);
  pts.userData.isMotes = true;
  return pts;
}

// Curved 3D Bezier Energy / Orbital Tube Connector
export function createCurvedTube(p1, p2, radius = 0.02, lift = 0.35, colorHex = 0x38bdf8, opacity = 0.65) {
  const v1 = p1 instanceof THREE.Vector3 ? p1.clone() : new THREE.Vector3(...p1);
  const v2 = p2 instanceof THREE.Vector3 ? p2.clone() : new THREE.Vector3(...p2);
  const mid = v1.clone().add(v2).multiplyScalar(0.5);
  mid.y += lift;
  const curve = new THREE.QuadraticBezierCurve3(v1, mid, v2);
  const geo = new THREE.TubeGeometry(curve, 24, radius, 8, false);
  const mat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.35,
    roughness: 0.25,
    transparent: true,
    opacity,
  });
  return { mesh: new THREE.Mesh(geo, mat), curve, mat };
}

/* ==========================================================================
   Procedural Canvas PBR Texture Generators (Zero external URLs, always crisp)
   ========================================================================== */

export function createPlanetTexture(palette, style = 'banded') {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Rich base gradient
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  palette.forEach((col, i) => grad.addColorStop(i / Math.max(palette.length - 1, 1), col));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (style === 'banded') {
    for (let i = 0; i < 42; i++) {
      const y = (i / 42) * canvas.height;
      const h = 6 + (i % 5) * 7;
      ctx.fillStyle =
        i % 3 === 0
          ? 'rgba(255,255,255,0.16)'
          : i % 3 === 1
            ? 'rgba(70,35,12,0.12)'
            : 'rgba(255,235,200,0.11)';
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= canvas.width; x += 24) {
        ctx.lineTo(x, y + Math.sin(x * 0.018 + i * 1.1) * 7 + Math.cos(x * 0.045 - i) * 3);
      }
      ctx.lineTo(canvas.width, y + h);
      ctx.lineTo(0, y + h);
      ctx.closePath();
      ctx.fill();
    }
    // Jupiter Great Red Spot + swirling cream collar
    if (palette[0] === '#d8a56f') {
      ctx.save();
      const spotG = ctx.createRadialGradient(620, 304, 8, 620, 304, 68);
      spotG.addColorStop(0, 'rgba(220, 78, 42, 0.95)');
      spotG.addColorStop(0.55, 'rgba(196, 86, 54, 0.85)');
      spotG.addColorStop(0.82, 'rgba(255, 224, 188, 0.6)');
      spotG.addColorStop(1, 'rgba(255, 224, 188, 0)');
      ctx.fillStyle = spotG;
      ctx.beginPath();
      ctx.ellipse(620, 304, 70, 38, -0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (style === 'cratered') {
    let seed = 42;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 110; i++) {
      const x = rand() * canvas.width;
      const y = rand() * canvas.height;
      const r = 5 + rand() * 26;
      const cg = ctx.createRadialGradient(x - r * 0.2, y - r * 0.2, r * 0.1, x, y, r);
      cg.addColorStop(0, 'rgba(0,0,0,0.22)');
      cg.addColorStop(0.8, 'rgba(0,0,0,0.08)');
      cg.addColorStop(0.92, 'rgba(255,255,255,0.22)');
      cg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (style === 'mars') {
    for (let i = 0; i < 36; i++) {
      const x = (i * 113) % canvas.width;
      const y = 70 + ((i * 67) % 370);
      const rg = ctx.createRadialGradient(x, y, 4, x, y, 48 + (i % 4) * 20);
      rg.addColorStop(0, i % 2 === 0 ? 'rgba(115, 34, 16, 0.34)' : 'rgba(244, 152, 98, 0.25)');
      rg.addColorStop(1, 'rgba(130, 42, 18, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.ellipse(x, y, 70, 32, i * 0.35, 0, Math.PI * 2);
      ctx.fill();
    }
    // Polar ice caps with feathered edges
    const north = ctx.createLinearGradient(0, 0, 0, 46);
    north.addColorStop(0, 'rgba(255,252,248,0.95)');
    north.addColorStop(0.6, 'rgba(255,250,245,0.75)');
    north.addColorStop(1, 'rgba(255,250,245,0)');
    ctx.fillStyle = north;
    ctx.fillRect(0, 0, canvas.width, 46);

    const south = ctx.createLinearGradient(0, canvas.height, 0, canvas.height - 46);
    south.addColorStop(0, 'rgba(255,252,248,0.95)');
    south.addColorStop(0.6, 'rgba(255,250,245,0.75)');
    south.addColorStop(1, 'rgba(255,250,245,0)');
    ctx.fillStyle = south;
    ctx.fillRect(0, canvas.height - 46, canvas.width, 46);
  } else if (style === 'sun') {
    for (let i = 0; i < 240; i++) {
      const x = (i * 137) % canvas.width;
      const y = (i * 83) % canvas.height;
      const r = 14 + (i % 34);
      const rg = ctx.createRadialGradient(x, y, 2, x, y, r);
      rg.addColorStop(0, i % 4 === 0 ? 'rgba(255, 255, 235, 0.72)' : 'rgba(255, 230, 120, 0.45)');
      rg.addColorStop(0.6, 'rgba(255, 145, 25, 0.2)');
      rg.addColorStop(1, 'rgba(255, 90, 10, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

// Procedural Multi-Band Saturn Ring Texture with Cassini Division & Icy Ringlets
export function createSaturnRingTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 512, 64);

  for (let x = 0; x < 512; x++) {
    const t = x / 512; // 0 = inner edge, 1 = outer edge
    let alpha = 0;
    let color = [244, 220, 174];

    if (t > 0.04 && t < 0.24) {
      // C Ring (delicate translucent inner crepe ring)
      alpha = 0.25 + Math.sin(t * 140) * 0.08;
      color = [212, 192, 162];
    } else if (t >= 0.24 && t < 0.62) {
      // B Ring (bright dense icy golden bands)
      alpha = 0.78 + Math.sin(t * 210) * 0.14 + Math.cos(t * 95) * 0.06;
      color = [248, 226, 178];
    } else if (t >= 0.62 && t < 0.69) {
      // Cassini Division (famous dark gap!)
      alpha = 0.06;
      color = [140, 125, 105];
    } else if (t >= 0.69 && t < 0.94) {
      // A Ring (luminous cream ring with Encke gap)
      const encke = t > 0.855 && t < 0.872 ? 0.15 : 1;
      alpha = (0.58 + Math.sin(t * 180) * 0.12) * encke;
      color = [234, 214, 178];
    } else if (t >= 0.95 && t < 0.98) {
      // Narrow F Ring
      alpha = 0.42;
      color = [255, 245, 224];
    }

    ctx.fillStyle = `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${THREE.MathUtils.clamp(alpha, 0, 0.96)})`;
    ctx.fillRect(x, 0, 1, 64);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Helper to map radial RingGeometry UVs cleanly from inner radius (u=0) to outer radius (u=1)
export function createRadialRingGeometry(innerR, outerR, segments = 96) {
  const geo = new THREE.RingGeometry(innerR, outerR, segments, 1);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const v3 = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v3.fromBufferAttribute(pos, i);
    const r = v3.length();
    const u = (r - innerR) / (outerR - innerR);
    uv.setXY(i, u, 0.5);
  }
  return geo;
}

// Shared Continent Polygons for Earth Albedo + Bump + Roughness Maps
const EARTH_CONTINENTS = [
  {
    pts: [
      [-165, 65], [-130, 70], [-90, 68], [-62, 52], [-75, 35], [-82, 24],
      [-98, 22], [-105, 18], [-116, 32], [-126, 48], [-148, 60],
    ],
    fill: '#4bb668',
    highland: '#74c67a',
  },
  { pts: [[-52, 78], [-22, 80], [-25, 62], [-45, 60]], fill: '#eef6fc', highland: '#ffffff' },
  {
    pts: [
      [-80, 10], [-60, 8], [-35, -6], [-40, -23], [-58, -38],
      [-68, -54], [-74, -44], [-72, -18], [-81, -4],
    ],
    fill: '#3ba95a',
    highland: '#69c275',
  },
  {
    pts: [
      [-10, 38], [0, 44], [6, 54], [18, 68], [42, 68], [48, 52],
      [35, 42], [22, 38], [10, 44], [-5, 36],
    ],
    fill: '#5dc06e',
    highland: '#86d185',
  },
  {
    pts: [
      [-16, 32], [10, 36], [34, 30], [50, 11], [41, -10], [32, -28],
      [18, -34], [12, -16], [8, 4], [-16, 14],
    ],
    fill: '#50b564',
    desert: 'rgba(232, 202, 130, 0.78)',
  },
  {
    pts: [
      [42, 68], [85, 72], [140, 68], [162, 58], [142, 42], [124, 30],
      [108, 12], [98, 16], [80, 8], [68, 24], [54, 24], [38, 36], [48, 52],
    ],
    fill: '#54b768',
    desert: 'rgba(222, 198, 138, 0.5)',
  },
  { pts: [[130, 32], [142, 43], [145, 38], [134, 30]], fill: '#63bf6f' },
  {
    pts: [[114, -22], [134, -12], [152, -26], [146, -38], [130, -34], [115, -34]],
    fill: '#dca35a',
    highland: '#e8b975',
  },
];

function traceSmoothContinent(ctx, points, w, h) {
  const mapped = points.map(([lon, lat]) => [((lon + 180) / 360) * w, ((90 - lat) / 180) * h]);
  ctx.beginPath();
  for (let i = 0; i < mapped.length; i++) {
    const curr = mapped[i];
    const next = mapped[(i + 1) % mapped.length];
    const midX = (curr[0] + next[0]) * 0.5;
    const midY = (curr[1] + next[1]) * 0.5;
    if (i === 0) {
      const prev = mapped[mapped.length - 1];
      ctx.moveTo((prev[0] + curr[0]) * 0.5, (prev[1] + curr[1]) * 0.5);
    }
    ctx.quadraticCurveTo(curr[0], curr[1], midX, midY);
  }
  ctx.closePath();
}

export function createEarthTexture() {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Rich bathymetric ocean gradient
  const ocean = ctx.createLinearGradient(0, 0, 0, h);
  ocean.addColorStop(0, '#3b9be8');
  ocean.addColorStop(0.22, '#2282dc');
  ocean.addColorStop(0.5, '#176dc7');
  ocean.addColorStop(0.78, '#2282dc');
  ocean.addColorStop(1, '#3996e3');
  ctx.fillStyle = ocean;
  ctx.fillRect(0, 0, w, h);

  // Subtle turquoise shallow-water bathymetry glow around coastlines
  EARTH_CONTINENTS.forEach((c) => {
    traceSmoothContinent(ctx, c.pts, w, h);
    ctx.strokeStyle = 'rgba(86, 204, 242, 0.34)';
    ctx.lineWidth = 14;
    ctx.stroke();
  });

  // Soft ocean shimmer currents
  ctx.strokeStyle = 'rgba(255,255,255,0.05)';
  ctx.lineWidth = 2.5;
  for (let y = 36; y < h - 32; y += 30) {
    ctx.beginPath();
    for (let x = 0; x <= w; x += 28) {
      ctx.lineTo(x, y + Math.sin(x * 0.02 + y) * 5);
    }
    ctx.stroke();
  }

  // Sculpted organic continents with sandy coastal rim & warm interior relief
  EARTH_CONTINENTS.forEach((c) => {
    traceSmoothContinent(ctx, c.pts, w, h);
    ctx.fillStyle = c.fill;
    ctx.fill();
    ctx.strokeStyle = '#d4edc0';
    ctx.lineWidth = 3;
    ctx.stroke();

    if (c.desert) {
      ctx.save();
      ctx.clip();
      const dg = ctx.createLinearGradient(0, 130, 0, 250);
      dg.addColorStop(0, 'rgba(232, 202, 130, 0)');
      dg.addColorStop(0.45, c.desert);
      dg.addColorStop(1, 'rgba(232, 202, 130, 0)');
      ctx.fillStyle = dg;
      ctx.fillRect(0, 125, w, 135);
      ctx.restore();
    }
  });

  // Polar ice shelves with soft feathered edges
  const northIce = ctx.createLinearGradient(0, 0, 0, 42);
  northIce.addColorStop(0, '#ffffff');
  northIce.addColorStop(0.62, '#eef7fd');
  northIce.addColorStop(1, 'rgba(238,247,253,0)');
  ctx.fillStyle = northIce;
  ctx.fillRect(0, 0, w, 42);

  const southIce = ctx.createLinearGradient(0, h, 0, h - 46);
  southIce.addColorStop(0, '#ffffff');
  southIce.addColorStop(0.62, '#eef7fd');
  southIce.addColorStop(1, 'rgba(238,247,253,0)');
  ctx.fillStyle = southIce;
  ctx.fillRect(0, h - 46, w, 46);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Matching Roughness Map for Earth: Sparkling Glossy Oceans + Tactile Matte Continents!
export function createEarthRoughnessTexture() {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Oceans = smooth glossy (darker = lower roughness ~0.28)
  ctx.fillStyle = '#484848';
  ctx.fillRect(0, 0, w, h);

  // Continents = matte tactile relief (lighter = higher roughness ~0.82)
  EARTH_CONTINENTS.forEach((c) => {
    traceSmoothContinent(ctx, c.pts, w, h);
    ctx.fillStyle = '#d4d4d4';
    ctx.fill();
  });

  // Ice caps slightly glossy-matte
  ctx.fillStyle = '#b0b0b0';
  ctx.fillRect(0, 0, w, 18);
  ctx.fillRect(0, h - 20, w, 20);

  return new THREE.CanvasTexture(canvas);
}

export function createCloudTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 1024, 512);

  for (let i = 0; i < 68; i++) {
    const x = (i * 151) % 1024;
    const y = 48 + ((i * 79) % 416);
    const rx = 34 + (i % 5) * 20;
    const ry = 12 + (i % 3) * 8;
    const rg = ctx.createRadialGradient(x, y, 3, x, y, rx);
    rg.addColorStop(0, 'rgba(255,255,255,0.78)');
    rg.addColorStop(0.55, 'rgba(255,255,255,0.34)');
    rg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, (i % 7 - 3) * 0.08, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createWoodTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Warm Scandinavian maple/birch base gradient
  const base = ctx.createLinearGradient(0, 0, 512, 512);
  base.addColorStop(0, '#ecd2ae');
  base.addColorStop(0.5, '#e2c195');
  base.addColorStop(1, '#d8b484');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);

  // Organic flowing wood grain fibers
  for (let y = 0; y < 512; y += 3) {
    const alpha = 0.035 + Math.abs(Math.sin(y * 0.055)) * 0.045;
    ctx.strokeStyle = `rgba(138, 86, 40, ${alpha})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let x = 0; x <= 512; x += 24) {
      const wave = Math.sin(x * 0.015 + y * 0.03) * 5 + Math.cos(x * 0.008 - y * 0.02) * 3;
      if (x === 0) ctx.moveTo(x, y + wave);
      else ctx.lineTo(x, y + wave);
    }
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function createStarfield(count = 1800, radius = 145) {
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const tints = [
    new THREE.Color('#ffffff'),
    new THREE.Color('#dbeafe'),
    new THREE.Color('#fef3c7'),
    new THREE.Color('#fed7aa'),
    new THREE.Color('#bae6fd'),
  ];

  for (let i = 0; i < count; i++) {
    const u = Math.random();
    const v = Math.random();
    const theta = 2 * Math.PI * u;
    const phi = Math.acos(2 * v - 1);
    const r = radius * (0.72 + Math.random() * 0.48);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);

    const brightness = 0.65 + Math.random() * 0.35;
    const c = tints[i % tints.length];
    colors[i * 3] = c.r * brightness;
    colors[i * 3 + 1] = c.g * brightness;
    colors[i * 3 + 2] = c.b * brightness;
  }

  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.PointsMaterial({
    size: 1.35,
    map: createSoftGlowSpriteTexture(),
    vertexColors: true,
    transparent: true,
    opacity: 0.94,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  return new THREE.Points(geo, mat);
}

// Convert latitude/longitude (degrees) to 3D point on a sphere of radius R
export function latLonToVector3(lat, lon, radius = 1) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  const x = -radius * Math.sin(phi) * Math.cos(theta);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}
