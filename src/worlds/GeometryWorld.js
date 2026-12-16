// World 4: Geometry & 3D Shapes Studio (8 Tactile Solids + Face/Edge/Corner Highlighter + Live Hinged Cube Net Unfolder + Quiz)
import * as THREE from 'three';
import { state, recordDiscovery } from '../core/state.js';
import { playChime } from '../core/speech.js';
import { t } from '../data/i18n.js';
import { WorldViewport, createWoodTexture, createContactShadow, createAmbientMotes } from '../core/three-utils.js';
import { createStudioShell, renderInspectorCard, renderQuizDrawer } from '../components/StudioLayout.js';

const SOLIDS = [
  {
    id: 'cube',
    name: 'Cube',
    color: '#ff6b4a',
    faces: '6 Squares',
    edges: '12',
    corners: '8',
    realLife: 'Dice & Ice Cube',
    buildGeo: () => new THREE.BoxGeometry(2.1, 2.1, 2.1),
    factsJunior: [
      'A cube has 6 flat square faces that are all the exact same size!',
      'Count the pointy corners—there are 8 corners and 12 straight edges.',
      'Dice, Rubik’s cubes, and wooden toy blocks are cubes!',
    ],
    factsExplorer: [
      'A cube is a regular hexahedron—one of the 5 special Platonic solids where every face is identical.',
      'Notice Euler’s Formula works here: Faces (6) + Vertices (8) − Edges (12) = 2!',
      'Try switching to the "Unfold a Cube" tab to flatten all 6 faces into a 2D net!',
    ],
  },
  {
    id: 'sphere',
    name: 'Sphere',
    color: '#2589f5',
    faces: '1 Curved',
    edges: '0',
    corners: '0',
    realLife: 'Soccer Ball & Earth',
    buildGeo: () => new THREE.SphereGeometry(1.42, 42, 42),
    factsJunior: [
      'A sphere is completely smooth and round with zero sharp corners and zero straight edges!',
      'It rolls easily in every single direction you push it.',
      'Planets, marbles, bubbles, and basketballs are all spheres!',
    ],
    factsExplorer: [
      'Every single point on a sphere’s surface is the exact same distance (the radius) from its center.',
      'A sphere holds the largest possible volume for the smallest surface area—that is why soap bubbles naturally form spheres!',
      'Zero flat faces, zero edges, and zero vertices make the sphere perfectly symmetrical.',
    ],
  },
  {
    id: 'cylinder',
    name: 'Cylinder',
    color: '#0ea5a4',
    faces: '3 (2 Flat + 1 Curved)',
    edges: '2 Curved',
    corners: '0',
    realLife: 'Drum & Soup Can',
    buildGeo: () => new THREE.CylinderGeometry(1.08, 1.08, 2.35, 40),
    factsJunior: [
      'A cylinder has 2 flat round circles on the top and bottom, and 1 smooth curved side!',
      'It can stand flat like a tower OR roll smoothly on its side!',
      'Drums, crayons, drinking straws, and soup cans are cylinders.',
    ],
    factsExplorer: [
      'If you unroll the curved middle surface of a cylinder flat, it becomes a neat rectangle!',
      'Cylinders have 2 circular edges and 0 corners (vertices).',
      'Engineers love cylindrical columns because circular walls distribute weight evenly with no weak corners.',
    ],
  },
  {
    id: 'cone',
    name: 'Cone',
    color: '#f5a623',
    faces: '2 (1 Flat + 1 Curved)',
    edges: '1 Curved',
    corners: '1 Apex',
    realLife: 'Party Hat & Ice Cream',
    buildGeo: () => new THREE.ConeGeometry(1.25, 2.45, 40),
    factsJunior: [
      'A cone has 1 flat circular base and tapers smoothly up to 1 pointy tip at the top!',
      'Party hats, traffic cones, and ice cream cones are all cones!',
      'If you roll a cone on a table, it rolls in a circle around its pointy tip.',
    ],
    factsExplorer: [
      'The single pointy tip at the top of a cone is called its apex.',
      'A cone’s volume is exactly one-third the volume of a cylinder with the same base and height.',
      'Slicing a cone at different angles produces circles, ovals (ellipses), and parabolas!',
    ],
  },
  {
    id: 'pyramid',
    name: 'Square Pyramid',
    color: '#e06d3b',
    faces: '5 (1 Sq + 4 Tri)',
    edges: '8',
    corners: '5',
    realLife: 'Pyramids of Giza',
    buildGeo: () => new THREE.ConeGeometry(1.5, 2.25, 4),
    factsJunior: [
      'A square pyramid sits on 1 flat square bottom with 4 triangle walls meeting at the top!',
      'Count all its pointy corners: 4 around the base plus 1 at the peak makes 5 corners!',
      'The Great Pyramids in Egypt are famous giant square pyramids.',
    ],
    factsExplorer: [
      'A square pyramid has 5 faces, 8 edges, and 5 vertices—check Euler’s formula: 5 + 5 − 8 = 2!',
      'Because its wide base supports sloping triangular walls, pyramids are one of the sturdiest shapes ever built.',
      'Every triangular side meets cleanly at a single top vertex called the apex.',
    ],
  },
  {
    id: 'prism',
    name: 'Triangular Prism',
    color: '#18a96b',
    faces: '5 (2 Tri + 3 Rect)',
    edges: '9',
    corners: '6',
    realLife: 'Camping Tent & Roof',
    buildGeo: () => new THREE.CylinderGeometry(1.28, 1.28, 2.4, 3),
    factsJunior: [
      'A triangular prism looks like a cozy camping tent or a Toblerone chocolate bar!',
      'It has 2 triangle ends connected by 3 flat rectangular sides.',
      'Glass triangular prisms can split white sunlight into a sparkling rainbow!',
    ],
    factsExplorer: [
      'A prism always has two identical parallel end faces and rectangular side faces connecting them.',
      'With 5 faces, 6 vertices, and 9 edges, Euler’s formula holds again: 5 + 6 − 9 = 2.',
      'Isaac Newton used a glass triangular prism in 1666 to prove sunlight contains all the colors of the rainbow.',
    ],
  },
  {
    id: 'octahedron',
    name: 'Octahedron',
    color: '#14b8a6',
    faces: '8 Triangles',
    edges: '12',
    corners: '6',
    realLife: 'Diamond Crystal & D8 Die',
    buildGeo: () => new THREE.OctahedronGeometry(1.5),
    factsJunior: [
      'An octahedron looks like two square pyramids glued together bottom-to-bottom!',
      'Its name starts with "Octa" (meaning 8, like octopus!) because it has 8 triangle faces.',
      'Natural rough diamond crystals often grow right inside the Earth as octahedrons!',
    ],
    factsExplorer: [
      'The octahedron is another Platonic solid made of 8 equilateral triangles, 12 edges, and 6 vertices.',
      'Each corner is shared by exactly 4 triangles meeting symmetrically.',
      'Fun link: Connect the center of every face of a cube and you get an octahedron inside it!',
    ],
  },
  {
    id: 'torus',
    name: 'Torus (Donut)',
    color: '#fb7185',
    faces: '1 Curved Surface',
    edges: '0',
    corners: '0',
    realLife: 'Donut & Swim Ring',
    buildGeo: () => new THREE.TorusGeometry(1.12, 0.44, 28, 60),
    factsJunior: [
      'A torus is the fancy math name for a 3D donut or a floating swim ring!',
      'Just like a sphere, a torus is totally smooth with 0 corners and 0 edges—plus a hole right through the middle!',
      'Hula hoops, bagels, and bicycle tires are all torus shapes!',
    ],
    factsExplorer: [
      'In topology (the math of stretching shapes), a coffee mug with one handle is actually the same shape as a torus!',
      'You can create a torus by spinning a 2D circle around an axis outside of itself.',
      'It has 1 continuous curved surface with no edges and no vertices.',
    ],
  },
];

