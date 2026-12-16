// World 8: Dinosaur & Prehistoric 3D Park (5 Animated 3D Dinosaurs + Kid Scale Comparison + Fossil X-Ray Mode + Dino Quiz)
import * as THREE from 'three';
import { state, recordDiscovery } from '../core/state.js';
import { playChime } from '../core/speech.js';
import { t } from '../data/i18n.js';
import { WorldViewport, createAmbientMotes, createContactShadow } from '../core/three-utils.js';
import { createStudioShell, renderInspectorCard, renderQuizDrawer } from '../components/StudioLayout.js';

const DINOS = [
  {
    id: 'trex',
    name: 'Tyrannosaurus Rex',
    short: 'T-Rex',
    color: '#18a96b',
    era: 'Late Cretaceous (68M yrs ago)',
    diet: 'Meat-Eater (Carnivore)',
    heightM: 4.0,
    lengthM: 12.3,
    kidScaleFactor: 0.34,
    stats: [
      { label: 'Height', value: '4.0 meters' },
      { label: 'Length', value: '12.3 meters' },
      { label: 'Diet', value: 'Carnivore' },
      { label: 'Era', value: 'Cretaceous' },
    ],
    factsJunior: [
      'T-Rex means "Tyrant Lizard King"—it was as tall as a whole school bus standing on its wheels!',
      'Its teeth were as big as bananas, yet its tiny front arms were shorter than an adult human’s!',
      'Turn on "Compare to a Kid" below to see how tiny a person looks standing next to T-Rex!',
    ],
    factsExplorer: [
      'T-Rex had the strongest bite force of any known land animal—strong enough to crunch straight through solid bone.',
      'Its giant skull held a super-powered sense of smell and forward-facing eyes with sharper vision than a modern eagle.',
      'Even though its arms look small, fossil muscle scars show each arm could curl roughly 200 kilograms!',
    ],
  },
  {
    id: 'triceratops',
    name: 'Triceratops',
    short: 'Triceratops',
    color: '#e06d3b',
    era: 'Late Cretaceous (68M yrs ago)',
    diet: 'Plant-Eater (Herbivore)',
    heightM: 3.0,
    lengthM: 9.0,
    kidScaleFactor: 0.42,
    stats: [
      { label: 'Height', value: '3.0 meters' },
      { label: 'Horns', value: '3 Ivory Horns' },
      { label: 'Diet', value: 'Herbivore' },
      { label: 'Era', value: 'Cretaceous' },
    ],
    factsJunior: [
      '"Tri-ceratops" means "Three-Horned Face"—two long horns above its eyes and one horn on its nose!',
      'Its big bony neck shield acted like a built-in helmet to stay safe from T-Rex!',
      'It munched crunchy ferns and low palm leaves using a strong parrot-like beak.',
    ],
    factsExplorer: [
      'A Triceratops skull could grow over 2.5 meters long—nearly one-third of its entire body length!',
      'Inside its jaws were up to 800 slicing teeth arranged in rows; when old teeth wore down, new ones pushed right up.',
      'Scientists believe its giant frill also helped regulate body temperature and signal other Triceratops.',
    ],
  },
  {
    id: 'brachiosaurus',
    name: 'Brachiosaurus',
    short: 'Brachiosaurus',
    color: '#0ea5a4',
    era: 'Late Jurassic (154M yrs ago)',
    diet: 'Plant-Eater (Herbivore)',
    heightM: 12.0,
    lengthM: 22.0,
    kidScaleFactor: 0.16,
    stats: [
      { label: 'Height', value: '12 meters (4-story!)' },
      { label: 'Weight', value: '50+ Tons' },
      { label: 'Diet', value: 'Treetop Leaves' },
      { label: 'Era', value: 'Jurassic' },
    ],
    factsJunior: [
      'Brachiosaurus was a gentle giant whose long neck could peek right into a 4th-floor window!',
      'Unlike most dinosaurs, its front legs were taller than its back legs—just like a giraffe!',
      'It swallowed whole leaves from the very tops of giant prehistoric trees.',
    ],
    factsExplorer: [
      'Its name means "Arm Lizard" because its extra-long forelimbs sloped its back upward for effortless high browsing.',
      'To pump blood all the way up its 9-meter neck to its brain, Brachiosaurus needed an enormous, super-strong heart.',
      'It swallowed smooth stones called gastroliths to help grind tough pine needles inside its stomach.',
    ],
  },
  {
    id: 'stegosaurus',
    name: 'Stegosaurus',
    short: 'Stegosaurus',
    color: '#f5a623',
    era: 'Late Jurassic (150M yrs ago)',
    diet: 'Plant-Eater (Herbivore)',
    heightM: 4.0,
    lengthM: 9.0,
    kidScaleFactor: 0.36,
    stats: [
      { label: 'Back Plates', value: '17 Diamond Plates' },
      { label: 'Tail Spikes', value: '4 Spikes' },
      { label: 'Diet', value: 'Herbivore' },
      { label: 'Era', value: 'Jurassic' },
    ],
    factsJunior: [
      'Stegosaurus wore 17 big diamond-shaped plates down its back and 4 sharp spikes on its tail!',
      'Even though it was as big as a van, its brain was only about the size of a walnut!',
      'Its warm sun-catching back plates may have helped it warm up on chilly Jurassic mornings.',
    ],
    factsExplorer: [
      'Stegosaurus lived 80 million years BEFORE T-Rex—meaning humans live closer in time to T-Rex than T-Rex did to Stegosaurus!',
      'Paleontologists call its four tail spikes a "thagomizer," which it swung defensively against predators like Allosaurus.',
      'Blood vessel grooves inside fossilized plates suggest Stegosaurus could flush them with color or use them like solar radiators.',
    ],
  },
  {
    id: 'pteranodon',
    name: 'Pteranodon',
    short: 'Pteranodon',
    color: '#2589f5',
    era: 'Late Cretaceous (85M yrs ago)',
    diet: 'Fish-Eater (Piscivore)',
    heightM: 2.0,
    lengthM: 7.0,
    kidScaleFactor: 0.44,
    stats: [
      { label: 'Wingspan', value: '7 meters wide!' },
      { label: 'Group', value: 'Flying Reptile' },
      { label: 'Diet', value: 'Ocean Fish' },
      { label: 'Era', value: 'Cretaceous' },
    ],
    factsJunior: [
      'Pteranodon glided over prehistoric oceans with giant leathery wings wider than a car!',
      'Its cool long head crest acted like an airplane tail fin to help it steer smoothly in the wind.',
      'Fun surprise: Pteranodon wasn’t actually a dinosaur—it was a flying reptile cousin called a pterosaur!',
    ],
    factsExplorer: [
      'To stay light enough to soar on ocean updrafts, Pteranodon had hollow, air-filled bones as thin as playing cards!',
      'Its name means "Winged and Toothless"—it scooped fish from the sea in its long streamlined beak like a giant pelican.',
      'Pterosaurs were the very first vertebrates on Earth to evolve true powered flight.',
    ],
  },
  {
    id: 'ankylosaurus',
    name: 'Ankylosaurus',
    short: 'Ankylosaurus',
    color: '#d97706',
    era: 'Late Cretaceous (66M yrs ago)',
    diet: 'Plant-Eater (Herbivore)',
    heightM: 1.8,
    lengthM: 8.0,
    kidScaleFactor: 0.48,
    stats: [
      { label: 'Nickname', value: 'Dino Tank!' },
      { label: 'Tail Weapon', value: 'Giant Bone Club' },
      { label: 'Armor', value: 'Even Eyelids!' },
      { label: 'Diet', value: 'Low Ferns' },
    ],
    factsJunior: [
      'Ankylosaurus was a walking dinosaur tank—it even had bony armor plates protecting its EYELIDS!',
      'At the end of its tail was a giant bowling-ball club it swung like a baseball bat to bonk hungry T-Rexes!',
      'Funny fact: Even though it looked super tough, it was a gentle veggie-muncher!',
    ],
    factsExplorer: [
      'Ankylosaurus was covered in fused bony plates called osteoderms embedded right into its skin like natural chainmail.',
      'Its tail club weighed up to 30 kilograms and was powered by stiffened tail tendons that swung with bone-shattering force.',
      'It had a super-long twisted nose passage that acted like built-in air conditioning to cool its brain!',
    ],
  },
  {
    id: 'velociraptor',
    name: 'Velociraptor',
    short: 'Velociraptor',
    color: '#e11d48',
    era: 'Late Cretaceous (75M yrs ago)',
    diet: 'Meat-Eater (Carnivore)',
    heightM: 0.7,
    lengthM: 2.0,
    kidScaleFactor: 0.78,
    stats: [
      { label: 'Real Size', value: 'Big Turkey!' },
      { label: 'Coat', value: 'Colorful Feathers!' },
      { label: 'Top Speed', value: '40 km/h' },
      { label: 'Claw', value: 'Curved Toe Claw' },
    ],
    factsJunior: [
      'Funny surprise: In real life, Velociraptor was NOT huge like in movies—it was only as tall as a big feathery turkey!',
      'Turn on "Compare to a Kid" and laugh—YOU are actually taller than a real Velociraptor!',
      'It wore bright fluffy feathers on its arms and tail to help it balance while sprinting super fast!',
    ],
    factsExplorer: [
      'Fossilized quill knobs on Velociraptor arm bones prove it had real feathers—making it a close cousin of modern birds!',
      'Its name means "Swift Seizer," and it used a sharp curved sickle claw on each foot to catch desert prey in Mongolia.',
      'Unlike Jurassic Park’s giant raptors (which were modeled on Deinonychus), real Velociraptors weighed only about 15 kg!',
    ],
  },
];

