// World 5: Human Body & Plant Nature (Animated 3D Human Body + Cutaway 3D Sunflower Lab + Biology Quiz)
import * as THREE from 'three';
import { state, recordDiscovery } from '../core/state.js';
import { playChime } from '../core/speech.js';
import { t } from '../data/i18n.js';
import {
  WorldViewport,
  createFresnelGlowMesh,
  createStudioPedestal,
  createAmbientMotes,
} from '../core/three-utils.js';
import { createStudioShell, renderInspectorCard, renderQuizDrawer } from '../components/StudioLayout.js';

const ORGANS = [
  {
    id: 'brain',
    name: 'Brain',
    color: '#f472b6',
    camPos: [0, 2.35, 3.6],
    camTarget: [0, 2.05, 0],
    stats: [
      { label: 'Job', value: 'Control Center' },
      { label: 'Signals', value: 'Super Fast!' },
      { label: 'Protected By', value: 'Skull' },
      { label: 'Neurons', value: '86 Billion' },
    ],
    factsJunior: [
      'Your brain is the boss inside your head—it helps you think, dream, laugh, and move!',
      'It sends lightning-fast messages down your spine to wiggle your fingers and toes.',
      'Even while you sleep at night, your brain stays busy organizing everything you learned today!',
    ],
    factsExplorer: [
      'Your brain contains roughly 86 billion nerve cells called neurons firing tiny electrical signals at up to 430 km/h.',
      'Even though it makes up only 2% of your body weight, your brain uses about 20% of all your energy and oxygen.',
      'Your hard skull and a cushion of protective fluid keep this delicate control center safe.',
    ],
  },
  {
    id: 'lungs',
    name: 'Lungs',
    color: '#14b8a6',
    camPos: [0, 1.0, 4.1],
    camTarget: [0, 0.85, 0],
    stats: [
      { label: 'Job', value: 'Breathing Air' },
      { label: 'Breaths / Day', value: '~20,000' },
      { label: 'Takes In', value: 'Oxygen (O₂)' },
      { label: 'Breathes Out', value: 'CO₂' },
    ],
    factsJunior: [
      'Watch the 3D lungs gently puff up and shrink as they breathe fresh air in and out!',
      'You have two spongy lungs inside your chest—the left lung is slightly smaller to leave cozy room for your heart.',
      'Your lungs grab fresh Oxygen from the air and pass it into your blood!',
    ],
    factsExplorer: [
      'Inside your lungs are about 300 million microscopic air sacs called alveoli—if flattened out, they would cover a tennis court!',
      'A dome-shaped muscle beneath your lungs called the diaphragm pulls downward to draw air in.',
      'Oxygen enters red blood cells in the lungs while waste carbon dioxide leaves when you exhale.',
    ],
  },
  {
    id: 'heart',
    name: 'Heart',
    color: '#ef4444',
    camPos: [0.35, 0.9, 3.6],
    camTarget: [0.15, 0.78, 0.15],
    stats: [
      { label: 'Job', value: 'Blood Pump' },
      { label: 'Beats / Day', value: '~100,000' },
      { label: 'Size', value: 'Your Fist' },
      { label: 'Type', value: 'Strong Muscle' },
    ],
    factsJunior: [
      'See the red heart beating lub-dub? It is a super-strong muscle about the size of your closed fist!',
      'Every single beat pumps oxygen-rich blood all the way from your head down to your toes.',
      'When you run and play, your heart beats faster to deliver extra energy to your muscles!',
    ],
    factsExplorer: [
      'Your heart has 4 chambers (two atria and two ventricles) with one-way valves that make the famous "lub-dub" sound.',
      'In a single day, your heart beats around 100,000 times and pumps roughly 7,000 liters of blood through your vessels.',
      'Your heart is positioned slightly left of center in your chest, guarded by your sturdy ribcage.',
    ],
  },
  {
    id: 'stomach',
    name: 'Stomach',
    color: '#f5a623',
    camPos: [0, -0.1, 3.9],
    camTarget: [0, -0.15, 0],
    stats: [
      { label: 'Job', value: 'Digests Food' },
      { label: 'Shape', value: 'Stretchy J' },
      { label: 'Digestion', value: '2–4 Hours' },
      { label: 'Power', value: 'Body Fuel' },
    ],
    factsJunior: [
      'Your stomach is a stretchy J-shaped pouch that mixes food like a gentle smoothie blender!',
      'It turns apples, sandwiches, and rice into tiny energy nutrients your body uses to grow tall.',
      'Next, food travels through your long coiled intestines so your body absorbs every good vitamin!',
    ],
    factsExplorer: [
      'Strong stomach muscles churn food with natural digestive juices and enzymes to break down proteins and nutrients.',
      'A protective mucus lining shields the stomach walls from its own acidic digestive juices.',
      'After leaving the stomach, nutrients are absorbed along roughly 6 meters of neatly folded small intestine.',
    ],
  },
];