const GEOMETRY_QUIZ = [
  {
    question: 'Which 3D shape has 6 flat square faces, 12 edges, and 8 corners?',
    options: ['Cylinder', 'Cube', 'Cone', 'Sphere'],
    answerIndex: 1,
    highlightId: 'cube',
    hint: 'Think of a regular playing die!',
    explain: 'A cube has 6 equal square faces, 12 edges, and 8 corners.',
  },
  {
    question: 'Which 3D shape has 0 corners, 0 edges, and rolls in every direction?',
    options: ['Square Pyramid', 'Triangular Prism', 'Sphere', 'Octahedron'],
    answerIndex: 2,
    highlightId: 'sphere',
    hint: 'Think of a soccer ball or planet Earth!',
    explain: 'A sphere is completely round with zero edges or corners.',
  },
  {
    question: 'Which shape has 5 faces (1 square bottom + 4 triangle walls) and 5 corners?',
    options: ['Square Pyramid', 'Cylinder', 'Torus', 'Cube'],
    answerIndex: 0,
    highlightId: 'pyramid',
    hint: 'Think of the ancient monuments in Egypt!',
    explain: 'A square pyramid has 1 square base and 4 triangular sides meeting at the apex.',
  },
  {
    question: 'What is the math name for a 3D donut or swim-ring shape?',
    options: ['Octahedron', 'Prism', 'Cone', 'Torus'],
    answerIndex: 3,
    highlightId: 'torus',
    hint: 'It has 1 continuous curved surface with a hole in the middle!',
    explain: 'A torus is a smooth 3D ring shape.',
  },
];

