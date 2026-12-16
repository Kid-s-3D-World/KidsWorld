// World 6: Physics & Maths Playground (3D Horseshoe Magnet Lab + 3D Place-Value Building Blocks + Quiz)
import * as THREE from 'three';
import { state, recordDiscovery, awardQuizStar } from '../core/state.js';
import { playChime } from '../core/speech.js';
import { t } from '../data/i18n.js';
import {
  WorldViewport,
  createWoodTexture,
  createContactShadow,
  createAmbientMotes,
} from '../core/three-utils.js';
import { createStudioShell, renderInspectorCard, renderQuizDrawer } from '../components/StudioLayout.js';

const MAGNET_ITEMS = [
  {
    id: 'nail',
    name: 'Iron Nail',
    magnetic: true,
    color: '#94a3b8',
    pos: [-2.4, -0.82, -1.2],
    reason: 'Iron is one of the strongest magnetic metals—the magnet pulls it right off the table!',
  },
  {
    id: 'key',
    name: 'Steel Key',
    magnetic: true,
    color: '#cbd5e1',
    pos: [-0.8, -0.82, -1.4],
    reason: 'Steel is made mostly of iron, so the magnet attracts this key strongly!',
  },
  {
    id: 'paperclip',
    name: 'Paperclip',
    magnetic: true,
    color: '#60a5fa',
    pos: [0.85, -0.82, -1.3],
    reason: 'Lightweight steel paperclips leap right up onto the magnet poles!',
  },
  {
    id: 'compass',
    name: 'Compass',
    magnetic: true,
    color: '#f5a623',
    pos: [2.4, -0.82, -1.1],
    reason: 'A compass needle is itself a tiny magnet—it spins and pulls toward our horseshoe magnet!',
  },
  {
    id: 'apple',
    name: 'Red Apple',
    magnetic: false,
    color: '#ef4444',
    pos: [-2.35, -0.64, 1.15],
    reason: 'Apples are crunchy fruit filled with water and plant fibers—no magnetic metal inside!',
  },
  {
    id: 'woodblock',
    name: 'Wooden Block',
    magnetic: false,
    color: '#d99a5b',
    pos: [-0.8, -0.68, 1.3],
    reason: 'Wood comes from trees and is completely non-magnetic, so it stays right on the bench.',
  },
  {
    id: 'duck',
    name: 'Rubber Duck',
    magnetic: false,
    color: '#facc15',
    pos: [0.85, -0.66, 1.25],
    reason: 'Soft rubber does not respond to magnetic fields—the magnet passes right over it!',
  },
  {
    id: 'marble',
    name: 'Glass Marble',
    magnetic: false,
    color: '#38bdf8',
    pos: [2.35, -0.7, 1.1],
    reason: 'Glass is made from melted sand—shiny and smooth, but never sticks to a magnet!',
  },
];

const PHYSICS_QUIZ = [
  {
    question: 'Which of these objects WILL stick to a horseshoe magnet?',
    options: ['Wooden Block', 'Red Apple', 'Iron Nail', 'Glass Marble'],
    answerIndex: 2,
    highlightId: 'nail',
    hint: 'Magnets love metals containing iron or steel!',
    explain: 'Iron and steel are ferromagnetic—magnets pull them strongly!',
  },
  {
    question: 'Why does a Red Apple NOT stick to a magnet?',
    options: ['It is too red', 'It has no magnetic metal like iron inside', 'It is round', 'Magnets only work in space'],
    answerIndex: 1,
    highlightId: 'apple',
    hint: 'Think about what materials magnets attract!',
    explain: 'Only specific metals like iron, nickel, and cobalt stick to magnets.',
  },
  {
    question: 'In Place Value blocks, how many single Ones cubes make 1 Ten-Rod?',
    options: ['5 cubes', '10 cubes', '20 cubes', '100 cubes'],
    answerIndex: 1,
    highlightId: 'tens',
    hint: 'Count the stacked blocks in a blue Ten-Rod!',
    explain: '10 Ones cubes stacked together equal 1 Ten-Rod!',
  },
  {
    question: 'What number do 1 Hundred-Flat, 3 Ten-Rods, and 4 Ones cubes make together?',
    options: ['134', '143', '314', '431'],
    answerIndex: 0,
    highlightId: 'hundreds',
    hint: 'Add 100 + 30 + 4!',
    explain: '100 + 30 + 4 = 134!',
  },
];

