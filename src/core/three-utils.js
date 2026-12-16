// Reusable Three.js WorldViewport & Procedural Canvas PBR Texture Generators
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export class WorldViewport {
  constructor(mountEl, options = {}) {
    this.mountEl = mountEl;
    this.options = {
      fov: 45,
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
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    if (this.options.shadows) {
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }

    mountEl.innerHTML = '';
    mountEl.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.065;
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
    this.onUpdate = null;

    this._flyAnim = null;
    this._rafId = null;
    this._clock = new THREE.Clock();
    this._disposed = false;
    this._pointerDownPos = { x: 0, y: 0 };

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
      dom.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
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
      // Cubic ease-out
      const ease = 1 - Math.pow(1 - t, 3);
      this.camera.position.lerpVectors(this._flyAnim.startPos, this._flyAnim.endPos, ease);
      this.controls.target.lerpVectors(this._flyAnim.startTarget, this._flyAnim.endTarget, ease);
      if (t >= 1) this._flyAnim = null;
    }

    this.controls.update();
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
    this.scene.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          if (m.map) m.map.dispose();
          m.dispose();
        });
      }
    });
    this.renderer.dispose();
  }
}

/* ==========================================================================
   Procedural Canvas PBR Texture Generators (Zero external URLs, always crisp)
   ========================================================================== */

