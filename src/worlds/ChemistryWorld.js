// World 3: Chemistry & Molecules Lab (Big-to-Tiny Zoom + Live Solid/Liquid/Gas Simulator + Quiz)
import * as THREE from 'three';
import { state, recordDiscovery } from '../core/state.js';
import { playChime } from '../core/speech.js';
import { t } from '../data/i18n.js';
import {
  WorldViewport,
  createAmbientMotes,
  createStudioPedestal,
} from '../core/three-utils.js';
import { createStudioShell, renderInspectorCard, renderQuizDrawer } from '../components/StudioLayout.js';

const ATOM_COLORS = {
  O: { color: 0xef4444, r: 0.56, label: 'Oxygen (O)' },
  H: { color: 0xf8fafc, r: 0.36, label: 'Hydrogen (H)' },
  C: { color: 0x334155, r: 0.54, label: 'Carbon (C)' },
  Na: { color: 0x38bdf8, r: 0.44, label: 'Sodium (Na)' },
  Cl: { color: 0x22c55e, r: 0.52, label: 'Chlorine (Cl)' },
  He: { color: 0xf472b6, r: 0.62, label: 'Helium (He)' },
};

const SUBSTANCES = [
  {
    id: 'water',
    name: 'Water',
    formula: 'H₂O',
    everyday: 'Glass of Water',
    color: '#2589f5',
    stats: [
      { label: 'Formula', value: 'H₂O' },
      { label: 'Atoms', value: '3 (2 H + 1 O)' },
      { label: 'State at 20°C', value: 'Liquid' },
      { label: 'Shape', value: 'V-Bent (104.5°)' },
    ],
    factsJunior: [
      'Every tiny drop of water is made of billions of Mickey-Mouse-shaped H₂O molecules!',
      'Each water molecule has 1 red Oxygen atom holding hands with 2 white Hydrogen atoms.',
      'Water is super special—it can be solid ice, flowing liquid, or floating steam!',
    ],
    factsExplorer: [
      'Water’s bent 104.5° shape makes one side slightly positive and the other slightly negative (polar).',
      'That polarity lets water molecules stick together, creating surface tension so water striders can walk on ponds!',
      'Unlike most liquids, frozen water forms an open hexagonal crystal, which is why ice cubes float.',
    ],
    atoms: [
      { el: 'O', pos: [0, 0.25, 0] },
      { el: 'H', pos: [-0.82, -0.35, 0] },
      { el: 'H', pos: [0.82, -0.35, 0] },
    ],
    bonds: [[0, 1], [0, 2]],
  },
  {
    id: 'oxygen',
    name: 'Oxygen Air',
    formula: 'O₂',
    everyday: 'Fresh Air Bubble',
    color: '#ef4444',
    stats: [
      { label: 'Formula', value: 'O₂' },
      { label: 'Atoms', value: '2 Oxygen' },
      { label: 'Bond', value: 'Double Bond' },
      { label: 'In Air', value: '21%' },
    ],
    factsJunior: [
      'Oxygen is the invisible gas in the air that our lungs breathe in every single second!',
      'Two red Oxygen atoms hold on tight to each other as twins called O₂.',
      'Trees and green ocean plants make fresh oxygen for us using sunlight!',
    ],
    factsExplorer: [
      'Two oxygen atoms share four electrons in a strong double covalent bond (O=O).',
      'About 21% of Earth’s atmosphere is oxygen gas—just the right amount for animals to turn food into energy.',
      'High up in the sky, three oxygen atoms link into Ozone (O₃), protecting us from harsh UV rays.',
    ],
    atoms: [
      { el: 'O', pos: [-0.72, 0, 0] },
      { el: 'O', pos: [0.72, 0, 0] },
    ],
    bonds: [[0, 1, true]],
  },
  {
    id: 'co2',
    name: 'Fizzy CO₂',
    formula: 'CO₂',
    everyday: 'Sparkling Bubbles',
    color: '#0ea5a4',
    stats: [
      { label: 'Formula', value: 'CO₂' },
      { label: 'Atoms', value: '1 C + 2 O' },
      { label: 'Shape', value: 'Straight Line' },
      { label: 'Used By', value: 'Plants!' },
    ],
    factsJunior: [
      'Carbon dioxide makes the tickly fizzy bubbles inside sparkling water and soda!',
      'It is a straight line with 1 dark Carbon atom in the middle and 2 red Oxygen atoms on the sides.',
      'Plants breathe in CO₂ and turn it into leaves, fruit, and oxygen!',
    ],
    factsExplorer: [
      'Carbon dioxide forms a perfectly linear O=C=O molecule with two strong double bonds.',
      'When you exhale, your lungs release CO₂; plants absorb it during photosynthesis to build sugars.',
      'Frozen solid CO₂ is called "dry ice" because it turns directly from solid into misty gas without melting!',
    ],
    atoms: [
      { el: 'C', pos: [0, 0, 0] },
      { el: 'O', pos: [-1.25, 0, 0] },
      { el: 'O', pos: [1.25, 0, 0] },
    ],
    bonds: [[0, 1, true], [0, 2, true]],
  },
  {
    id: 'salt',
    name: 'Table Salt',
    formula: 'NaCl',
    everyday: 'Salt Crystal Cube',
    color: '#18a96b',
    stats: [
      { label: 'Formula', value: 'NaCl' },
      { label: 'Structure', value: 'Cubic Lattice' },
      { label: 'Elements', value: 'Sodium + Chlorine' },
      { label: 'Crystal', value: 'Tiny Cubes' },
    ],
    factsJunior: [
      'If you look closely at tiny grains of kitchen salt, every single one is a miniature cube!',
      'Blue Sodium atoms and green Chlorine atoms alternate like a 3D checkerboard.',
      'Ocean water tastes salty because tons of NaCl are dissolved inside it!',
    ],
    factsExplorer: [
      'Table salt is an ionic crystal: positively charged Sodium ions (Na⁺) and negatively charged Chloride ions (Cl⁻) snap together tightly.',
      'Because the atoms stack in neat 90° rows, salt naturally breaks and grows into tiny cubic crystals.',
      'Sodium and chlorine are reactive on their own, yet bonded together they make an essential nutrient our nerves need.',
    ],
    isLattice: 'salt',
  },
  {
    id: 'methane',
    name: 'Methane',
    formula: 'CH₄',
    everyday: 'Clean Flame Gas',
    color: '#f5a623',
    stats: [
      { label: 'Formula', value: 'CH₄' },
      { label: 'Atoms', value: '1 C + 4 H' },
      { label: 'Shape', value: 'Pyramid (Tetrahedron)' },
      { label: 'State', value: 'Gas' },
    ],
    factsJunior: [
      'Methane looks like a tiny 3D tripod with 1 Carbon in the middle and 4 white Hydrogens around it.',
      'It is the main gas in kitchen stoves that makes a cozy blue cooking flame.',
      'Methane gas in the sky of Uranus and Neptune gives those planets their icy blue color!',
    ],
    factsExplorer: [
      'Carbon forms four equal covalent bonds pointing to the corners of a regular tetrahedron (109.5° apart).',
      'Methane is the simplest hydrocarbon molecule and is produced both underground and naturally by microbes.',
      'On Saturn’s moon Titan, it is so cold (-179 °C) that methane rains from the sky and fills liquid lakes!',
    ],
    atoms: [
      { el: 'C', pos: [0, 0, 0] },
      { el: 'H', pos: [0, 1.05, 0] },
      { el: 'H', pos: [0.99, -0.35, 0] },
      { el: 'H', pos: [-0.49, -0.35, 0.86] },
      { el: 'H', pos: [-0.49, -0.35, -0.86] },
    ],
    bonds: [[0, 1], [0, 2], [0, 3], [0, 4]],
  },
  {
    id: 'diamond',
    name: 'Diamond',
    formula: 'C (Crystal)',
    everyday: 'Sparkling Gem',
    color: '#38bdf8',
    stats: [
      { label: 'Element', value: 'Pure Carbon' },
      { label: 'Hardness', value: '10 / 10 (Hardest!)' },
      { label: 'Bonds', value: '4 per Atom' },
      { label: 'Origin', value: 'Deep Earth' },
    ],
    factsJunior: [
      'A sparkling diamond is made from the exact same Carbon atoms as a black pencil lead!',
      'Deep underground, huge heat and pressure lock every Carbon atom into a super-strong 3D web.',
      'Because every atom is locked tightly in 4 directions, diamond is the hardest natural material on Earth!',
    ],
    factsExplorer: [
      'Every carbon atom in diamond bonds tetrahedrally to 4 neighbors, creating one giant rigid macromolecule.',
      'Graphite (in pencils) is also pure carbon, showing how atomic arrangement completely changes a material’s properties.',
      'Diamonds form 150 km beneath Earth’s surface under extreme pressure and rise upward inside ancient volcanic pipes.',
    ],
    isLattice: 'diamond',
  },
  {
    id: 'helium',
    name: 'Helium Balloon',
    formula: 'He',
    everyday: 'Floating Party Balloon',
    color: '#f472b6',
    stats: [
      { label: 'Formula', value: 'He (Solo Atom!)' },
      { label: 'Electrons', value: '2 Happy Electrons' },
      { label: 'Weight', value: 'Super Light!' },
      { label: 'Fun Fact', value: 'Floats Balloons!' },
    ],
    factsJunior: [
      'Helium is a super-lightweight shy atom that likes to float all by itself instead of holding hands with other atoms!',
      'Because Helium is much lighter than the air around us, party balloons filled with Helium zoom straight up to the ceiling!',
      'Funny fact: Scientists first discovered Helium on the SUN before anyone ever found it on Earth!',
    ],
    factsExplorer: [
      'Helium is a Noble Gas with a completely full outer shell of 2 electrons, so it almost never bonds with other elements.',
      'It is the second most abundant element in the entire universe—formed inside stars like our Sun by fusing hydrogen.',
      'Liquid helium is the coldest liquid used in science labs (-269 °C) and keeps giant MRI hospital magnets super-chilled!',
    ],
    atoms: [{ el: 'He', pos: [0, 0, 0] }],
    bonds: [],
  },
  {
    id: 'sugar',
    name: 'Sweet Sugar',
    formula: 'C₆H₁₂O₆',
    everyday: 'Sparkling Candy Crystal',
    color: '#fb923c',
    stats: [
      { label: 'Formula', value: 'C₆H₁₂O₆ (Glucose)' },
      { label: 'Shape', value: '6-Atom Ring!' },
      { label: 'Job', value: 'Brain & Body Fuel' },
      { label: 'Taste', value: 'Yummy Sweet!' },
    ],
    factsJunior: [
      'Sweet glucose sugar is built like a cute 6-sided bracelet made of Carbon and Oxygen atoms!',
      'Plants make glucose sugar out of sunlight, water, and air—that is why apples, mangoes, and bananas taste sweet!',
      'Your brain uses glucose as its favorite quick energy fuel to think, learn, and giggle!',
    ],
    factsExplorer: [
      'Glucose (C₆H₁₂O₆) forms a six-membered pyranose ring that cells break down during cellular respiration to power muscles and neurons.',
      'Every sweet fruit you eat stores solar energy captured inside these chemical bonds via photosynthesis!',
      'Table sugar (sucrose) is made by linking one glucose ring together with one fructose ring.',
    ],
    atoms: [
      { el: 'C', pos: [1.1, 0, 0] },
      { el: 'C', pos: [0.55, 0.95, 0.2] },
      { el: 'O', pos: [-0.55, 0.95, -0.2] },
      { el: 'C', pos: [-1.1, 0, 0.2] },
      { el: 'C', pos: [-0.55, -0.95, -0.2] },
      { el: 'C', pos: [0.55, -0.95, 0.2] },
      { el: 'O', pos: [1.95, 0.25, 0.2] },
      { el: 'H', pos: [2.4, -0.1, 0.35] },
    ],
    bonds: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 6], [6, 7]],
  },
];