export function mountPhysicsMathsWorld(container) {
  let mode = 'magnet'; // 'magnet' | 'blocks' | 'quiz'
  let showLabels = true;
  let activeMagnetItem = null;
  const testedSticks = new Set();
  const testedNoStick = new Set();

  // Place-value Maths state
  let hundreds = 1;
  let tens = 3;
  let ones = 4;
  let targetChallenge = 142;

  let viewport = null;

  const studio = createStudioShell(container, {
    worldTitle: 'Physics & Maths Playground',
    themeClass: 'theme-physics',
    activeMode: mode,
    modes: [
      { id: 'magnet', label: '3D Magnet Lab' },
      { id: 'blocks', label: '3D Maths Blocks' },
      { id: 'quiz', label: t('quizMode'), isQuiz: true },
    ],
    showPause: false,
    initialPrompt: 'Tap any object on the workbench to sweep the 3D magnet over it and see if it sticks!',
    onModeChange: (m) => {
      mode = m;
      rebuildMode();
    },
    onZoomIn: () => viewport?.zoomBy(0.8),
    onZoomOut: () => viewport?.zoomBy(1.25),
    onReset: () => viewport?.flyTo([0, 4.4, 6.2], [0, -0.5, 0], 0.8),
    onToggleLabels: () => {
      showLabels = !showLabels;
      return showLabels;
    },
  });

  viewport = new WorldViewport(studio.canvasMount, {
    cameraPos: [0, 4.4, 6.2],
    target: [0, -0.5, 0],
    minDistance: 3.5,
    maxDistance: 12,
  });

  const hemi = new THREE.HemisphereLight(0xfffdf8, 0xe8d5b8, 1.25);
  const sun = new THREE.DirectionalLight(0xfff7e8, 1.35);
  sun.position.set(6, 10, 7);
  sun.castShadow = true;
  viewport.scene.add(hemi, sun);

  // Sunlit Birchwood Workbench with Glossy Clearcoat & Contact Shadow
  const woodTex = createWoodTexture();
  const bench = new THREE.Mesh(
    new THREE.BoxGeometry(7.6, 0.36, 4.6),
    new THREE.MeshPhysicalMaterial({ map: woodTex, roughness: 0.52, clearcoat: 0.32 })
  );
  bench.position.y = -1.12;
  bench.receiveShadow = true;
  const benchShadow = createContactShadow(4.8, 0.16);
  benchShadow.position.y = -1.32;
  const physMotes = createAmbientMotes(26, { x: 4.5, y: 2.8, z: 3.5 }, ['#fbbf24', '#38bdf8', '#ff6b4a'], 0.12);
  viewport.scene.add(bench, benchShadow, physMotes);

  const magnetRoot = new THREE.Group();
  const blocksRoot = new THREE.Group();
  viewport.scene.add(magnetRoot, blocksRoot);

  // =========================================================================
  // 1. 3D Horseshoe Magnet + Glowing Magnetic Field Arcs + 8 Labeled Objects
  // =========================================================================
  const magnetGroup = new THREE.Group();
  const redMat = new THREE.MeshPhysicalMaterial({ color: 0xe63946, roughness: 0.18, metalness: 0.25, clearcoat: 0.9 });
  const blueMat = new THREE.MeshPhysicalMaterial({ color: 0x2563eb, roughness: 0.18, metalness: 0.25, clearcoat: 0.9 });
  const tipMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.14, metalness: 0.9 });

  // U-arch split red (North) / blue (South)
  const archRed = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.14, 20, 32, Math.PI / 2), redMat);
  archRed.rotation.z = Math.PI / 2;
  const archBlue = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.14, 20, 32, Math.PI / 2), blueMat);
  const legRed = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.52, 20), redMat);
  legRed.position.set(-0.45, -0.26, 0);
  const legBlue = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.52, 20), blueMat);
  legBlue.position.set(0.45, -0.26, 0);
  const tipRed = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.18, 20), tipMat);
  tipRed.position.set(-0.45, -0.58, 0);
  const tipBlue = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.18, 20), tipMat);
  tipBlue.position.set(0.45, -0.58, 0);

  // Glowing invisible-made-visible magnetic field rings radiating beneath the poles!
  const fieldGroup = new THREE.Group();
  fieldGroup.position.set(0, -0.68, 0);
  const fieldRings = [0.36, 0.56, 0.78].map((r, idx) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(r, 0.015, 10, 48),
      new THREE.MeshBasicMaterial({
        color: idx % 2 === 0 ? 0x38bdf8 : 0xfbbf24,
        transparent: true,
        opacity: 0.35,
      })
    );
    ring.rotation.x = Math.PI / 2;
    fieldGroup.add(ring);
    return ring;
  });

  magnetGroup.add(archRed, archBlue, legRed, legBlue, tipRed, tipBlue, fieldGroup);
  magnetGroup.position.set(0, 0.9, 0);
  magnetRoot.add(magnetGroup);

  const magnetTargetPos = new THREE.Vector3(0, 0.9, 0);
  const itemMeshMap = new Map();

  MAGNET_ITEMS.forEach((item) => {
    const grp = new THREE.Group();
    if (item.id === 'nail') {
      const shaft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.02, 0.85, 12),
        new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8, roughness: 0.25 })
      );
      shaft.rotation.z = Math.PI / 2;
      const head = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.14, 0.06, 16),
        new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8, roughness: 0.25 })
      );
      head.rotation.z = Math.PI / 2;
      head.position.x = -0.42;
      grp.add(shaft, head);
    } else if (item.id === 'key') {
      const mat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.72, roughness: 0.28 });
      const bow = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.05, 10, 20), mat);
      bow.rotation.x = Math.PI / 2;
      bow.position.x = -0.26;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.06, 0.1), mat);
      blade.position.x = 0.15;
      grp.add(bow, blade);
    } else if (item.id === 'paperclip') {
      const clip = new THREE.Mesh(
        new THREE.TorusGeometry(0.24, 0.035, 10, 24),
        new THREE.MeshStandardMaterial({ color: 0x60a5fa, metalness: 0.65, roughness: 0.25 })
      );
      clip.scale.set(1.5, 0.65, 1);
      clip.rotation.x = Math.PI / 2;
      grp.add(clip);
    } else if (item.id === 'compass') {
      const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.34, 0.14, 24),
        new THREE.MeshStandardMaterial({ color: 0xf5a623, metalness: 0.4, roughness: 0.35 })
      );
      const face = new THREE.Mesh(
        new THREE.CylinderGeometry(0.26, 0.26, 0.15, 24),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 })
      );
      const needle = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.18, 0.06),
        new THREE.MeshStandardMaterial({ color: 0xef4444 })
      );
      grp.add(body, face, needle);
    } else if (item.id === 'apple') {
      const fruit = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 24, 24),
        new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.35 })
      );
      fruit.scale.set(1, 0.92, 1);
      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.025, 0.22, 8),
        new THREE.MeshStandardMaterial({ color: 0x78350f })
      );
      stem.position.y = 0.32;
      const leaf = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 12, 10),
        new THREE.MeshStandardMaterial({ color: 0x22c55e })
      );
      leaf.scale.set(1.3, 0.35, 0.7);
      leaf.position.set(0.12, 0.34, 0);
      grp.add(fruit, stem, leaf);
    } else if (item.id === 'woodblock') {
      const block = new THREE.Mesh(
        new THREE.BoxGeometry(0.54, 0.54, 0.54),
        new THREE.MeshStandardMaterial({ color: 0xd99a5b, roughness: 0.72 })
      );
      grp.add(block);
    } else if (item.id === 'duck') {
      const mat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 });
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.28, 20, 20), mat);
      body.scale.set(1.2, 0.85, 0.9);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 18, 18), mat);
      head.position.set(0.22, 0.25, 0);
      const beak = new THREE.Mesh(
        new THREE.ConeGeometry(0.07, 0.16, 12),
        new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4 })
      );
      beak.rotation.z = -Math.PI / 2;
      beak.position.set(0.42, 0.23, 0);
      grp.add(body, head, beak);
    } else if (item.id === 'marble') {
      const glass = new THREE.Mesh(
        new THREE.SphereGeometry(0.26, 28, 28),
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          roughness: 0.08,
          metalness: 0.15,
          transparent: true,
          opacity: 0.85,
        })
      );
      grp.add(glass);
    }

    grp.position.set(...item.pos);
    grp.userData.pickId = item.id;
    grp.userData.homePos = new THREE.Vector3(...item.pos);
    magnetRoot.add(grp);
    itemMeshMap.set(item.id, grp);
  });

  function testMagnetItem(id) {
    const item = MAGNET_ITEMS.find((i) => i.id === id);
    if (!item) return;
    activeMagnetItem = item;
    recordDiscovery(`physics:${item.id}`, item.name);

    magnetTargetPos.set(item.pos[0], 0.42, item.pos[2]);

    if (item.magnetic) {
      testedSticks.add(item.name);
      playChime('magnet');
    } else {
      testedNoStick.add(item.name);
      playChime('tap');
    }

    studio.bottomDock.querySelectorAll('[data-mag-id]').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.magId === id);
    });

    renderMagnetDrawer(item);
  }

  function renderMagnetDrawer(item) {
    const headline = item
      ? item.magnetic
        ? `${item.name} — STICKS!`
        : `${item.name} — Doesn't Stick`
      : '3D Magnet Lab';

    const facts = item
      ? [
          item.reason,
          'Magnets create an invisible force field that pulls on iron, steel, nickel, and cobalt.',
          `You have tested ${testedSticks.size + testedNoStick.size} of ${MAGNET_ITEMS.length} workbench items!`,
        ]
      : [
          'Tap any of the 8 objects on the wooden workbench to test it with our 3D horseshoe magnet!',
          'Watch closely—magnetic metals will leap right off the table onto the magnet poles!',
          'Can you discover all 4 magnetic items and all 4 non-magnetic items?',
        ];

    renderInspectorCard(studio.drawerContent, {
      eyebrow: 'Magnetism Experiment',
      title: headline,
      facts,
      speechText: `${headline}. ${facts[0]}`,
      extraHTML: `
        <div class="control-section">
          <div class="control-section-title">Experiment Notebook</div>
          <div class="sort-columns">
            <div class="sort-box sticks">
              <h4>Sticks (${testedSticks.size}/4)</h4>
              <div class="sort-tags">
                ${Array.from(testedSticks).map((n) => `<span class="sort-tag">${n}</span>`).join('') || '<span class="drawer-subtitle">None yet</span>'}
              </div>
            </div>
            <div class="sort-box nope">
              <h4>No Stick (${testedNoStick.size}/4)</h4>
              <div class="sort-tags">
                ${Array.from(testedNoStick).map((n) => `<span class="sort-tag">${n}</span>`).join('') || '<span class="drawer-subtitle">None yet</span>'}
              </div>
            </div>
          </div>
        </div>
      `,
    });
  }

  // =========================================================================
  // 2. 3D Place-Value Maths Blocks (Hundreds Flats, Tens Rods, Ones Cubes)
  // =========================================================================
  let blocksPopScale = 1;

  function rebuildMathsBlocks() {
    while (blocksRoot.children.length) blocksRoot.remove(blocksRoot.children[0]);
    blocksPopScale = 0.78;

    const unitSize = 0.28;
    const gap = 0.04;

    // Hundreds Flats (Emerald clearcoated slab representing 100, stacked neatly on left)
    const hundredMat = new THREE.MeshPhysicalMaterial({ color: 0x18a96b, roughness: 0.26, clearcoat: 0.72 });
    for (let h = 0; h < hundreds; h++) {
      const slab = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.24, 1.5), hundredMat);
      slab.position.set(-2.2, -0.82 + h * 0.28, 0);
      const grid = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(1.51, 0.25, 1.51)),
        new THREE.LineBasicMaterial({ color: 0x064e3b, transparent: true, opacity: 0.5 })
      );
      grid.position.copy(slab.position);
      blocksRoot.add(slab, grid);
    }

    // Tens Rods (Sky-blue tall clearcoated rods of 10 in the middle)
    const tenMat = new THREE.MeshPhysicalMaterial({ color: 0x2589f5, roughness: 0.24, clearcoat: 0.75 });
    for (let i = 0; i < tens; i++) {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const rod = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.65, 0.28), tenMat);
      rod.position.set(-0.35 + col * 0.42, -0.1, -0.6 + row * 0.46);
      const edge = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(0.29, 1.66, 0.29)),
        new THREE.LineBasicMaterial({ color: 0x1e3a8a, transparent: true, opacity: 0.45 })
      );
      edge.position.copy(rod.position);
      blocksRoot.add(rod, edge);
    }

    // Ones Unit Cubes (Coral clearcoated cubes neatly arranged on right)
    const oneMat = new THREE.MeshPhysicalMaterial({ color: 0xff6b4a, roughness: 0.24, clearcoat: 0.75 });
    for (let u = 0; u < ones; u++) {
      const col = u % 3;
      const row = Math.floor(u / 3);
      const cube = new THREE.Mesh(new THREE.BoxGeometry(unitSize, unitSize, unitSize), oneMat);
      cube.position.set(1.65 + col * (unitSize + gap + 0.08), -0.8, -0.6 + row * (unitSize + gap + 0.08));
      const edge = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(unitSize + 0.01, unitSize + 0.01, unitSize + 0.01)),
        new THREE.LineBasicMaterial({ color: 0x7c2d12, transparent: true, opacity: 0.4 })
      );
      edge.position.copy(cube.position);
      blocksRoot.add(cube, edge);
    }

    const total = hundreds * 100 + tens * 10 + ones;
    const matched = total === targetChallenge;
    if (matched) {
      playChime('correct');
      awardQuizStar(2);
      recordDiscovery('physics:maths-builder', '3D Maths Builder');
    }

    renderInspectorCard(studio.drawerContent, {
      eyebrow: '3D Place-Value Maths',
      title: `Total = ${total}`,
      subtitle: `${hundreds * 100} + ${tens * 10} + ${ones} = ${total}`,
      stats: [
        { label: 'Hundreds (Green)', value: `${hundreds} (${hundreds * 100})` },
        { label: 'Tens (Blue)', value: `${tens} (${tens * 10})` },
        { label: 'Ones (Coral)', value: `${ones}` },
        { label: 'Target Mission', value: matched ? `${targetChallenge} ✓` : `Build ${targetChallenge}` },
      ],
      facts: matched
        ? [
            `Awesome job! You built ${targetChallenge} in 3D blocks and won +2 Explorer Stars!`,
            'Click "New Target Number" below for your next maths building challenge!',
          ]
        : [
            `Challenge: Use the buttons below to build the number ${targetChallenge} on the 3D table!`,
            'Each green flat = 100, each blue rod = 10, and each coral cube = 1.',
          ],
      speechText: `Your 3D blocks equal ${total}. That is ${hundreds} hundreds, ${tens} tens, and ${ones} ones.`,
      extraHTML: `
        <div class="control-section">
          <div class="control-section-title">Build Your Number</div>
          <div class="toggle-grid">
            <button type="button" class="toggle-pill-btn" id="btn-h-minus">−100</button>
            <button type="button" class="toggle-pill-btn is-active" id="btn-h-plus">+100</button>
            <button type="button" class="toggle-pill-btn" id="btn-t-minus">−10</button>
            <button type="button" class="toggle-pill-btn is-active" id="btn-t-plus">+10</button>
            <button type="button" class="toggle-pill-btn" id="btn-o-minus">−1</button>
            <button type="button" class="toggle-pill-btn is-active" id="btn-o-plus">+1</button>
            <button type="button" class="toggle-pill-btn" id="btn-new-target" style="grid-column:1/-1;">New Target Number</button>
          </div>
        </div>
      `,
    });

    const clamp = (v, max) => Math.max(0, Math.min(max, v));
    studio.drawerContent.querySelector('#btn-h-minus').addEventListener('click', () => { playChime('tap'); hundreds = clamp(hundreds - 1, 5); rebuildMathsBlocks(); });
    studio.drawerContent.querySelector('#btn-h-plus').addEventListener('click', () => { playChime('tap'); hundreds = clamp(hundreds + 1, 5); rebuildMathsBlocks(); });
    studio.drawerContent.querySelector('#btn-t-minus').addEventListener('click', () => { playChime('tap'); tens = clamp(tens - 1, 9); rebuildMathsBlocks(); });
    studio.drawerContent.querySelector('#btn-t-plus').addEventListener('click', () => { playChime('tap'); tens = clamp(tens + 1, 9); rebuildMathsBlocks(); });
    studio.drawerContent.querySelector('#btn-o-minus').addEventListener('click', () => { playChime('tap'); ones = clamp(ones - 1, 9); rebuildMathsBlocks(); });
    studio.drawerContent.querySelector('#btn-o-plus').addEventListener('click', () => { playChime('tap'); ones = clamp(ones + 1, 9); rebuildMathsBlocks(); });
    studio.drawerContent.querySelector('#btn-new-target').addEventListener('click', () => {
      playChime('tap');
      targetChallenge = Math.floor(1 + Math.random() * 4) * 100 + Math.floor(Math.random() * 9) * 10 + Math.floor(1 + Math.random() * 8);
      rebuildMathsBlocks();
    });
  }

  function renderMagnetDock() {
    studio.bottomDock.innerHTML = `
      <div class="dock-bar" role="listbox" aria-label="Test an object with the magnet">
        ${MAGNET_ITEMS.map(
          (item) => `
          <button type="button" class="dock-chip ${activeMagnetItem?.id === item.id ? 'is-active' : ''}" data-mag-id="${item.id}">
            <span class="dock-chip-dot" style="background:${item.color}"></span>
            <span>${item.name}</span>
          </button>`
        ).join('')}
      </div>
    `;
    studio.bottomDock.querySelectorAll('[data-mag-id]').forEach((btn) => {
      btn.addEventListener('click', () => testMagnetItem(btn.dataset.magId));
    });
  }

  function rebuildMode() {
    studio.labelsLayer.innerHTML = '';
    viewport.clickables = [];

    if (mode === 'magnet') {
      magnetRoot.visible = true;
      blocksRoot.visible = false;
      itemMeshMap.forEach((m) => viewport.clickables.push(m));
      studio.setPrompt('Tap any object on the workbench to test it with the 3D horseshoe magnet!');
      renderMagnetDock();
      renderMagnetDrawer(activeMagnetItem);
    } else if (mode === 'blocks') {
      magnetRoot.visible = false;
      blocksRoot.visible = true;
      studio.bottomDock.innerHTML = '';
      studio.setPrompt('Stack 3D Hundreds, Tens, and Ones blocks to match the Target Number!');
      rebuildMathsBlocks();
    } else {
      magnetRoot.visible = true;
      blocksRoot.visible = false;
      studio.bottomDock.innerHTML = '';
      studio.setPrompt('Physics & Maths Quiz: Earn +2 Explorer Stars for each right answer!');
      renderQuizDrawer(studio.drawerContent, PHYSICS_QUIZ, (id) => {
        if (MAGNET_ITEMS.some((i) => i.id === id)) {
          magnetRoot.visible = true;
          blocksRoot.visible = false;
          testMagnetItem(id);
        } else {
          magnetRoot.visible = false;
          blocksRoot.visible = true;
          rebuildMathsBlocks();
        }
      });
    }
  }

  viewport.onPick = (pickId) => {
    if (mode === 'magnet') testMagnetItem(pickId);
  };

  const magnetLabelItems = MAGNET_ITEMS.map((item) => ({
    id: item.id,
    label: item.name,
    color: item.color,
    offsetY: 14,
    getWorldPos: () => {
      const v = new THREE.Vector3();
      itemMeshMap.get(item.id).getWorldPosition(v);
      v.y += 0.3;
      return v;
    },
    onClick: () => {
      if (mode === 'magnet') testMagnetItem(item.id);
    },
  }));

  viewport.onUpdate = (dt, elapsed) => {
    physMotes.rotation.y += dt * 0.04;
    if (blocksRoot.visible && blocksPopScale < 1) {
      blocksPopScale = Math.min(1, blocksPopScale + dt * 3.8);
      const ease = 1 - Math.pow(1 - blocksPopScale, 3);
      blocksRoot.scale.set(1, 0.72 + 0.28 * ease, 1);
    }

    if (mode === 'magnet' || (mode === 'quiz' && magnetRoot.visible)) {
      // Smoothly move 3D horseshoe magnet toward chosen item + animate magnetic field ripples
      magnetGroup.position.lerp(magnetTargetPos, Math.min(1, dt * 6.5));
      magnetGroup.rotation.z = Math.sin(elapsed * 2.5) * 0.05;
      const isAttracting = Boolean(activeMagnetItem?.magnetic);
      fieldRings.forEach((ring, idx) => {
        const pulse = (elapsed * (isAttracting ? 1.8 : 0.7) + idx * 0.33) % 1;
        ring.scale.setScalar(0.75 + pulse * 0.65);
        ring.position.y = -pulse * 0.24;
        ring.material.opacity = (1 - pulse) * (isAttracting ? 0.7 : 0.28);
      });

      // Lift magnetic item right up onto the magnet poles, cute shrug-wobble on non-magnetic item!
      MAGNET_ITEMS.forEach((item) => {
        const mesh = itemMeshMap.get(item.id);
        const isSticking = activeMagnetItem?.id === item.id && item.magnetic;
        const isTestedNonMag = activeMagnetItem?.id === item.id && !item.magnetic;
        const desired = isSticking
          ? new THREE.Vector3(magnetGroup.position.x, magnetGroup.position.y - 0.62, magnetGroup.position.z)
          : mesh.userData.homePos;
        mesh.position.lerp(desired, Math.min(1, dt * 7.5));
        mesh.rotation.y = isTestedNonMag ? Math.sin(elapsed * 11) * 0.16 : mesh.rotation.y * 0.9;
      });
    }

    viewport.updateLabels(
      studio.labelsLayer,
      magnetLabelItems,
      activeMagnetItem?.id || null,
      showLabels && mode === 'magnet'
    );
  };

  rebuildMode();

  return () => {
    viewport.dispose();
  };
}