export function createPlanetTexture(palette, style = 'banded') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Base gradient
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  palette.forEach((col, i) => grad.addColorStop(i / Math.max(palette.length - 1, 1), col));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (style === 'banded') {
    for (let i = 0; i < 28; i++) {
      const y = (i / 28) * canvas.height;
      const h = 4 + (i % 5) * 4;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.14)' : 'rgba(60,30,10,0.11)';
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= canvas.width; x += 32) {
        ctx.lineTo(x, y + Math.sin(x * 0.03 + i) * 4);
      }
      ctx.lineTo(canvas.width, y + h);
      ctx.lineTo(0, y + h);
      ctx.closePath();
      ctx.fill();
    }
    // Great Red Spot option if Jupiter-like
    if (palette[0] === '#d8a56f') {
      ctx.fillStyle = 'rgba(205, 86, 52, 0.85)';
      ctx.beginPath();
      ctx.ellipse(310, 152, 34, 19, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 220, 185, 0.5)';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  } else if (style === 'cratered') {
    let seed = 42;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 65; i++) {
      const x = rand() * canvas.width;
      const y = rand() * canvas.height;
      const r = 3 + rand() * 14;
      ctx.fillStyle = 'rgba(0,0,0,0.14)';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  } else if (style === 'mars') {
    ctx.fillStyle = 'rgba(130, 42, 18, 0.25)';
    for (let i = 0; i < 20; i++) {
      ctx.beginPath();
      ctx.ellipse((i * 73) % 512, 45 + ((i * 37) % 165), 35, 16, i * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    // Ice caps
    ctx.fillStyle = 'rgba(255, 250, 245, 0.85)';
    ctx.fillRect(0, 0, canvas.width, 16);
    ctx.fillRect(0, canvas.height - 16, canvas.width, 16);
  } else if (style === 'sun') {
    for (let i = 0; i < 120; i++) {
      const x = (i * 97) % 512;
      const y = (i * 53) % 256;
      const r = 8 + (i % 18);
      const rg = ctx.createRadialGradient(x, y, 1, x, y, r);
      rg.addColorStop(0, 'rgba(255, 252, 210, 0.55)');
      rg.addColorStop(1, 'rgba(255, 130, 20, 0)');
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

export function createEarthTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Rich ocean gradient
  const ocean = ctx.createLinearGradient(0, 0, 0, 512);
  ocean.addColorStop(0, '#388fe0');
  ocean.addColorStop(0.5, '#1e78d4');
  ocean.addColorStop(1, '#2f86db');
  ctx.fillStyle = ocean;
  ctx.fillRect(0, 0, 1024, 512);

  // Subtle ocean currents
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 3;
  for (let y = 40; y < 480; y += 36) {
    ctx.beginPath();
    for (let x = 0; x <= 1024; x += 32) {
      ctx.lineTo(x, y + Math.sin(x * 0.02 + y) * 6);
    }
    ctx.stroke();
  }

  // Stylized accurate-placement continents (Equirectangular: lon -180..180 -> x 0..1024, lat 90..-90 -> y 0..512)
  const drawBlob = (points, fill, desertFill = null) => {
    ctx.beginPath();
    points.forEach(([lon, lat], idx) => {
      const x = ((lon + 180) / 360) * 1024;
      const y = ((90 - lat) / 180) * 512;
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = '#c8e6a8';
    ctx.lineWidth = 3;
    ctx.stroke();

    if (desertFill) {
      ctx.save();
      ctx.clip();
      ctx.fillStyle = desertFill;
      ctx.fillRect(0, 145, 1024, 95);
      ctx.restore();
    }
  };

  // North America
  drawBlob(
    [
      [-165, 65], [-130, 70], [-90, 68], [-62, 52], [-75, 35], [-82, 24],
      [-98, 22], [-105, 18], [-116, 32], [-126, 48], [-148, 60],
    ],
    '#52b86a'
  );
  // Greenland
  drawBlob([[-52, 78], [-22, 80], [-25, 62], [-45, 60]], '#eef6fb');
  // South America
  drawBlob(
    [
      [-80, 10], [-60, 8], [-35, -6], [-40, -23], [-58, -38],
      [-68, -54], [-74, -44], [-72, -18], [-81, -4],
    ],
    '#41ad5c'
  );
  // Europe
  drawBlob(
    [
      [-10, 38], [0, 44], [6, 54], [18, 68], [42, 68], [48, 52],
      [35, 42], [22, 38], [10, 44], [-5, 36],
    ],
    '#63bf6f'
  );
  // Africa
  drawBlob(
    [
      [-16, 32], [10, 36], [34, 30], [50, 11], [41, -10], [32, -28],
      [18, -34], [12, -16], [8, 4], [-16, 14],
    ],
    '#57b665',
    'rgba(227, 198, 128, 0.72)'
  );
  // Asia
  drawBlob(
    [
      [42, 68], [85, 72], [140, 68], [162, 58], [142, 42], [124, 30],
      [108, 12], [98, 16], [80, 8], [68, 24], [54, 24], [38, 36], [48, 52],
    ],
    '#5ab868',
    'rgba(218, 196, 134, 0.45)'
  );
  // Japan
  drawBlob([[130, 32], [142, 43], [145, 38], [134, 30]], '#63bf6f');
  // Australia
  drawBlob(
    [[114, -22], [134, -12], [152, -26], [146, -38], [130, -34], [115, -34]],
    '#d9a45b'
  );
  // Polar ice caps
  ctx.fillStyle = '#f4f9fd';
  ctx.fillRect(0, 0, 1024, 28);
  ctx.fillRect(0, 480, 1024, 32);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCloudTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 512, 256);

  for (let i = 0; i < 42; i++) {
    const x = (i * 89) % 512;
    const y = 30 + ((i * 47) % 196);
    const rx = 18 + (i % 5) * 10;
    const ry = 7 + (i % 3) * 4;
    const rg = ctx.createRadialGradient(x, y, 2, x, y, rx);
    rg.addColorStop(0, 'rgba(255,255,255,0.68)');
    rg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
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
  ctx.fillStyle = '#e6caa3';
  ctx.fillRect(0, 0, 512, 512);

  for (let y = 0; y < 512; y += 4) {
    const alpha = 0.04 + Math.sin(y * 0.07) * 0.03;
    ctx.fillStyle = `rgba(150, 96, 48, ${Math.max(0.01, alpha)})`;
    ctx.fillRect(0, y, 512, 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function createStarfield(count = 1400, radius = 140) {
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const tints = [
    new THREE.Color('#ffffff'),
    new THREE.Color('#dbeafe'),
    new THREE.Color('#fef3c7'),
    new THREE.Color('#fed7aa'),
  ];

  for (let i = 0; i < count; i++) {
    const u = Math.random();
    const v = Math.random();
    const theta = 2 * Math.PI * u;
    const phi = Math.acos(2 * v - 1);
    const r = radius * (0.75 + Math.random() * 0.45);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);

    const c = tints[i % tints.length];
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const mat = new THREE.PointsMaterial({
    size: 0.75,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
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