export function mountGeometryWorld(container) {
  let mode = 'solids'; // 'solids' | 'unfold' | 'quiz'
  let selectedId = 'cube';
  let paused = false;
  let showEdges = true;
  let showCorners = true;
  let xrayMode = false;
  let unfoldAmount = 0.55; // 0 = folded 3D cube, 1 = flat 2D cross net
  let autoFolding = false;
  let autoFoldDir = 1;
  let viewport = null;

  const studio = createStudioShell(container, {
    worldTitle: 'Geometry & 3D Shapes Studio',
    themeClass: 'theme-geometry',
    activeMode: mode,
    modes: [
      { id: 'solids', label: '3D Solids' },
      { id: 'unfold', label: 'Unfold a Cube' },
      { id: 'quiz', label: t('quizMode'), isQuiz: true },
    ],
    showLabels: false,
    initialPrompt: 'Spin any 3D wooden shape and toggle Edges, Corners, or X-Ray mode!',
    onModeChange: (m) => {
      mode = m;
      rebuildMode();
    },
    onZoomIn: () => viewport?.zoomBy(0.8),
    onZoomOut: () => viewport?.zoomBy(1.25),
    onReset: () => viewport?.flyTo([0, 2.8, 6.4], [0, 0, 0], 0.8),
    onTogglePause: () => {
      paused = !paused;
      return paused;
    },
  });

  viewport = new WorldViewport(studio.canvasMount, {
    cameraPos: [0, 2.8, 6.4],
    target: [0, 0, 0],
    minDistance: 3.0,
    maxDistance: 13,
  });

  // Warm craft-table daylight studio lighting
  const hemi = new THREE.HemisphereLight(0xfffdf8, 0xe8cfa8, 1.2);
  const sun = new THREE.DirectionalLight(0xfff8eb, 1.35);
  sun.position.set(6, 10, 7);
  sun.castShadow = true;
  const fill = new THREE.DirectionalLight(0xdbeafe, 0.45);
  fill.position.set(-6, 3, -5);
  viewport.scene.add(hemi, sun, fill);

  // Subtle sunlit wooden studio pedestal table with brushed brass museum trim
  const woodTex = createWoodTexture();
  const table = new THREE.Mesh(
    new THREE.CylinderGeometry(4.6, 4.8, 0.28, 64),
    new THREE.MeshPhysicalMaterial({ map: woodTex, roughness: 0.55, clearcoat: 0.35 })
  );
  table.position.y = -1.78;
  table.receiveShadow = true;
  const brassTrim = new THREE.Mesh(
    new THREE.TorusGeometry(4.62, 0.035, 14, 96),
    new THREE.MeshStandardMaterial({ color: 0xe8b959, metalness: 0.86, roughness: 0.22 })
  );
  brassTrim.rotation.x = Math.PI / 2;
  brassTrim.position.y = -1.65;
  const tableShadow = createContactShadow(2.4, 0.2);
  tableShadow.position.y = -1.63;
  const geoMotes = createAmbientMotes(26, { x: 4.5, y: 3.0, z: 4.5 }, ['#fde68a', '#ff8c6b', '#93c5fd'], 0.12);
  viewport.scene.add(table, brassTrim, tableShadow, geoMotes);

  const solidRoot = new THREE.Group();
  const netRoot = new THREE.Group();
  viewport.scene.add(solidRoot, netRoot);

  // Extract deduplicated mathematical vertices for corner pin highlights
  function getUniqueVertices(geometry, threshold = 0.05) {
    const pos = geometry.attributes.position;
    const pts = [];
    for (let i = 0; i < pos.count; i++) {
      const v = new THREE.Vector3(pos.getX(i), pos.getY(i), pos.getZ(i));
      if (!pts.some((p) => p.distanceTo(v) < threshold)) {
        pts.push(v);
      }
    }
    return pts;
  }

  function buildSolidMesh(solid) {
    while (solidRoot.children.length) solidRoot.remove(solidRoot.children[0]);
    const geo = solid.buildGeo();
    const mat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(solid.color),
      map: xrayMode ? null : woodTex,
      roughness: xrayMode ? 0.15 : 0.3,
      metalness: 0.04,
      clearcoat: 0.75,
      clearcoatRoughness: 0.16,
      transparent: xrayMode,
      opacity: xrayMode ? 0.34 : 1,
      side: xrayMode ? THREE.DoubleSide : THREE.FrontSide,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    solidRoot.add(mesh);

    if (showEdges && solid.id !== 'sphere' && solid.id !== 'torus') {
      const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(geo, 18),
        new THREE.LineBasicMaterial({ color: 0x1a2538, linewidth: 2 })
      );
      solidRoot.add(edges);
    }

    if (showCorners && ['cube', 'pyramid', 'prism', 'octahedron', 'cone'].includes(solid.id)) {
      const verts =
        solid.id === 'cone'
          ? [new THREE.Vector3(0, 2.45 / 2, 0)]
          : getUniqueVertices(geo, 0.12);
      const pinGeo = new THREE.SphereGeometry(0.115, 22, 22);
      const pinMat = new THREE.MeshStandardMaterial({
        color: 0xffd166,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.28,
        metalness: 0.82,
        roughness: 0.2,
      });
      verts.forEach((v) => {
        const pin = new THREE.Mesh(pinGeo, pinMat);
        pin.position.copy(v);
        solidRoot.add(pin);
      });
    }
  }

  // Build Interactive Hinged 6-Face Wooden Cube Net!
  const S = 1.18; // size of each square face
  const T = 0.08; // wooden panel thickness
  const faceColors = [0xff6b4a, 0x2589f5, 0x18a96b, 0xf5a623, 0x0ea5a4, 0xfb7185];

  function makeFacePanel(colorHex, offsetX = 0, offsetZ = 0) {
    const grp = new THREE.Group();
    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(S - 0.04, T, S - 0.04),
      new THREE.MeshPhysicalMaterial({ color: colorHex, map: woodTex, roughness: 0.32, clearcoat: 0.7 })
    );
    panel.position.set(offsetX, 0, offsetZ);
    panel.castShadow = true;
    const outline = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(S - 0.03, T + 0.01, S - 0.03)),
      new THREE.LineBasicMaterial({ color: 0x1a2538, transparent: true, opacity: 0.45 })
    );
    outline.position.copy(panel.position);
    grp.add(panel, outline);
    return grp;
  }

  // Base (bottom) sits flat on the wooden table
  netRoot.position.y = -1.58;
  const baseFace = makeFacePanel(faceColors[0], 0, 0);
  netRoot.add(baseFace);

  // 4 side hinges attached to base edges
  const hingeFront = new THREE.Group();
  hingeFront.position.set(0, 0, S / 2);
  hingeFront.add(makeFacePanel(faceColors[1], 0, S / 2));

  const hingeBack = new THREE.Group();
  hingeBack.position.set(0, 0, -S / 2);
  hingeBack.add(makeFacePanel(faceColors[2], 0, -S / 2));

  const hingeLeft = new THREE.Group();
  hingeLeft.position.set(-S / 2, 0, 0);
  hingeLeft.add(makeFacePanel(faceColors[3], -S / 2, 0));

  const hingeRight = new THREE.Group();
  hingeRight.position.set(S / 2, 0, 0);
  hingeRight.add(makeFacePanel(faceColors[4], S / 2, 0));

  // Top face hinges off the far end of hingeBack!
  const hingeTop = new THREE.Group();
  hingeTop.position.set(0, 0, -S);
  hingeTop.add(makeFacePanel(faceColors[5], 0, -S / 2));
  hingeBack.add(hingeTop);

  netRoot.add(hingeFront, hingeBack, hingeLeft, hingeRight);

  function updateCubeNetAngles() {
    // unfoldAmount: 0 = closed 3D cube (90 deg fold), 1 = completely flat 2D net (0 deg)
    const foldAngle = (1 - unfoldAmount) * (Math.PI / 2);
    hingeFront.rotation.x = -foldAngle;
    hingeBack.rotation.x = foldAngle;
    hingeLeft.rotation.z = -foldAngle;
    hingeRight.rotation.z = foldAngle;
    hingeTop.rotation.x = foldAngle;
  }
  updateCubeNetAngles();

  function selectSolid(id) {
    const solid = SOLIDS.find((s) => s.id === id) || SOLIDS[0];
    selectedId = solid.id;
    recordDiscovery(`geometry:${solid.id}`, solid.name);
    buildSolidMesh(solid);

    studio.bottomDock.querySelectorAll('[data-solid-id]').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.solidId === id);
    });

    const facts = state.level === 'junior' ? solid.factsJunior : solid.factsExplorer;
    renderInspectorCard(studio.drawerContent, {
      eyebrow: '3D Solid Shape',
      title: solid.name,
      subtitle: `Real-world match: ${solid.realLife}`,
      stats: [
        { label: 'Faces', value: solid.faces },
        { label: 'Edges', value: solid.edges },
        { label: 'Corners', value: solid.corners },
        { label: 'Real Life', value: solid.realLife },
      ],
      facts,
      speechText: `${solid.name}. ${facts.join(' ')}`,
      extraHTML: `
        <div class="control-section">
          <div class="control-section-title">Inspect Parts</div>
          <div class="toggle-grid">
            <button type="button" class="toggle-pill-btn ${showEdges ? 'is-active' : ''}" id="geo-edges-btn">Edges</button>
            <button type="button" class="toggle-pill-btn ${showCorners ? 'is-active' : ''}" id="geo-corners-btn">Corners</button>
            <button type="button" class="toggle-pill-btn ${xrayMode ? 'is-active' : ''}" id="geo-xray-btn" style="grid-column:1/-1;">X-Ray See-Through</button>
          </div>
        </div>
      `,
    });

    studio.drawerContent.querySelector('#geo-edges-btn').addEventListener('click', () => {
      playChime('tap');
      showEdges = !showEdges;
      selectSolid(selectedId);
    });
    studio.drawerContent.querySelector('#geo-corners-btn').addEventListener('click', () => {
      playChime('tap');
      showCorners = !showCorners;
      selectSolid(selectedId);
    });
    studio.drawerContent.querySelector('#geo-xray-btn').addEventListener('click', () => {
      playChime('tap');
      xrayMode = !xrayMode;
      selectSolid(selectedId);
    });
  }

  function renderSolidsDock() {
    studio.bottomDock.innerHTML = `
      <div class="dock-bar" role="listbox" aria-label="Choose a 3D shape">
        ${SOLIDS.map(
          (s) => `
          <button type="button" class="dock-chip ${selectedId === s.id ? 'is-active' : ''}" data-solid-id="${s.id}">
            <span class="dock-chip-dot" style="background:${s.color}"></span>
            <span>${s.name}</span>
          </button>`
        ).join('')}
      </div>
    `;
    studio.bottomDock.querySelectorAll('[data-solid-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        playChime('tap');
        selectSolid(btn.dataset.solidId);
      });
    });
  }

  function renderUnfoldUI() {
    recordDiscovery('geometry:cube-net', 'Unfolding Cube Net');
    studio.bottomDock.innerHTML = `
      <div class="slider-dock-card">
        <span class="slider-label">3D Cube</span>
        <input type="range" class="kid-slider" id="unfold-slider" min="0" max="1" step="0.01" value="${unfoldAmount}" />
        <span class="slider-label">Flat 2D Net</span>
      </div>
    `;
    studio.bottomDock.querySelector('#unfold-slider').addEventListener('input', (e) => {
      autoFolding = false;
      unfoldAmount = Number(e.target.value);
      updateCubeNetAngles();
    });

    const facts = [
      'A "net" is the flat 2D pattern you get when you carefully unfold a 3D box!',
      'Count the colored squares when it is flat: all 6 square faces of the cube are right there!',
      'Drag the slider back and forth to see how every edge folds up at a 90° right angle.',
    ];
    renderInspectorCard(studio.drawerContent, {
      eyebrow: '3D → 2D Transformation',
      title: 'Unfold a Cube',
      subtitle: 'Watch a 3D box flatten into a 6-square net',
      stats: [
        { label: 'Flat Squares', value: '6' },
        { label: 'Fold Angle', value: '90° Right' },
      ],
      facts,
      speechText: `Unfold a Cube. ${facts.join(' ')}`,
      extraHTML: `
        <div class="control-section">
          <div class="control-section-title">Quick Animation</div>
          <div class="toggle-grid">
            <button type="button" class="toggle-pill-btn" id="btn-fold-closed">Fold to 3D</button>
            <button type="button" class="toggle-pill-btn" id="btn-unfold-flat">Unfold Flat</button>
            <button type="button" class="toggle-pill-btn ${autoFolding ? 'is-active' : ''}" id="btn-auto-fold" style="grid-column:1/-1;">Auto Fold &amp; Unfold</button>
          </div>
        </div>
      `,
    });

    studio.drawerContent.querySelector('#btn-fold-closed').addEventListener('click', () => {
      playChime('tap');
      autoFolding = false;
      unfoldAmount = 0;
      updateCubeNetAngles();
      studio.bottomDock.querySelector('#unfold-slider').value = '0';
    });
    studio.drawerContent.querySelector('#btn-unfold-flat').addEventListener('click', () => {
      playChime('tap');
      autoFolding = false;
      unfoldAmount = 1;
      updateCubeNetAngles();
      studio.bottomDock.querySelector('#unfold-slider').value = '1';
    });
    studio.drawerContent.querySelector('#btn-auto-fold').addEventListener('click', (e) => {
      playChime('tap');
      autoFolding = !autoFolding;
      e.currentTarget.classList.toggle('is-active', autoFolding);
    });
  }

  function rebuildMode() {
    if (mode === 'unfold') {
      solidRoot.visible = false;
      netRoot.visible = true;
      viewport.flyTo([0, 4.8, 6.2], [0, -1.0, 0], 0.8);
      studio.setPrompt('Slide to unfold the 3D wooden cube flat into its 2D net—and fold it back up!');
      renderUnfoldUI();
    } else if (mode === 'quiz') {
      solidRoot.visible = true;
      netRoot.visible = false;
      viewport.flyTo([0, 2.5, 6.0], [0, 0, 0], 0.8);
      studio.setPrompt('Shape Detective: Count faces, edges, and corners to earn Explorer Stars!');
      studio.bottomDock.innerHTML = '';
      renderQuizDrawer(studio.drawerContent, GEOMETRY_QUIZ, (solidId) => {
        const s = SOLIDS.find((x) => x.id === solidId);
        if (s) buildSolidMesh(s);
      });
    } else {
      solidRoot.visible = true;
      netRoot.visible = false;
      viewport.flyTo([0, 2.5, 6.0], [0, 0, 0], 0.8);
      studio.setPrompt('Spin any 3D wooden shape and toggle Edges, Corners, or X-Ray mode!');
      renderSolidsDock();
      selectSolid(selectedId);
    }
  }

  viewport.onUpdate = (dt) => {
    if (!paused) {
      if (mode !== 'unfold') {
        solidRoot.rotation.y += dt * 0.45;
      } else {
        netRoot.rotation.y += dt * 0.14;
        if (autoFolding) {
          unfoldAmount += dt * 0.45 * autoFoldDir;
          if (unfoldAmount >= 1) {
            unfoldAmount = 1;
            autoFoldDir = -1;
          } else if (unfoldAmount <= 0) {
            unfoldAmount = 0;
            autoFoldDir = 1;
          }
          updateCubeNetAngles();
          const slider = studio.bottomDock.querySelector('#unfold-slider');
          if (slider) slider.value = String(unfoldAmount.toFixed(2));
        }
      }
    }
  };

  rebuildMode();

  return () => {
    viewport.dispose();
  };
}