const CHEM_QUIZ = [
  {
    question: 'Which atoms join together to make a single molecule of Water (H₂O)?',
    options: ['2 Hydrogen + 1 Oxygen', '2 Oxygen + 1 Carbon', '1 Sodium + 1 Chlorine', '4 Carbon atoms'],
    answerIndex: 0,
    highlightId: 'water',
    hint: 'Check the letters in H₂O!',
    explain: 'H₂O means 2 Hydrogen atoms bonded to 1 Oxygen atom.',
  },
  {
    question: 'What happens to water molecules when you heat them above 100 °C?',
    options: ['They freeze into a neat cube', 'They turn into fast-moving steam (gas)', 'They stop moving', 'They turn into salt'],
    answerIndex: 1,
    highlightId: 'water',
    hint: 'Try sliding the temperature up in States of Matter!',
    explain: 'Heat gives molecules energy to break free and zip around as gas!',
  },
  {
    question: 'Which crystal is made of pure Carbon atoms locked in a super-strong 3D network?',
    options: ['Table Salt', 'Oxygen Air', 'Diamond', 'Fizzy CO₂'],
    answerIndex: 2,
    highlightId: 'diamond',
    hint: 'It is the hardest natural gemstone on Earth!',
    explain: 'Diamond is pure carbon bonded in all four directions.',
  },
  {
    question: 'Which molecule makes the fizzy bubbles in sparkling water and helps plants grow?',
    options: ['Carbon Dioxide (CO₂)', 'Table Salt (NaCl)', 'Diamond', 'Methane'],
    answerIndex: 0,
    highlightId: 'co2',
    hint: 'Its straight shape is O=C=O!',
    explain: 'Plants absorb CO₂ and turn it into leaves and fresh oxygen.',
  },
];