const PLANT_PARTS = [
  {
    id: 'flower',
    name: 'Sunflower & Seeds',
    color: '#f5a623',
    stats: [
      { label: 'Job', value: 'Makes Seeds' },
      { label: 'Helpers', value: 'Bees & Butterflies' },
      { label: 'Petals', value: 'Bright Yellow' },
      { label: 'Superpower', value: 'Tracks Sun!' },
    ],
    factsJunior: [
      'Bright yellow petals attract friendly bees and butterflies to visit the flower!',
      'The fuzzy brown center grows hundreds of tasty sunflower seeds that can sprout into brand-new plants!',
      'Young sunflowers slowly turn their faces to follow the warm Sun across the sky.',
    ],
    factsExplorer: [
      'A sunflower head is actually a cluster of hundreds of tiny florets packed in a mathematical Fibonacci spiral!',
      'Pollinators like honeybees carry pollen between flowers so the plant can form fertile seeds.',
      'Young buds exhibit heliotropism—tracking the Sun east to west during the day and resetting overnight.',
    ],
  },
  {
    id: 'leaves',
    name: 'Green Leaves',
    color: '#18a96b',
    stats: [
      { label: 'Job', value: 'Food Factory' },
      { label: 'Process', value: 'Photosynthesis' },
      { label: 'Takes In', value: 'Sunlight + CO₂' },
      { label: 'Releases', value: 'Fresh Oxygen!' },
    ],
    factsJunior: [
      'Green leaves act like tiny solar panels catching warm golden sunlight!',
      'Inside the leaves, sunlight + water + air mix together to cook sweet plant food!',
      'As a bonus gift, leaves breathe out fresh oxygen for people and animals to breathe!',
    ],
    factsExplorer: [
      'A green pigment called chlorophyll absorbs sunlight energy to power photosynthesis.',
      'Microscopic pores under each leaf called stomata open to take in carbon dioxide (CO₂) and release oxygen (O₂).',
      'Photosynthesis converts light energy into glucose sugar that fuels the whole plant.',
    ],
  },
  {
    id: 'stem',
    name: 'Sturdy Stem',
    color: '#22c55e',
    stats: [
      { label: 'Job', value: 'Water Elevator' },
      { label: 'Support', value: 'Stands Tall' },
      { label: 'Carries Up', value: 'Water & Minerals' },
      { label: 'Carries Down', value: 'Leaf Sugars' },
    ],
    factsJunior: [
      'The tall green stem works just like a drinking straw carrying water up from the roots to the leaves!',
      'It holds the flower and leaves high up so they can soak up plenty of sunshine.',
      'Watch the glowing blue water droplets traveling up the stem inside our 3D model!',
    ],
    factsExplorer: [
      'Inside the stem are two microscopic tube networks: xylem tubes carry water upward, and phloem tubes deliver sugars everywhere.',
      'Water climbs tall stems through capillary action and gentle suction as moisture evaporates from the leaves (transpiration).',
      'Strong cellulose cell walls let stems bend in the wind without snapping.',
    ],
  },
  {
    id: 'roots',
    name: 'Underground Roots',
    color: '#d97706',
    stats: [
      { label: 'Job', value: 'Anchor & Drink' },
      { label: 'Location', value: 'Inside Soil' },
      { label: 'Absorbs', value: 'Water + Minerals' },
      { label: 'Stores', value: 'Extra Food' },
    ],
    factsJunior: [
      'Peek through the cutaway glass pot! Roots spread out underground like tree branches.',
      'Roots drink cool rainwater and healthy minerals from the dark soil.',
      'They also hold onto the dirt tightly so strong winds cannot blow the plant away!',
    ],
    factsExplorer: [
      'Tiny microscopic root hairs dramatically increase surface area to soak up water and dissolved soil minerals.',
      'Roots anchor plants firmly against storms and even help hold hillsides together to prevent soil erosion.',
      'Many plants (like carrots and sweet potatoes) store extra winter energy right inside their roots!',
    ],
  },
];