const DINO_QUIZ = [
  {
    question: 'Which dinosaur had 3 iconic horns and a big bony neck shield?',
    options: ['Brachiosaurus', 'Triceratops', 'Stegosaurus', 'Pteranodon'],
    answerIndex: 1,
    highlightId: 'triceratops',
    hint: '"Tri" means three—like a tricycle!',
    explain: 'Triceratops had 3 horns and a protective bony frill.',
  },
  {
    question: 'Which gentle giant had a giraffe-like long neck tall enough to reach a 4th-floor window?',
    options: ['T-Rex', 'Brachiosaurus', 'Triceratops', 'Stegosaurus'],
    answerIndex: 1,
    highlightId: 'brachiosaurus',
    hint: 'Its front legs were taller than its back legs!',
    explain: 'Brachiosaurus stood up to 12 meters tall to nibble treetop leaves.',
  },
  {
    question: 'Which armored Jurassic dinosaur wore 17 diamond plates on its back and 4 tail spikes?',
    options: ['Stegosaurus', 'Pteranodon', 'T-Rex', 'Brachiosaurus'],
    answerIndex: 0,
    highlightId: 'stegosaurus',
    hint: 'Its brain was only the size of a walnut!',
    explain: 'Stegosaurus had 17 dorsal plates and 4 defensive tail spikes.',
  },
  {
    question: 'What was Pteranodon’s special flying secret that kept it super light in the air?',
    options: ['Helium balloons', 'Hollow, air-filled bones', 'Rocket boosters', 'Heavy stone wings'],
    answerIndex: 1,
    highlightId: 'pteranodon',
    hint: 'Modern birds share this clever lightweight skeleton trick!',
    explain: 'Hollow air-filled bones let Pteranodon glide effortlessly with a 7-meter wingspan!',
  },
];