export function mountChemistryWorld(container) {
  let mode = 'molecules'; // 'molecules' | 'states' | 'quiz'
  let selectedId = 'water';
  let zoomMix = 0.85; // 0 = Everyday macro object, 1 = 3D Atom Microscope
  let temperature = 22; // -20 .. 130 °C for States of Matter
  let paused = false;
  let showLabels = true;
  let viewport = null;

  const studio = createStudioShell(container, {
    worldTitle: 'Chemistry & Molecules Lab',
    themeClass: 'theme-chemistry',
    activeMode: mode,
    modes: [
      { id: 'molecules', label: 'Big-to-Tiny Zoom' },
      { id: 'states', label: 'Solid, Liquid, Gas' },
      { id: 'quiz', label: t('quizMode'), isQuiz: true },
    ],
    initialPrompt: 'Drag the zoom slider to shrink from an everyday object down to spinning 3D atoms!',
    onModeChange: (m) => {
      mode = m;
      rebuildMode();
    },
    onZoomIn: () => viewport?.zoomBy(0.8),
    onZoomOut: () => viewport?.zoomBy(1.25),
    onReset: () => viewport?.flyTo([0, 1.8, 6.2], [0, 0, 0], 0.8),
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
    cameraPos: [0, 1.8, 6.2],
    target: [0, 0, 0],
    minDistance: 2.8,
    maxDistance: 12,
  });

  // Bright crisp studio laboratory lighting
  const hemi = new THREE.HemisphereLight(0xffffff, 0xccece8, 1.25);
  const key = new THREE.DirectionalLight(0xffffff, 1.35);
  key.position.set(5, 8, 6);
  const rim = new THREE.DirectionalLight(0x99f6e4, 0.7);
  rim.position.set(-6, -2, -5);
  viewport.scene.add(hemi, key, rim);

  const moleculeRoot = new THREE.Group();
  const macroRoot = new THREE.Group();
  const statesRoot = new THREE.Group();
  const labPedestal = createStudioPedestal(2.35, { topColor: 0xf4fbfa, rimColor: 0x0ea5a4 });
  labPedestal.position.y = -2.15;
  const chemMotes = createAmbientMotes(36, { x: 4.4, y: 3.0, z: 4.4 }, ['#2dd4bf', '#38bdf8', '#ffffff'], 0.13);

  // Orbiting 3D glowing electrons whizzing gracefully around every molecule!
  const electronOrbitA = new THREE.Group();
  const eRingA = new THREE.Mesh(
    new THREE.TorusGeometry(2.15, 0.014, 10, 80),
    new THREE.MeshBasicMaterial({ color: 0x0ea5a4, transparent: true, opacity: 0.34 })
  );
  const eDotA = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 14), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
  eDotA.position.set(2.15, 0, 0);
  electronOrbitA.add(eRingA, eDotA);
  electronOrbitA.rotation.set(0.65, 0.25, 0);

  const electronOrbitB = new THREE.Group();
  const eRingB = new THREE.Mesh(
    new THREE.TorusGeometry(2.35, 0.014, 10, 80),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.28 })
  );
  const eDotB = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 14), new THREE.MeshBasicMaterial({ color: 0xfbbf24 }));
  eDotB.position.set(-2.35, 0, 0);
  electronOrbitB.add(eRingB, eDotB);
  electronOrbitB.rotation.set(-0.55, 0.45, 0.35);

  viewport.scene.add(labPedestal, chemMotes, moleculeRoot, macroRoot, statesRoot, electronOrbitA, electronOrbitB);

  // Build helper for brushed metallic cylinder bond between two 3D points
  function addBond(parent, p1, p2, isDouble = false) {
    const v1 = new THREE.Vector3(...p1);
    const v2 = new THREE.Vector3(...p2);
    const dir = v2.clone().sub(v1);
    const len = dir.length();
    const mid = v1.clone().add(v2).multiplyScalar(0.5);
    const quat = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      dir.clone().normalize()
    );
    const mat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.2, metalness: 0.65 });

    const offsets = isDouble ? [-0.09, 0.09] : [0];
    offsets.forEach((off) => {
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, len, 14), mat);
      cyl.position.copy(mid);
      cyl.quaternion.copy(quat);
      cyl.position.y += off;
      parent.add(cyl);
    });
  }

  let currentAtomAnchors = [];

  function buildSubstanceMeshes(sub) {
    while (moleculeRoot.children.length) moleculeRoot.remove(moleculeRoot.children[0]);
    while (macroRoot.children.length) macroRoot.remove(macroRoot.children[0]);
    currentAtomAnchors = [];

    // 1. Everyday Macro Object (Physical Glass, Refractive Crystal, Sparkling Water)
    if (sub.id === 'water') {
      const glass = new THREE.Mesh(
        new THREE.CylinderGeometry(1.15, 0.95, 2.1, 48, 1, true),
        new THREE.MeshPhysicalMaterial({
          color: 0xe0f2fe,
          transparent: true,
          opacity: 0.36,
          roughness: 0.05,
          clearcoat: 1.0,
          ior: 1.5,
          side: THREE.DoubleSide,
        })
      );
      const waterFill = new THREE.Mesh(
        new THREE.CylinderGeometry(1.06, 0.9, 1.45, 48),
        new THREE.MeshPhysicalMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.82,
          roughness: 0.08,
          clearcoat: 1.0,
        })
      );
      waterFill.position.y = -0.25;
      macroRoot.add(glass, waterFill);
    } else if (sub.id === 'salt') {
      const cube = new THREE.Mesh(
        new THREE.BoxGeometry(1.75, 1.75, 1.75),
        new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.14, clearcoat: 0.9, clearcoatRoughness: 0.1 })
      );
      cube.rotation.set(0.35, 0.5, 0);
      macroRoot.add(cube);
    } else if (sub.id === 'diamond') {
      const gem = new THREE.Mesh(
        new THREE.OctahedronGeometry(1.38, 0),
        new THREE.MeshPhysicalMaterial({
          color: 0xbae6fd,
          roughness: 0.04,
          metalness: 0.15,
          clearcoat: 1.0,
          transmission: 0.68,
          ior: 2.4,
          thickness: 1.4,
        })
      );
      macroRoot.add(gem);
    } else if (sub.id === 'helium') {
      // Glossy floating pink party balloon with curly string!
      const balloon = new THREE.Mesh(
        new THREE.SphereGeometry(1.12, 36, 36),
        new THREE.MeshPhysicalMaterial({ color: 0xf472b6, roughness: 0.12, clearcoat: 1.0 })
      );
      balloon.scale.set(0.92, 1.15, 0.92);
      balloon.position.y = 0.35;
      const knot = new THREE.Mesh(
        new THREE.ConeGeometry(0.14, 0.22, 14),
        new THREE.MeshStandardMaterial({ color: 0xec4899 })
      );
      knot.position.y = -0.95;
      const string = new THREE.Mesh(
        new THREE.CylinderGeometry(0.018, 0.018, 1.1, 8),
        new THREE.MeshStandardMaterial({ color: 0xfef08a })
      );
      string.position.y = -1.5;
      macroRoot.add(balloon, knot, string);
    } else if (sub.id === 'sugar') {
      // Sparkling candy sugar cube cluster!
      const sugarMat = new THREE.MeshPhysicalMaterial({ color: 0xffedd5, roughness: 0.18, clearcoat: 0.95 });
      [
        [0, 0, 0, 1.25],
        [0.85, -0.45, 0.55, 0.72],
        [-0.85, -0.5, -0.45, 0.68],
      ].forEach(([x, y, z, s]) => {
        const c = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), sugarMat);
        c.position.set(x, y, z);
        c.rotation.set(x * 0.4, y * 0.6, 0.25);
        macroRoot.add(c);
      });
    } else {
      // Translucent iridescent gas/bubble cluster
      for (let i = 0; i < 7; i++) {
        const bubble = new THREE.Mesh(
          new THREE.SphereGeometry(0.42 + (i % 3) * 0.18, 32, 32),
          new THREE.MeshPhysicalMaterial({
            color: new THREE.Color(sub.color),
            transparent: true,
            opacity: 0.62,
            roughness: 0.08,
            clearcoat: 1.0,
          })
        );
        const angle = (i / 7) * Math.PI * 2;
        bubble.position.set(Math.cos(angle) * 0.75, Math.sin(angle) * 0.65, (i % 2 - 0.5) * 0.6);
        macroRoot.add(bubble);
      }
    }

    // 2. 3D Molecule / Crystal Lattice
    if (sub.isLattice === 'salt') {
      const spacing = 0.82;
      for (let x = -1; x <= 1; x++) {
        for (let y = -1; y <= 1; y++) {
          for (let z = -1; z <= 1; z++) {
            const isNa = (x + y + z + 6) % 2 === 0;
            const info = isNa ? ATOM_COLORS.Na : ATOM_COLORS.Cl;
            const sphere = new THREE.Mesh(
              new THREE.SphereGeometry(info.r * 0.68, 22, 22),
              new THREE.MeshStandardMaterial({ color: info.color, roughness: 0.3 })
            );
            sphere.position.set(x * spacing, y * spacing, z * spacing);
            moleculeRoot.add(sphere);
            if (x === 1 && y === 1 && z === 1) {
              currentAtomAnchors.push({ id: 'na', label: 'Sodium (Na)', color: '#38bdf8', mesh: sphere });
            }
            if (x === 0 && y === 1 && z === 1) {
              currentAtomAnchors.push({ id: 'cl', label: 'Chlorine (Cl)', color: '#22c55e', mesh: sphere });
            }
          }
        }
      }
    } else if (sub.isLattice === 'diamond') {
      const pts = [
        [0, 0, 0],
        [0.85, 0.85, 0.85],
        [-0.85, -0.85, 0.85],
        [-0.85, 0.85, -0.85],
        [0.85, -0.85, -0.85],
        [1.65, 0.15, 0.15],
        [-1.65, 0.15, 0.15],
        [0.15, 1.65, -0.15],
        [0.15, -1.65, 0.15],
      ];
      const info = ATOM_COLORS.C;
      pts.forEach((p, i) => {
        const s = new THREE.Mesh(
          new THREE.SphereGeometry(0.36, 22, 22),
          new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.18, metalness: 0.25 })
        );
        s.position.set(...p);
        moleculeRoot.add(s);
        if (i === 0) currentAtomAnchors.push({ id: 'c0', label: info.label, color: '#38bdf8', mesh: s });
      });
      [[0, 1], [0, 2], [0, 3], [0, 4], [1, 5], [2, 6], [1, 7], [2, 8], [3, 7], [4, 5]].forEach(([a, b]) =>
        addBond(moleculeRoot, pts[a], pts[b])
      );
    } else {
      const meshes = sub.atoms.map((atom, idx) => {
        const info = ATOM_COLORS[atom.el];
        const sphere = new THREE.Mesh(
          new THREE.SphereGeometry(info.r, 36, 36),
          new THREE.MeshPhysicalMaterial({
            color: info.color,
            roughness: 0.16,
            metalness: 0.06,
            clearcoat: 0.95,
            clearcoatRoughness: 0.1,
          })
        );
        sphere.position.set(...atom.pos);
        moleculeRoot.add(sphere);
        currentAtomAnchors.push({
          id: `${sub.id}-${idx}`,
          label: info.label,
          color: `#${info.color.toString(16).padStart(6, '0')}`,
          mesh: sphere,
        });
        return sphere;
      });
      sub.bonds.forEach(([a, b, dbl]) => {
        addBond(moleculeRoot, sub.atoms[a].pos, sub.atoms[b].pos, !!dbl);
      });
      void meshes;
    }

    applyZoomMix();
  }

  function applyZoomMix() {
    // Smooth scale transition between macro object and 3D molecule
    const macroScale = Math.max(0.001, 1 - zoomMix * 1.15);
    const molScale = Math.max(0.001, (zoomMix - 0.15) * 1.18);
    macroRoot.scale.setScalar(macroScale);
    macroRoot.visible = zoomMix < 0.88;
    moleculeRoot.scale.setScalar(molScale);
    moleculeRoot.visible = zoomMix > 0.16;
  }

  // Build States of Matter Chamber (27 live animated 3D particles!)
  const chamberBox = new THREE.Mesh(
    new THREE.BoxGeometry(4.0, 3.6, 4.0),
    new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.16,
      roughness: 0.1,
      side: THREE.DoubleSide,
    })
  );
  const chamberEdges = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(4.0, 3.6, 4.0)),
    new THREE.LineBasicMaterial({ color: 0x0ea5a4, transparent: true, opacity: 0.5 })
  );
  statesRoot.add(chamberBox, chamberEdges);

  const particles = [];
  const particleMat = new THREE.MeshPhysicalMaterial({
    color: 0x2589f5,
    roughness: 0.14,
    clearcoat: 0.95,
  });
  for (let i = 0; i < 27; i++) {
    const gx = (i % 3) - 1;
    const gy = Math.floor(i / 3) % 3 - 1;
    const gz = Math.floor(i / 9) - 1;
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.24, 20, 20), particleMat.clone());
    const home = new THREE.Vector3(gx * 0.72, gy * 0.72 - 0.55, gz * 0.72);
    mesh.position.copy(home);
    statesRoot.add(mesh);
    particles.push({
      mesh,
      home,
      vel: new THREE.Vector3(
        (Math.random() - 0.5) * 3.5,
        (Math.random() - 0.5) * 3.5,
        (Math.random() - 0.5) * 3.5
      ),
      phase: Math.random() * Math.PI * 2,
    });
  }

  function selectSubstance(id) {
    const sub = SUBSTANCES.find((s) => s.id === id) || SUBSTANCES[0];
    selectedId = sub.id;
    recordDiscovery(`chemistry:${sub.id}`, `${sub.name} (${sub.formula})`);
    studio.labelsLayer.innerHTML = '';
    buildSubstanceMeshes(sub);

    studio.bottomDock.querySelectorAll('[data-sub-id]').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.subId === id);
    });

    const facts = state.level === 'junior' ? sub.factsJunior : sub.factsExplorer;
    renderInspectorCard(studio.drawerContent, {
      eyebrow: `Molecule • ${sub.formula}`,
      title: sub.name,
      subtitle: `Everyday view: ${sub.everyday}`,
      stats: sub.stats,
      facts,
      speechText: `${sub.name}. ${facts.join(' ')}`,
    });
  }

  function renderMoleculesDock() {
    studio.bottomDock.innerHTML = `
      <div class="slider-dock-card">
        <span class="slider-label">Everyday</span>
        <input type="range" class="kid-slider" id="chem-zoom-slider" min="0" max="1" step="0.02" value="${zoomMix}" />
        <span class="slider-label">Atoms (3D)</span>
      </div>
      <div class="dock-bar" role="listbox" aria-label="Choose a substance">
        ${SUBSTANCES.map(
          (s) => `
          <button type="button" class="dock-chip ${selectedId === s.id ? 'is-active' : ''}" data-sub-id="${s.id}">
            <span class="dock-chip-dot" style="background:${s.color}"></span>
            <span>${s.name} (${s.formula})</span>
          </button>`
        ).join('')}
      </div>
    `;
    studio.bottomDock.querySelector('#chem-zoom-slider').addEventListener('input', (e) => {
      zoomMix = Number(e.target.value);
      applyZoomMix();
    });
    studio.bottomDock.querySelectorAll('[data-sub-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        playChime('tap');
        selectSubstance(btn.dataset.subId);
      });
    });
  }

  function updateStatesDrawer() {
    const stateName =
      temperature < 0 ? 'Solid (Ice)' : temperature < 100 ? 'Liquid (Water)' : 'Gas (Steam)';
    const facts =
      temperature < 0
        ? [
            'Below 0 °C, water freezes into solid ice!',
            'The molecules lock tightly in neat rows and can only wiggle in place.',
            'That is why an ice cube keeps its own solid shape.',
          ]
        : temperature < 100
          ? [
              'Between 0 °C and 99 °C, ice melts into flowing liquid water!',
              'Molecules have enough warmth to slide and tumble past each other.',
              'Liquid water pours smoothly and takes the shape of its cup.',
            ]
          : [
              'At 100 °C and above, water boils into invisible water vapor & steam!',
              'Super-energetic molecules zoom apart and bounce all around the whole container.',
              'Gases spread out to fill any space they are in!',
            ];

    renderInspectorCard(studio.drawerContent, {
      eyebrow: 'States of Matter Simulator',
      title: stateName,
      subtitle: `Current temperature: ${temperature} °C`,
      stats: [
        { label: 'Temperature', value: `${temperature} °C` },
        { label: 'Particle Speed', value: temperature < 0 ? 'Gentle Wiggle' : temperature < 100 ? 'Flowing' : 'Zooming Fast!' },
      ],
      facts,
      speechText: `${stateName} at ${temperature} degrees Celsius. ${facts.join(' ')}`,
      extraHTML: `
        <div class="control-section">
          <div class="control-section-title">Quick Presets</div>
          <div class="toggle-grid">
            <button type="button" class="toggle-pill-btn ${temperature < 0 ? 'is-active' : ''}" data-preset-temp="-15">Ice (-15°C)</button>
            <button type="button" class="toggle-pill-btn ${temperature >= 0 && temperature < 100 ? 'is-active' : ''}" data-preset-temp="25">Water (25°C)</button>
            <button type="button" class="toggle-pill-btn ${temperature >= 100 ? 'is-active' : ''}" data-preset-temp="120" style="grid-column:1/-1;">Steam (120°C)</button>
          </div>
        </div>
      `,
    });

    studio.drawerContent.querySelectorAll('[data-preset-temp]').forEach((btn) => {
      btn.addEventListener('click', () => {
        playChime('tap');
        temperature = Number(btn.dataset.presetTemp);
        const slider = studio.bottomDock.querySelector('#temp-slider');
        if (slider) slider.value = String(temperature);
        const valEl = studio.bottomDock.querySelector('#temp-readout');
        if (valEl) valEl.textContent = `${temperature} °C`;
        updateStatesDrawer();
      });
    });
  }

  function renderStatesDock() {
    studio.bottomDock.innerHTML = `
      <div class="slider-dock-card">
        <span class="slider-label">Cold (-20°C)</span>
        <input type="range" class="kid-slider" id="temp-slider" min="-20" max="130" step="1" value="${temperature}" />
        <span class="slider-label" id="temp-readout">${temperature} °C</span>
      </div>
    `;
    studio.bottomDock.querySelector('#temp-slider').addEventListener('input', (e) => {
      temperature = Number(e.target.value);
      studio.bottomDock.querySelector('#temp-readout').textContent = `${temperature} °C`;
      updateStatesDrawer();
    });
  }

  function rebuildMode() {
    studio.labelsLayer.innerHTML = '';
    if (mode === 'states') {
      moleculeRoot.visible = false;
      macroRoot.visible = false;
      statesRoot.visible = true;
      viewport.flyTo([0, 2.2, 7.2], [0, 0, 0], 0.75);
      studio.setPrompt('Slide the temperature from freezing Ice to boiling Steam and watch the 3D particles!');
      renderStatesDock();
      updateStatesDrawer();
    } else if (mode === 'quiz') {
      statesRoot.visible = false;
      zoomMix = 1;
      applyZoomMix();
      studio.setPrompt('Chemistry Lab Quiz: Pick the right answer to earn Explorer Stars!');
      studio.bottomDock.innerHTML = '';
      renderQuizDrawer(studio.drawerContent, CHEM_QUIZ, (subId) => {
        const sub = SUBSTANCES.find((s) => s.id === subId);
        if (sub) {
          buildSubstanceMeshes(sub);
          zoomMix = 1;
          applyZoomMix();
        }
      });
    } else {
      statesRoot.visible = false;
      viewport.flyTo([0, 1.8, 6.2], [0, 0, 0], 0.75);
      studio.setPrompt('Drag the zoom slider to shrink from an everyday object down to spinning 3D atoms!');
      renderMoleculesDock();
      selectSubstance(selectedId);
    }
  }

  viewport.onUpdate = (dt, elapsed) => {
    if (!paused) {
      chemMotes.rotation.y += dt * 0.045;
      electronOrbitA.visible = mode !== 'states' && zoomMix > 0.4;
      electronOrbitB.visible = electronOrbitA.visible;
      if (mode !== 'states') {
        moleculeRoot.rotation.y += dt * 0.45;
        moleculeRoot.position.y = Math.sin(elapsed * 2.0) * 0.1;
        macroRoot.rotation.y += dt * 0.35;
        macroRoot.position.y = Math.sin(elapsed * 1.8) * 0.09;
        electronOrbitA.rotation.z += dt * 1.65;
        electronOrbitB.rotation.z -= dt * 1.3;
      } else {
        // Animate 27 water particles according to temperature!
        const isSolid = temperature < 0;
        const isGas = temperature >= 100;
        const targetCol = isSolid ? 0x60a5fa : isGas ? 0x38bdf8 : 0x2589f5;

        particles.forEach((p) => {
          p.mesh.material.color.lerp(new THREE.Color(targetCol), dt * 4);
          if (isSolid) {
            const vib = 0.035;
            p.mesh.position.x = THREE.MathUtils.lerp(
              p.mesh.position.x,
              p.home.x + Math.sin(elapsed * 18 + p.phase) * vib,
              dt * 6
            );
            p.mesh.position.y = THREE.MathUtils.lerp(
              p.mesh.position.y,
              p.home.y + Math.cos(elapsed * 16 + p.phase) * vib,
              dt * 6
            );
            p.mesh.position.z = THREE.MathUtils.lerp(
              p.mesh.position.z,
              p.home.z + Math.sin(elapsed * 15 + p.phase) * vib,
              dt * 6
            );
          } else if (!isGas) {
            // Flowing liquid near bottom half of container
            p.mesh.position.x += Math.sin(elapsed * 2.2 + p.phase) * dt * 1.1;
            p.mesh.position.z += Math.cos(elapsed * 2.0 + p.phase * 1.3) * dt * 1.1;
            const targetY = -1.1 + ((Math.sin(elapsed * 1.6 + p.phase) + 1) * 0.55);
            p.mesh.position.y = THREE.MathUtils.lerp(p.mesh.position.y, targetY, dt * 2.4);
            p.mesh.position.x = THREE.MathUtils.clamp(p.mesh.position.x, -1.65, 1.65);
            p.mesh.position.z = THREE.MathUtils.clamp(p.mesh.position.z, -1.65, 1.65);
          } else {
            // Fast bouncing gas filling full chamber
            const speedMult = 1 + (temperature - 100) * 0.02;
            p.mesh.position.addScaledVector(p.vel, dt * speedMult);
            if (Math.abs(p.mesh.position.x) > 1.7) p.vel.x *= -1;
            if (Math.abs(p.mesh.position.y) > 1.5) p.vel.y *= -1;
            if (Math.abs(p.mesh.position.z) > 1.7) p.vel.z *= -1;
          }
        });
      }
    }

    const labelItems = currentAtomAnchors.map((a) => ({
      id: a.id,
      label: a.label,
      color: a.color,
      offsetY: 16,
      getWorldPos: () => {
        const v = new THREE.Vector3();
        a.mesh.getWorldPosition(v);
        return v;
      },
    }));

    viewport.updateLabels(
      studio.labelsLayer,
      labelItems,
      null,
      showLabels && mode === 'molecules' && zoomMix > 0.6
    );
  };

  rebuildMode();

  return () => {
    viewport.dispose();
  };
}