const BIO_QUIZ = [
  {
    question: 'Which organ is a strong muscle that pumps blood around your whole body?',
    options: ['Brain', 'Heart', 'Stomach', 'Roots'],
    answerIndex: 1,
    highlightId: 'heart',
    hint: 'Listen closely to your chest for the "lub-dub" beat!',
    explain: 'Your heart pumps blood around 100,000 times every single day.',
  },
  {
    question: 'Which two spongy organs pull fresh oxygen from the air when you breathe in?',
    options: ['Lungs', 'Stomach', 'Brain', 'Leaves'],
    answerIndex: 0,
    highlightId: 'lungs',
    hint: 'They gently expand and shrink inside your chest!',
    explain: 'Your lungs deliver oxygen into your blood and breathe out CO₂.',
  },
  {
    question: 'Which part of a plant catches sunlight to make food through photosynthesis?',
    options: ['Roots', 'Green Leaves', 'Soil', 'Pots'],
    answerIndex: 1,
    highlightId: 'leaves',
    hint: 'They act like green solar panels!',
    explain: 'Green leaves use chlorophyll and sunlight to make sugar and fresh oxygen.',
  },
  {
    question: 'Which part of a plant drinks water underground and anchors it in the soil?',
    options: ['Petals', 'Roots', 'Seeds', 'Branches'],
    answerIndex: 1,
    highlightId: 'roots',
    hint: 'Peek inside the cutaway glass pot!',
    explain: 'Roots absorb water and minerals while holding the plant steady.',
  },
];