export function mountDinosaurWorld(container) {
  let mode = 'explore'; // 'explore' | 'fossil' | 'quiz'
  let selectedId = 'trex';
  let showKidCompare = true;
  let paused = false;
  let viewport = null;

  const studio = createStudioShell(container, {
    worldTitle: 'Dinosaur & Prehistoric Park',
    themeClass: 'theme-dino',
    activeMode: mode,
    modes: [
      { id: 'explore', label: 'Living Dinos' },
      { id: 'fossil', label: 'Fossil X-Ray' },
      { id: 'quiz', label: t('quizMode'), isQuiz: true },
    ],
    showLabels: false,
    initialPrompt: 'Spin the prehistoric island! Compare each dinosaur to a real kid or switch to Fossil X-Ray!',
    onModeChange: (m) => {
      mode = m;
      rebuildMode();
    },
    onZoomIn: () => viewport?.zoomBy(0.8),
    onZoomOut: () => viewport?.zoomBy(1.25),
    onReset: () => viewport?.flyTo([0, 2.8, 7.2], [0, 0.5, 0], 0.8),
    onTogglePause: () => {
      paused = !paused;
      return paused;
    },
  });

  viewport = new WorldViewport(studio.canvasMount, {
    cameraPos: [0, 2.8, 7.2],
    target: [0, 0.5, 0],
    minDistance: 3.4,
    maxDistance: 13,
  });

  const hemi = new THREE.HemisphereLight(0xfffbeb, 0xb7e4c7, 1.25);
  const sun = new THREE.DirectionalLight(0xfff5db, 1.45);
  sun.position.set(7, 11, 8);
  sun.castShadow = true;
  const fill = new THREE.DirectionalLight(0xbae6fd, 0.45);
  fill.position.set(-6, 3, -5);
  viewport.scene.add(hemi, sun, fill);

  // Prehistoric Island Base (Grass + Layered Earth Cutaway + Turquoise Lagoon + Smoking Volcano & Palms)
  const islandGroup = new THREE.Group();
  const dirtLayer = new THREE.Mesh(
    new THREE.CylinderGeometry(3.8, 3.45, 0.56, 52),
    new THREE.MeshStandardMaterial({ color: 0x8d5b3c, roughness: 0.9 })
  );
  dirtLayer.position.y = -1.48;
  const rockRim = new THREE.Mesh(
    new THREE.CylinderGeometry(3.66, 3.42, 0.22, 52),
    new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.88 })
  );
  rockRim.position.y = -1.78;
  const grassTop = new THREE.Mesh(
    new THREE.CylinderGeometry(3.86, 3.82, 0.18, 52),
    new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.76 })
  );
  grassTop.position.y = -1.16;
  grassTop.receiveShadow = true;

  const islandShadow = createContactShadow(4.4, 0.2);
  islandShadow.position.y = -1.92;

  // Glossy Reflective Prehistoric Lagoon Pond
  const pond = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, 1.15, 0.05, 36),
    new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      roughness: 0.08,
      metalness: 0.06,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.88,
    })
  );
  pond.position.set(1.65, -1.06, 1.6);

  // Decorative Prehistoric Boulders
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.85 });
  [
    [-1.4, -0.96, 2.2, 0.36],
    [-1.05, -1.02, 2.45, 0.22],
    [2.65, -0.98, 0.55, 0.3],
    [-2.75, -1.0, -0.4, 0.28],
  ].forEach(([rx, ry, rz, rr]) => {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(rr, 0), rockMat);
    rock.position.set(rx, ry, rz);
    rock.scale.set(1.2, 0.72, 1.0);
    rock.rotation.set(rx, rz, 0.4);
    islandGroup.add(rock);
  });

  // Mini Background Volcano + Glowing Magma + Animated Smoke Puffs
  const volcano = new THREE.Mesh(
    new THREE.ConeGeometry(1.2, 1.9, 28),
    new THREE.MeshStandardMaterial({ color: 0x6b645f, roughness: 0.86 })
  );
  volcano.position.set(-2.2, -0.22, -1.9);
  const lavaCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.38, 0.26, 18),
    new THREE.MeshStandardMaterial({ color: 0xff6b4a, emissive: 0xff4500, emissiveIntensity: 0.95 })
  );
  lavaCap.position.set(-2.2, 0.68, -1.9);

  const smokePuffs = [];
  for (let i = 0; i < 5; i++) {
    const puff = new THREE.Mesh(
      new THREE.SphereGeometry(0.18 + i * 0.04, 14, 14),
      new THREE.MeshStandardMaterial({ color: 0xe7e5e4, transparent: true, opacity: 0.5, roughness: 1 })
    );
    puff.userData.phase = i / 5;
    islandGroup.add(puff);
    smokePuffs.push(puff);
  }

  // Stylized Ferns/Palms (with gentle jungle breeze sway!)
  const palmTops = [];
  const addPalm = (x, z, h = 1.4) => {
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.14, h, 12),
      new THREE.MeshStandardMaterial({ color: 0x854d0e, roughness: 0.85 })
    );
    trunk.position.set(x, -1.08 + h / 2, z);
    islandGroup.add(trunk);
    const crown = new THREE.Group();
    crown.position.set(x, -1.06 + h, z);
    const frondMat = new THREE.MeshPhysicalMaterial({ color: 0x16a34a, roughness: 0.48, clearcoat: 0.25 });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const frond = new THREE.Mesh(new THREE.SphereGeometry(0.44, 14, 12), frondMat);
      frond.scale.set(1.55, 0.18, 0.52);
      frond.position.set(Math.cos(a) * 0.44, 0, Math.sin(a) * 0.44);
      frond.rotation.y = -a;
      frond.rotation.z = -0.28;
      crown.add(frond);
    }
    islandGroup.add(crown);
    palmTops.push(crown);
  };
  addPalm(2.35, -1.5, 1.65);
  addPalm(-2.6, 0.9, 1.2);
  addPalm(0.3, -2.55, 1.45);

  const jungleMotes = createAmbientMotes(36, { x: 4.0, y: 2.6, z: 4.0 }, ['#fde047', '#bef264', '#ffffff'], 0.14);
  islandGroup.add(dirtLayer, rockRim, grassTop, islandShadow, pond, volcano, lavaCap);
  viewport.scene.add(islandGroup, jungleMotes);

  const dinoStage = new THREE.Group();
  const kidCompareGroup = new THREE.Group();
  viewport.scene.add(dinoStage, kidCompareGroup);

  // Build Cute Kid Scale Reference Figure (1.3m tall in real life!)
  const kidHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 20, 20),
    new THREE.MeshStandardMaterial({ color: 0xfde2c4, roughness: 0.55 })
  );
  kidHead.position.y = 1.08;
  const kidJacket = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.2, 0.42, 10, 18),
    new THREE.MeshStandardMaterial({ color: 0xff6b4a, roughness: 0.45 })
  );
  kidJacket.position.y = 0.62;
  const kidLegL = new THREE.Mesh(
    new THREE.CylinderGeometry(0.075, 0.065, 0.42, 12),
    new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.55 })
  );
  kidLegL.position.set(-0.09, 0.21, 0);
  const kidLegR = kidLegL.clone();
  kidLegR.position.x = 0.09;
  const kidBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.34, 0.05, 20),
    new THREE.MeshStandardMaterial({ color: 0xffd166 })
  );
  kidBase.position.y = 0.025;
  kidCompareGroup.add(kidHead, kidJacket, kidLegL, kidLegR, kidBase);
  kidCompareGroup.position.set(2.15, -1.07, 0.75);

  let animHooks = {};

  function buildDinoModel(dino, isFossil) {
    while (dinoStage.children.length) dinoStage.remove(dinoStage.children[0]);
    animHooks = {};

    const skinMat = new THREE.MeshPhysicalMaterial({
      color: isFossil ? 0x94a3b8 : new THREE.Color(dino.color),
      roughness: isFossil ? 0.25 : 0.4,
      clearcoat: isFossil ? 0.6 : 0.35,
      clearcoatRoughness: 0.25,
      transparent: isFossil,
      opacity: isFossil ? 0.24 : 1,
      depthWrite: !isFossil,
    });
    const boneMat = new THREE.MeshStandardMaterial({
      color: 0xfefce8,
      emissive: 0xfef08a,
      emissiveIntensity: 0.28,
      roughness: 0.38,
    });
    const accentMat = new THREE.MeshStandardMaterial({
      color: isFossil ? 0xfefce8 : 0xfef3c7,
      roughness: 0.45,
    });
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1a2538 });

    const root = new THREE.Group();
    root.position.y = -1.07;

    // Optional fossil spine & ribs inside every dinosaur when Fossil X-Ray is ON!
    const addSkeletonCore = (bodyY, bodyLen, ribsCount = 6) => {
      if (!isFossil) return;
      const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.05, bodyLen, 12), boneMat);
      spine.rotation.z = Math.PI / 2;
      spine.position.set(0, bodyY, 0);
      root.add(spine);
      for (let i = 0; i < ribsCount; i++) {
        const rx = -bodyLen * 0.35 + (i / (ribsCount - 1)) * bodyLen * 0.7;
        const rib = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.035, 8, 20, Math.PI * 1.45), boneMat);
        rib.position.set(rx, bodyY - 0.14, 0);
        rib.rotation.y = Math.PI / 2;
        rib.rotation.z = -Math.PI * 0.22;
        root.add(rib);
      }
    };

    if (dino.id === 'trex') {
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.58, 1.1, 14, 24), skinMat);
      body.rotation.z = Math.PI / 2 - 0.28;
      body.position.set(0, 1.42, 0);

      const legL = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.85, 10, 16), isFossil ? boneMat : skinMat);
      legL.position.set(-0.15, 0.56, 0.34);
      const legR = legL.clone();
      legR.position.z = -0.34;

      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.38, 1.9, 14), isFossil ? boneMat : skinMat);
      tail.rotation.z = Math.PI / 2 + 0.16;
      tail.position.set(-1.42, 1.32, 0);

      const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.26, 8, 12), isFossil ? boneMat : skinMat);
      armL.position.set(0.62, 1.24, 0.36);
      armL.rotation.z = -0.7;
      const armR = armL.clone();
      armR.position.z = -0.36;

      const headGrp = new THREE.Group();
      headGrp.position.set(0.95, 2.08, 0);
      const upperJaw = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.44, 0.56), isFossil ? boneMat : skinMat);
      upperJaw.position.set(0.32, 0.12, 0);
      const lowerJaw = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.22, 0.46), isFossil ? boneMat : skinMat);
      lowerJaw.position.set(0.26, -0.18, 0);
      if (!isFossil) {
        const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 12), eyeMat);
        eyeL.position.set(0.24, 0.22, 0.29);
        const eyeR = eyeL.clone();
        eyeR.position.z = -0.29;
        headGrp.add(eyeL, eyeR);
      }
      // Cute ivory teeth
      for (let tIdx = 0; tIdx < 4; tIdx++) {
        const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.12, 8), accentMat);
        tooth.rotation.x = Math.PI;
        tooth.position.set(0.18 + tIdx * 0.18, -0.12, 0.2);
        const toothR = tooth.clone();
        toothR.position.z = -0.2;
        upperJaw.add(tooth, toothR);
      }
      headGrp.add(upperJaw, lowerJaw);
      root.add(body, legL, legR, tail, armL, armR, headGrp);
      addSkeletonCore(1.42, 1.5, 6);
      animHooks.trexJaw = lowerJaw;
      animHooks.tail = tail;
    } else if (dino.id === 'triceratops') {
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.62, 1.15, 14, 24), skinMat);
      body.rotation.z = Math.PI / 2;
      body.position.set(-0.1, 1.05, 0);
      [
        [0.45, 0.45, 0.36],
        [0.45, 0.45, -0.36],
        [-0.62, 0.45, 0.36],
        [-0.62, 0.45, -0.36],
      ].forEach(([x, y, z]) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.16, 0.9, 14), isFossil ? boneMat : skinMat);
        leg.position.set(x, y, z);
        root.add(leg);
      });
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.4, 14), isFossil ? boneMat : skinMat);
      tail.rotation.z = Math.PI / 2 + 0.2;
      tail.position.set(-1.35, 0.95, 0);

      const headGrp = new THREE.Group();
      headGrp.position.set(0.88, 1.2, 0);
      const frill = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.7, 0.14, 20), isFossil ? boneMat : skinMat);
      frill.rotation.z = Math.PI / 2 - 0.38;
      frill.position.set(-0.08, 0.28, 0);
      const snout = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.48, 0.56), isFossil ? boneMat : skinMat);
      snout.position.set(0.32, -0.02, 0);
      // 3 iconic horns!
      const h1 = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.72, 12), accentMat);
      h1.rotation.z = -Math.PI / 2 + 0.25;
      h1.position.set(0.58, 0.25, 0.2);
      const h2 = h1.clone();
      h2.position.z = -0.2;
      const hNose = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.34, 10), accentMat);
      hNose.rotation.z = -0.45;
      hNose.position.set(0.68, 0.26, 0);
      headGrp.add(frill, snout, h1, h2, hNose);
      root.add(body, tail, headGrp);
      addSkeletonCore(1.05, 1.5, 6);
      animHooks.head = headGrp;
    } else if (dino.id === 'brachiosaurus') {
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.75, 24, 24), skinMat);
      body.scale.set(1.35, 0.95, 0.85);
      body.position.set(-0.25, 1.25, 0);
      // Front legs taller than back legs!
      [
        [0.42, 0.72, 0.36, 1.45],
        [0.42, 0.72, -0.36, 1.45],
        [-0.82, 0.56, 0.34, 1.12],
        [-0.82, 0.56, -0.34, 1.12],
      ].forEach(([x, y, z, h]) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.16, h, 14), isFossil ? boneMat : skinMat);
        leg.position.set(x, y, z);
        root.add(leg);
      });
      const neckGrp = new THREE.Group();
      neckGrp.position.set(0.45, 1.55, 0);
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.34, 2.35, 16), isFossil ? boneMat : skinMat);
      neck.position.set(0.32, 1.05, 0);
      neck.rotation.z = -0.3;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 18, 18), isFossil ? boneMat : skinMat);
      head.scale.set(1.35, 0.88, 0.85);
      head.position.set(0.75, 2.15, 0);
      neckGrp.add(neck, head);
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.8, 14), isFossil ? boneMat : skinMat);
      tail.rotation.z = Math.PI / 2 + 0.3;
      tail.position.set(-1.65, 0.95, 0);
      root.add(body, neckGrp, tail);
      addSkeletonCore(1.25, 1.4, 6);
      animHooks.head = neckGrp;
    } else if (dino.id === 'stegosaurus') {
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.72, 24, 24), skinMat);
      body.scale.set(1.45, 0.95, 0.82);
      body.position.set(0, 1.05, 0);
      [
        [0.52, 0.42, 0.32, 0.84],
        [0.52, 0.42, -0.32, 0.84],
        [-0.52, 0.52, 0.34, 1.04],
        [-0.52, 0.52, -0.34, 1.04],
      ].forEach(([x, y, z, h]) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, h, 14), isFossil ? boneMat : skinMat);
        leg.position.set(x, y, z);
        root.add(leg);
      });
      // Iconic diamond dorsal plates!
      const plateMat = new THREE.MeshStandardMaterial({ color: isFossil ? 0xfefce8 : 0xe06d3b, roughness: 0.45 });
      for (let i = 0; i < 6; i++) {
        const plate = new THREE.Mesh(new THREE.OctahedronGeometry(0.28), plateMat);
        plate.scale.set(0.8, 1.25, 0.22);
        plate.position.set(-0.75 + i * 0.32, 1.68 + Math.sin((i / 5) * Math.PI) * 0.28, i % 2 === 0 ? 0.12 : -0.12);
        root.add(plate);
      }
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 16), isFossil ? boneMat : skinMat);
      head.scale.set(1.3, 0.78, 0.78);
      head.position.set(1.18, 0.9, 0);
      const tailGrp = new THREE.Group();
      tailGrp.position.set(-0.95, 1.02, 0);
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.45, 12), isFossil ? boneMat : skinMat);
      tail.rotation.z = Math.PI / 2 + 0.15;
      tail.position.set(-0.65, -0.08, 0);
      // 4 tail spikes (Thagomizer)
      for (let s = 0; s < 4; s++) {
        const spike = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.44, 8), accentMat);
        spike.position.set(-1.05 - (s % 2) * 0.22, 0.08, s < 2 ? 0.18 : -0.18);
        spike.rotation.x = s < 2 ? 0.75 : -0.75;
        tailGrp.add(spike);
      }
      tailGrp.add(tail);
      root.add(body, head, tailGrp);
      addSkeletonCore(1.05, 1.5, 6);
      animHooks.tail = tailGrp;
    } else if (dino.id === 'ankylosaurus') {
      // Walking Armored Dino Tank with swinging bone tail club!
      const shell = new THREE.Mesh(new THREE.SphereGeometry(0.88, 28, 24), skinMat);
      shell.scale.set(1.38, 0.68, 1.05);
      shell.position.set(0, 0.78, 0);
      [
        [0.58, 0.32, 0.48],
        [0.58, 0.32, -0.48],
        [-0.58, 0.32, 0.48],
        [-0.58, 0.32, -0.48],
      ].forEach(([x, y, z]) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.16, 0.64, 14), isFossil ? boneMat : skinMat);
        leg.position.set(x, y, z);
        root.add(leg);
      });
      // Armor studs & side spikes
      for (let i = 0; i < 6; i++) {
        const sx = -0.7 + i * 0.28;
        [-0.78, 0.78].forEach((sz) => {
          const sp = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.34, 8), accentMat);
          sp.position.set(sx, 0.72, sz);
          sp.rotation.x = sz > 0 ? Math.PI / 2 : -Math.PI / 2;
          root.add(sp);
        });
      }
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.38, 0.56), isFossil ? boneMat : skinMat);
      head.position.set(1.25, 0.76, 0);
      const tailGrp = new THREE.Group();
      tailGrp.position.set(-1.05, 0.68, 0);
      const tailRod = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 1.35, 12), isFossil ? boneMat : skinMat);
      tailRod.rotation.z = Math.PI / 2;
      tailRod.position.x = -0.65;
      const club = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), accentMat);
      club.scale.set(1.25, 0.85, 1.15);
      club.position.x = -1.38;
      tailGrp.add(tailRod, club);
      root.add(shell, head, tailGrp);
      addSkeletonCore(0.78, 1.6, 6);
      animHooks.tail = tailGrp;
    } else if (dino.id === 'velociraptor') {
      // Feathery Turkey-Sized Sprinter!
      const featherMat = new THREE.MeshPhysicalMaterial({ color: isFossil ? 0xfefce8 : 0xfbbf24, roughness: 0.4, clearcoat: 0.3 });
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.75, 14, 20), skinMat);
      body.rotation.z = Math.PI / 2 - 0.12;
      body.position.set(0, 0.92, 0);
      const legL = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.68, 10, 14), isFossil ? boneMat : skinMat);
      legL.position.set(-0.08, 0.42, 0.22);
      const legR = legL.clone();
      legR.position.z = -0.22;
      const headGrp = new THREE.Group();
      headGrp.position.set(0.72, 1.34, 0);
      const snout = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.28, 0.3), isFossil ? boneMat : skinMat);
      snout.position.set(0.18, 0, 0);
      const crest = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.42, 8), featherMat);
      crest.rotation.z = 0.75;
      crest.position.set(-0.1, 0.24, 0);
      headGrp.add(snout, crest);
      const tailGrp = new THREE.Group();
      tailGrp.position.set(-0.55, 0.92, 0);
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.18, 1.85, 12), isFossil ? boneMat : skinMat);
      tail.rotation.z = Math.PI / 2;
      tail.position.x = -0.88;
      const fan = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 12), featherMat);
      fan.scale.set(1.6, 0.22, 0.85);
      fan.position.set(-1.62, 0.04, 0);
      tailGrp.add(tail, fan);
      root.add(body, legL, legR, headGrp, tailGrp);
      addSkeletonCore(0.92, 1.0, 5);
      animHooks.head = headGrp;
      animHooks.tail = tailGrp;
    } else {
      // Soaring Pteranodon!
      root.position.y = 0.55;
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.75, 12, 18), isFossil ? boneMat : skinMat);
      body.rotation.z = Math.PI / 2;
      const beak = new THREE.Mesh(new THREE.ConeGeometry(0.16, 1.05, 12), accentMat);
      beak.rotation.z = -Math.PI / 2;
      beak.position.set(0.95, 0.12, 0);
      const crest = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.85, 10), isFossil ? boneMat : skinMat);
      crest.rotation.z = Math.PI / 2 - 0.25;
      crest.position.set(0.15, 0.34, 0);

      const wingL = new THREE.Group();
      wingL.position.set(0.05, 0.08, 0.16);
      const wingMeshL = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.07, 2.2), isFossil ? boneMat : skinMat);
      wingMeshL.position.set(0, 0, 1.08);
      wingL.add(wingMeshL);

      const wingR = new THREE.Group();
      wingR.position.set(0.05, 0.08, -0.16);
      const wingMeshR = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.07, 2.2), isFossil ? boneMat : skinMat);
      wingMeshR.position.set(0, 0, -1.08);
      wingR.add(wingMeshR);

      root.add(body, beak, crest, wingL, wingR);
      animHooks.wingL = wingL;
      animHooks.wingR = wingR;
      animHooks.soarRoot = root;
    }

    dinoStage.add(root);

    // Scale kid comparison accurately relative to the dinosaur!
    kidCompareGroup.visible = showKidCompare && mode !== 'quiz';
    kidCompareGroup.scale.setScalar(dino.kidScaleFactor * 2.2);
  }

  function selectDino(id) {
    const dino = DINOS.find((d) => d.id === id) || DINOS[0];
    selectedId = dino.id;
    const isFossil = mode === 'fossil';
    recordDiscovery(`dinosaurs:${isFossil ? 'fossil' : dino.id}`, isFossil ? `Fossil X-Ray: ${dino.short}` : dino.name);
    buildDinoModel(dino, isFossil);

    if (dino.id === 'brachiosaurus') {
      viewport.flyTo([0, 3.0, 8.6], [0, 0.95, 0], 0.7);
    } else {
      viewport.flyTo([0, 2.8, 7.2], [0, 0.5, 0], 0.7);
    }

    studio.bottomDock.querySelectorAll('[data-dino-id]').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.dinoId === id);
    });

    const facts = state.level === 'junior' ? dino.factsJunior : dino.factsExplorer;
    renderInspectorCard(studio.drawerContent, {
      eyebrow: isFossil ? `Fossil Skeleton • ${dino.era}` : dino.era,
      title: dino.name,
      subtitle: `${dino.diet} • Compare to a 1.3m kid right beside it!`,
      stats: dino.stats,
      facts,
      speechText: `${dino.name}. ${facts.join(' ')}`,
      extraHTML: `
        <div class="control-section">
          <div class="control-section-title">Park Explorer Tools</div>
          <div class="toggle-grid">
            <button type="button" class="toggle-pill-btn ${showKidCompare ? 'is-active' : ''}" id="dino-kid-toggle">Compare to Kid</button>
            <button type="button" class="toggle-pill-btn ${isFossil ? 'is-active' : ''}" id="dino-fossil-toggle">Fossil X-Ray</button>
          </div>
        </div>
      `,
    });

    studio.drawerContent.querySelector('#dino-kid-toggle').addEventListener('click', () => {
      playChime('tap');
      showKidCompare = !showKidCompare;
      selectDino(selectedId);
    });
    studio.drawerContent.querySelector('#dino-fossil-toggle').addEventListener('click', () => {
      playChime('tap');
      mode = mode === 'fossil' ? 'explore' : 'fossil';
      studio.setActiveModeUI(mode);
      rebuildMode();
    });
  }

  function renderDock() {
    studio.bottomDock.innerHTML = `
      <div class="dock-bar" role="listbox" aria-label="Choose a dinosaur">
        ${DINOS.map(
          (d) => `
          <button type="button" class="dock-chip ${selectedId === d.id ? 'is-active' : ''}" data-dino-id="${d.id}">
            <span class="dock-chip-dot" style="background:${d.color}"></span>
            <span>${d.short}</span>
          </button>`
        ).join('')}
      </div>
    `;
    studio.bottomDock.querySelectorAll('[data-dino-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        playChime('tap');
        selectDino(btn.dataset.dinoId);
      });
    });
  }

  function rebuildMode() {
    if (mode === 'quiz') {
      studio.setPrompt('Dino Detective Quiz: Pick the right dinosaur to win Explorer Stars!');
      studio.bottomDock.innerHTML = '';
      kidCompareGroup.visible = false;
      renderQuizDrawer(studio.drawerContent, DINO_QUIZ, (dinoId) => {
        const d = DINOS.find((x) => x.id === dinoId);
        if (d) buildDinoModel(d, false);
      });
    } else {
      studio.setPrompt(
        mode === 'fossil'
          ? 'Fossil X-Ray Mode: Peek inside translucent prehistoric skin to inspect the fossil skeleton!'
          : 'Spin the prehistoric island! Compare each dinosaur next to a 1.3m kid!'
      );
      renderDock();
      selectDino(selectedId);
    }
  }

  viewport.onUpdate = (dt, elapsed) => {
    if (!paused) {
      dinoStage.rotation.y += dt * 0.16;
      // Lively gentle breathing motion on every dinosaur!
      const breath = 1 + Math.sin(elapsed * 2.4) * 0.022;
      dinoStage.scale.set(1, breath, 1);
      // Gentle tropical breeze swaying the palm fronds
      palmTops.forEach((crown, i) => {
        crown.rotation.z = Math.sin(elapsed * 1.4 + i * 1.5) * 0.06;
        crown.rotation.x = Math.cos(elapsed * 1.1 + i) * 0.04;
      });
      jungleMotes.rotation.y += dt * 0.05;
      smokePuffs.forEach((puff) => {
        const p = (elapsed * 0.26 + puff.userData.phase) % 1;
        puff.position.set(
          -2.2 + Math.sin(p * 5) * 0.18,
          0.82 + p * 1.45,
          -1.9 + Math.cos(p * 4) * 0.12
        );
        puff.scale.setScalar(0.65 + p * 1.35);
        puff.material.opacity = Math.sin(p * Math.PI) * 0.48;
      });
      if (animHooks.trexJaw) {
        animHooks.trexJaw.rotation.z = -0.06 - Math.abs(Math.sin(elapsed * 2.4)) * 0.22;
      }
      if (animHooks.tail) {
        animHooks.tail.rotation.y = Math.sin(elapsed * 2.2) * 0.16;
      }
      if (animHooks.head) {
        animHooks.head.rotation.z = Math.sin(elapsed * 1.6) * 0.08;
      }
      if (animHooks.wingL && animHooks.wingR) {
        const flap = Math.sin(elapsed * 3.8) * 0.34;
        animHooks.wingL.rotation.x = flap;
        animHooks.wingR.rotation.x = -flap;
        animHooks.soarRoot.position.y = 0.55 + Math.sin(elapsed * 2.0) * 0.22;
      }
    }
  };

  rebuildMode();

  return () => {
    viewport.dispose();
  };
}