export function mountBiologyWorld(container) {
  let mode = 'body'; // 'body' | 'plant' | 'quiz'
  let selectedOrganId = 'heart';
  let selectedPlantId = 'leaves';
  let paused = false;
  let showLabels = true;
  let viewport = null;

  const studio = createStudioShell(container, {
    worldTitle: 'Human Body & Plant Nature',
    themeClass: 'theme-biology',
    activeMode: mode,
    modes: [
      { id: 'body', label: 'Human Body' },
      { id: 'plant', label: 'Sunflower Plant' },
      { id: 'quiz', label: t('quizMode'), isQuiz: true },
    ],
    initialPrompt: 'Tap any glowing organ inside the 3D body to see how it works!',
    onModeChange: (m) => {
      mode = m;
      rebuildMode();
    },
    onZoomIn: () => viewport?.zoomBy(0.8),
    onZoomOut: () => viewport?.zoomBy(1.25),
    onReset: () => {
      if (mode === 'plant') viewport?.flyTo([0, 1.35, 7.2], [0, 0.52, 0], 0.8);
      else viewport?.flyTo([0, 1.1, 6.8], [0, 0.72, 0], 0.8);
    },
    onTogglePause: () => {
      paused = !paused;
      return paused;
    },
    onToggleLabels: () => {
      showLabels = !showLabels;
      return showLabels;
    },
  });

  viewport = new WorldViewport(studio.canvasMount, {
    cameraPos: [0, 1.1, 6.8],
    target: [0, 0.72, 0],
    minDistance: 2.8,
    maxDistance: 11,
  });

  const hemi = new THREE.HemisphereLight(0xffffff, 0xcce8d3, 1.25);
  const sun = new THREE.DirectionalLight(0xfffaf0, 1.35);
  sun.position.set(5, 9, 7);
  const fill = new THREE.DirectionalLight(0xd1fae5, 0.55);
  fill.position.set(-6, 2, -4);
  viewport.scene.add(hemi, sun, fill);

  const bodyRoot = new THREE.Group();
  const plantRoot = new THREE.Group();
  const bioMotes = createAmbientMotes(34, { x: 3.8, y: 3.0, z: 3.8 }, ['#86efac', '#fde047', '#ffffff', '#67e8f9'], 0.13);
  viewport.scene.add(bodyRoot, plantRoot, bioMotes);

  // =========================================================================
  // 1. Stylized Friendly Translucent Medical-Glass 3D Human Body + Animated Organs
  // =========================================================================
  const shellMat = new THREE.MeshPhysicalMaterial({
    color: 0xdff2fc,
    transparent: true,
    opacity: 0.28,
    roughness: 0.12,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1,
    depthWrite: false,
  });

  const headShell = new THREE.Mesh(new THREE.SphereGeometry(0.62, 32, 32), shellMat);
  headShell.position.y = 2.08;
  const neckShell = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.32, 20), shellMat);
  neckShell.position.y = 1.42;
  const torsoShell = new THREE.Mesh(new THREE.CapsuleGeometry(0.78, 1.25, 16, 32), shellMat);
  torsoShell.scale.set(1.06, 1, 0.72);
  torsoShell.position.y = 0.35;

  const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 1.05, 10, 16), shellMat);
  armL.position.set(-1.05, 0.48, 0);
  armL.rotation.z = 0.14;
  const armR = armL.clone();
  armR.position.x = 1.05;
  armR.rotation.z = -0.14;

  const baseDisc = createStudioPedestal(1.55, { topColor: 0xfaf7f0, rimColor: 0x18a96b, height: 0.18 });
  baseDisc.position.y = -1.18;
  bodyRoot.add(headShell, neckShell, torsoShell, armL, armR, baseDisc);

  // Subtle decorative ribcage arcs
  for (let i = 0; i < 4; i++) {
    const rib = new THREE.Mesh(
      new THREE.TorusGeometry(0.56 - i * 0.03, 0.022, 8, 28, Math.PI * 1.45),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.42 })
    );
    rib.position.set(0, 1.08 - i * 0.2, 0.02);
    rib.rotation.x = Math.PI / 2;
    rib.rotation.z = -Math.PI * 0.22;
    bodyRoot.add(rib);
  }

  // Organ Meshes
  const organMeshes = new Map();

  // Brain
  const brainGrp = new THREE.Group();
  const brainMat = new THREE.MeshPhysicalMaterial({ color: 0xf472b6, roughness: 0.28, clearcoat: 0.65 });
  const lobeL = new THREE.Mesh(new THREE.SphereGeometry(0.29, 24, 24), brainMat);
  lobeL.scale.set(0.85, 0.9, 1.15);
  lobeL.position.set(-0.14, 0, 0);
  const lobeR = lobeL.clone();
  lobeR.position.x = 0.14;
  brainGrp.add(lobeL, lobeR);
  brainGrp.position.set(0, 2.12, 0);
  brainGrp.userData.pickId = 'brain';
  bodyRoot.add(brainGrp);
  organMeshes.set('brain', brainGrp);

  // Lungs
  const lungsGrp = new THREE.Group();
  const lungMat = new THREE.MeshPhysicalMaterial({ color: 0x14b8a6, roughness: 0.28, clearcoat: 0.6 });
  const lungL = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.48, 12, 20), lungMat);
  lungL.position.set(-0.34, 0, -0.02);
  lungL.rotation.z = 0.12;
  const lungR = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.44, 12, 20), lungMat);
  lungR.position.set(0.34, 0.02, -0.02);
  lungR.rotation.z = -0.12;
  const trachea = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, 0.55, 12),
    new THREE.MeshStandardMaterial({ color: 0x99f6e4, roughness: 0.4 })
  );
  trachea.position.y = 0.46;
  lungsGrp.add(lungL, lungR, trachea);
  lungsGrp.position.set(0, 0.85, 0);
  lungsGrp.userData.pickId = 'lungs';
  bodyRoot.add(lungsGrp);
  organMeshes.set('lungs', lungsGrp);

  // Heart (Sculpted friendly 3D heart slightly left of center + subtle Fresnel pulse halo)
  const heartGrp = new THREE.Group();
  const heartMat = new THREE.MeshPhysicalMaterial({
    color: 0xef4444,
    roughness: 0.18,
    clearcoat: 0.9,
    emissive: 0x991b1b,
    emissiveIntensity: 0.22,
  });
  const hMain = new THREE.Mesh(new THREE.SphereGeometry(0.21, 28, 28), heartMat);
  hMain.scale.set(0.95, 1.18, 0.88);
  const hTop = new THREE.Mesh(new THREE.SphereGeometry(0.14, 22, 22), heartMat);
  hTop.position.set(-0.08, 0.12, 0);
  const aorta = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.04, 12, 24, Math.PI), heartMat);
  aorta.position.set(0.02, 0.22, 0);
  const heartHalo = createFresnelGlowMesh(0.32, 0xf87171, 0.55, 2.5);
  heartGrp.add(hMain, hTop, aorta, heartHalo);
  heartGrp.position.set(0.14, 0.76, 0.2);
  heartGrp.rotation.z = -0.22;
  heartGrp.userData.pickId = 'heart';
  bodyRoot.add(heartGrp);
  organMeshes.set('heart', heartGrp);

  // Glowing oxygen & blood pulse beads circulating between the Lungs and Beating Heart!
  const bloodBeads = [];
  for (let i = 0; i < 6; i++) {
    const bead = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 10, 10),
      new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xf87171 : 0x38bdf8 })
    );
    bead.userData.phase = (i / 6) * Math.PI * 2;
    bodyRoot.add(bead);
    bloodBeads.push(bead);
  }

  // Stomach & Digestion
  const stomachGrp = new THREE.Group();
  const stomachMat = new THREE.MeshStandardMaterial({ color: 0xf5a623, roughness: 0.42 });
  const pouch = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.34, 12, 20), stomachMat);
  pouch.position.set(0.14, 0.14, 0.08);
  pouch.rotation.z = 0.72;
  const coil = new THREE.Mesh(
    new THREE.TorusKnotGeometry(0.22, 0.065, 48, 10, 2, 3),
    new THREE.MeshStandardMaterial({ color: 0xfb923c, roughness: 0.48 })
  );
  coil.scale.set(1.2, 0.72, 0.65);
  coil.position.set(0, -0.28, 0.05);
  stomachGrp.add(pouch, coil);
  stomachGrp.position.set(0, -0.08, 0);
  stomachGrp.userData.pickId = 'stomach';
  bodyRoot.add(stomachGrp);
  organMeshes.set('stomach', stomachGrp);

  // =========================================================================
  // 2. Cutaway 3D Sunflower & Photosynthesis Model
  // =========================================================================
  const plantMeshes = new Map();

  // Clear Glass Terrarium Pot + Soil
  const potGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, 0.85, 1.35, 44, 1, true),
    new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.34,
      roughness: 0.06,
      clearcoat: 1.0,
      side: THREE.DoubleSide,
    })
  );
  potGlass.position.y = -1.0;
  const soil = new THREE.Mesh(
    new THREE.CylinderGeometry(1.06, 0.8, 1.12, 32),
    new THREE.MeshStandardMaterial({
      color: 0x6b4423,
      transparent: true,
      opacity: 0.48,
      roughness: 0.9,
      depthWrite: false,
    })
  );
  soil.position.y = -1.06;
  plantRoot.add(potGlass, soil);

  // Roots
  const rootsGrp = new THREE.Group();
  const rootMat = new THREE.MeshStandardMaterial({ color: 0xf5c070, roughness: 0.6 });
  for (let i = 0; i < 7; i++) {
    const angle = (i / 7) * Math.PI * 2;
    const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.015, 0.95, 10), rootMat);
    branch.position.set(Math.cos(angle) * 0.32, -1.05, Math.sin(angle) * 0.32);
    branch.rotation.z = -Math.cos(angle) * 0.62;
    branch.rotation.x = Math.sin(angle) * 0.62;
    rootsGrp.add(branch);
  }
  rootsGrp.userData.pickId = 'roots';
  plantRoot.add(rootsGrp);
  plantMeshes.set('roots', rootsGrp);

  // Stem
  const stemGrp = new THREE.Group();
  const stemMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.13, 2.35, 18),
    new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.5 })
  );
  stemMesh.position.y = 0.65;
  stemGrp.add(stemMesh);
  stemGrp.userData.pickId = 'stem';
  plantRoot.add(stemGrp);
  plantMeshes.set('stem', stemGrp);

  // Leaves
  const leavesGrp = new THREE.Group();
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.42 });
  [
    { x: -0.62, y: 0.45, rz: 0.65 },
    { x: 0.62, y: 0.85, rz: -0.65 },
    { x: -0.45, y: 1.15, rz: 0.45 },
  ].forEach((lf) => {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 16), leafMat);
    leaf.scale.set(1.2, 0.2, 0.65);
    leaf.position.set(lf.x, lf.y, 0.08);
    leaf.rotation.z = lf.rz;
    leavesGrp.add(leaf);
  });
  leavesGrp.userData.pickId = 'leaves';
  plantRoot.add(leavesGrp);
  plantMeshes.set('leaves', leavesGrp);

  // Blooming Sunflower Head
  const flowerGrp = new THREE.Group();
  flowerGrp.position.set(0, 1.92, 0.08);
  const centerDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.46, 0.22, 28),
    new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.85 })
  );
  centerDisc.rotation.x = Math.PI / 2;
  flowerGrp.add(centerDisc);

  const petalMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.38 });
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const petal = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), petalMat);
    petal.scale.set(1.45, 0.55, 0.28);
    petal.position.set(Math.cos(a) * 0.64, Math.sin(a) * 0.64, -0.02);
    petal.rotation.z = a;
    flowerGrp.add(petal);
  }
  flowerGrp.userData.pickId = 'flower';
  plantRoot.add(flowerGrp);
  plantMeshes.set('flower', flowerGrp);

  // Animated rising blue water droplets along stem!
  const droplets = [];
  for (let i = 0; i < 6; i++) {
    const drop = new THREE.Mesh(
      new THREE.SphereGeometry(0.065, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    drop.userData.phase = i / 6;
    plantRoot.add(drop);
    droplets.push(drop);
  }

  // Cheerful glowing mini sun + Fresnel solar corona in upper right corner of plant scene
  const miniSun = new THREE.Mesh(
    new THREE.SphereGeometry(0.44, 28, 28),
    new THREE.MeshBasicMaterial({ color: 0xffd166 })
  );
  miniSun.position.set(2.3, 2.55, -0.5);
  const miniSunGlow = createFresnelGlowMesh(0.68, 0xfbbf24, 0.85, 2.2);
  miniSunGlow.position.copy(miniSun.position);
  plantRoot.add(miniSun, miniSunGlow);

  function selectOrgan(id, fly = true) {
    const organ = ORGANS.find((o) => o.id === id) || ORGANS[0];
    selectedOrganId = organ.id;
    recordDiscovery(`biology:${organ.id}`, organ.name);

    studio.bottomDock.querySelectorAll('[data-bio-id]').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.bioId === id);
    });

    const facts = state.level === 'junior' ? organ.factsJunior : organ.factsExplorer;
    renderInspectorCard(studio.drawerContent, {
      eyebrow: 'Human Body Explorer',
      title: organ.name,
      stats: organ.stats,
      facts,
      speechText: `The ${organ.name}. ${facts.join(' ')}`,
    });

    if (fly) viewport.flyTo(organ.camPos, organ.camTarget, 0.8);
  }

  function selectPlantPart(id) {
    const part = PLANT_PARTS.find((p) => p.id === id) || PLANT_PARTS[0];
    selectedPlantId = part.id;
    recordDiscovery(`biology:${part.id}`, part.name);

    studio.bottomDock.querySelectorAll('[data-bio-id]').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.bioId === id);
    });

    const facts = state.level === 'junior' ? part.factsJunior : part.factsExplorer;
    renderInspectorCard(studio.drawerContent, {
      eyebrow: 'Plant Biology Lab',
      title: part.name,
      stats: part.stats,
      facts,
      speechText: `${part.name}. ${facts.join(' ')}`,
    });
  }

  function renderDock(items, activeId, onSelect) {
    studio.bottomDock.innerHTML = `
      <div class="dock-bar" role="listbox">
        ${items
          .map(
            (it) => `
          <button type="button" class="dock-chip ${activeId === it.id ? 'is-active' : ''}" data-bio-id="${it.id}">
            <span class="dock-chip-dot" style="background:${it.color}"></span>
            <span>${it.name}</span>
          </button>`
          )
          .join('')}
      </div>
    `;
    studio.bottomDock.querySelectorAll('[data-bio-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        playChime('tap');
        onSelect(btn.dataset.bioId);
      });
    });
  }

  function rebuildMode() {
    studio.labelsLayer.innerHTML = '';
    viewport.clickables = [];

    if (mode === 'body') {
      bodyRoot.visible = true;
      plantRoot.visible = false;
      organMeshes.forEach((m) => viewport.clickables.push(m));
      viewport.flyTo([0, 1.1, 6.8], [0, 0.72, 0], 0.8);
      studio.setPrompt('Tap any glowing organ inside the 3D body to watch it work!');
      renderDock(ORGANS, selectedOrganId, (id) => selectOrgan(id, true));
      selectOrgan(selectedOrganId, false);
    } else if (mode === 'plant') {
      bodyRoot.visible = false;
      plantRoot.visible = true;
      plantMeshes.forEach((m) => viewport.clickables.push(m));
      viewport.flyTo([0, 1.35, 7.2], [0, 0.52, 0], 0.8);
      studio.setPrompt('Watch blue water droplets climb from the roots up to the sunflower!');
      renderDock(PLANT_PARTS, selectedPlantId, (id) => selectPlantPart(id));
      selectPlantPart(selectedPlantId);
    } else {
      bodyRoot.visible = true;
      plantRoot.visible = false;
      studio.bottomDock.innerHTML = '';
      studio.setPrompt('Biology Quiz: Test what you learned about bodies and plants!');
      renderQuizDrawer(studio.drawerContent, BIO_QUIZ, (id) => {
        if (ORGANS.some((o) => o.id === id)) {
          bodyRoot.visible = true;
          plantRoot.visible = false;
          const o = ORGANS.find((x) => x.id === id);
          viewport.flyTo(o.camPos, o.camTarget, 0.8);
        } else {
          bodyRoot.visible = false;
          plantRoot.visible = true;
          viewport.flyTo([0, 1.35, 7.2], [0, 0.52, 0], 0.8);
        }
      });
    }
  }

  viewport.onPick = (pickId) => {
    playChime('discover');
    if (mode === 'body') selectOrgan(pickId, true);
    else if (mode === 'plant') selectPlantPart(pickId);
  };

  viewport.onUpdate = (dt, elapsed) => {
    if (!paused) {
      // Realistic beating heart (double-pulse lub-dub!)
      const beatCycle = (elapsed * 1.25) % 1;
      const lubDub =
        beatCycle < 0.14
          ? 1 + Math.sin((beatCycle / 0.14) * Math.PI) * 0.16
          : beatCycle > 0.2 && beatCycle < 0.34
            ? 1 + Math.sin(((beatCycle - 0.2) / 0.14) * Math.PI) * 0.1
            : 1;
      heartGrp.scale.setScalar(lubDub);

      // Gentle rhythmic breathing lungs
      const breath = 1 + Math.sin(elapsed * 1.8) * 0.08;
      lungsGrp.scale.set(breath, 1 + Math.sin(elapsed * 1.8) * 0.04, breath);

      // Subtle brain shimmer & drifting botanical/lab motes
      brainGrp.scale.setScalar(1 + Math.sin(elapsed * 3) * 0.025);
      bioMotes.rotation.y += dt * 0.04;

      // Animate glowing blood/oxygen circulation beads looping between lungs & heart
      bloodBeads.forEach((b) => {
        const a = elapsed * 2.2 + b.userData.phase;
        b.position.set(Math.cos(a) * 0.42, 0.82 + Math.sin(a * 2) * 0.18, 0.14 + Math.sin(a) * 0.14);
      });

      // Rising water droplets in plant stem
      droplets.forEach((d) => {
        const p = (elapsed * 0.38 + d.userData.phase) % 1;
        d.position.set(
          Math.sin(p * Math.PI * 4) * 0.14,
          -1.15 + p * 2.55,
          0.16
        );
      });
      flowerGrp.rotation.z = Math.sin(elapsed * 1.2) * 0.05;
      miniSun.scale.setScalar(1 + Math.sin(elapsed * 2.6) * 0.06);
    }

    const activeLabels =
      mode === 'body'
        ? ORGANS.map((o) => ({
            id: o.id,
            label: o.name,
            color: o.color,
            offsetY: 14,
            getWorldPos: () => {
              const v = new THREE.Vector3();
              organMeshes.get(o.id).getWorldPosition(v);
              if (o.id === 'lungs') v.x -= 0.56;
              if (o.id === 'heart') v.x += 0.36;
              return v;
            },
            onClick: () => {
              playChime('tap');
              selectOrgan(o.id, true);
            },
          }))
        : mode === 'plant'
          ? PLANT_PARTS.map((p) => ({
              id: p.id,
              label: p.name,
              color: p.color,
              offsetY: 14,
              getWorldPos: () => {
                const v = new THREE.Vector3();
                plantMeshes.get(p.id).getWorldPosition(v);
                if (p.id === 'flower') v.set(0.95, 1.85, 0);
                if (p.id === 'roots') v.y = -1.05;
                if (p.id === 'stem') v.set(-0.45, 0.35, 0);
                if (p.id === 'leaves') v.set(0.9, 0.85, 0);
                return v;
              },
              onClick: () => {
                playChime('tap');
                selectPlantPart(p.id);
              },
            }))
          : [];

    viewport.updateLabels(
      studio.labelsLayer,
      activeLabels,
      mode === 'body' ? selectedOrganId : selectedPlantId,
      showLabels && mode !== 'quiz'
    );
  };

  rebuildMode();

  return () => {
    viewport.dispose();
  };
}
