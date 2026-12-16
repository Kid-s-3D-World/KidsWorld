// World 2: World Globe & Landmarks (Interactive 3D Earth with 8 World Wonders, Continents, and Geography Quiz)
import * as THREE from 'three';
import { state, recordDiscovery } from '../core/state.js';
import { playChime } from '../core/speech.js';
import { t } from '../data/i18n.js';
import {
  WorldViewport,
  createEarthTexture,
  createEarthRoughnessTexture,
  createCloudTexture,
  createFresnelGlowMesh,
  createAmbientMotes,
  latLonToVector3,
} from '../core/three-utils.js';
import { createStudioShell, renderInspectorCard, renderQuizDrawer } from '../components/StudioLayout.js';

const GLOBE_RADIUS = 2.65;

const LANDMARKS = [
  {
    id: 'eiffel',
    name: 'Eiffel Tower',
    country: 'France',
    continent: 'Europe',
    lat: 48.85,
    lon: 2.29,
    color: '#ff6b4a',
    stats: [
      { label: 'Country', value: 'France' },
      { label: 'Continent', value: 'Europe' },
      { label: 'Height', value: '330 meters' },
      { label: 'Built', value: '1889' },
    ],
    factsJunior: [
      'The Eiffel Tower stands tall in Paris, France—made out of lacy iron pieces!',
      'At night, thousands of twinkling golden lights sparkle on the tower every hour.',
      'You can climb 1,665 steps or ride a glass elevator to see all of Paris!',
    ],
    factsExplorer: [
      'Designed by Gustave Eiffel for the 1889 World’s Fair, it was the tallest human-made structure on Earth for 41 years.',
      'Because iron expands in summer heat, the Eiffel Tower actually grows up to 15 centimeters taller on hot days!',
      'Its lattice iron design lets strong winds blow right through without toppling the tower.',
    ],
  },
  {
    id: 'pyramids',
    name: 'Great Pyramids',
    country: 'Egypt',
    continent: 'Africa',
    lat: 29.97,
    lon: 31.13,
    color: '#f5a623',
    stats: [
      { label: 'Country', value: 'Egypt' },
      { label: 'Continent', value: 'Africa' },
      { label: 'Age', value: '4,500+ yrs' },
      { label: 'Blocks', value: '2.3 Million' },
    ],
    factsJunior: [
      'The Great Pyramids stand in the sunny Sahara Desert near Cairo, Egypt.',
      'Ancient Egyptians built them over 4,500 years ago as royal tombs for pharaohs.',
      'Right nearby sits the Great Sphinx—a giant statue with a lion’s body and a human head!',
    ],
    factsExplorer: [
      'The Great Pyramid of Giza is the oldest and only surviving Wonder of the Ancient World.',
      'Workers stacked roughly 2.3 million limestone blocks—each weighing as much as a small car—aligned almost exactly to true North.',
      'Originally, smooth white polished limestone covered the pyramids so they shone brightly in the desert sun.',
    ],
  },
  {
    id: 'greatwall',
    name: 'Great Wall',
    country: 'China',
    continent: 'Asia',
    lat: 40.43,
    lon: 116.57,
    color: '#e06d3b',
    stats: [
      { label: 'Country', value: 'China' },
      { label: 'Continent', value: 'Asia' },
      { label: 'Length', value: '21,000+ km' },
      { label: 'Watchtowers', value: '25,000+' },
    ],
    factsJunior: [
      'The Great Wall winds like a giant stone dragon across mountains and hills in China!',
      'It is the longest wall ever built by humans anywhere on Earth.',
      'Long ago, guards lit signal fires on top of the watchtowers to send messages fast.',
    ],
    factsExplorer: [
      'Built across several Chinese dynasties over more than 2,000 years, the wall’s connected sections span over 21,000 km.',
      'Builders cleverly used sticky rice flour mixed with lime mortar to make bricks hold tight through earthquakes.',
      'Watchtowers along the ridge stored supplies and used smoke signals by day and fire beacons by night.',
    ],
  },
  {
    id: 'tajmahal',
    name: 'Taj Mahal',
    country: 'India',
    continent: 'Asia',
    lat: 27.17,
    lon: 78.04,
    color: '#0ea5a4',
    stats: [
      { label: 'Country', value: 'India' },
      { label: 'Continent', value: 'Asia' },
      { label: 'Stone', value: 'White Marble' },
      { label: 'Completed', value: '1653' },
    ],
    factsJunior: [
      'The Taj Mahal is a gleaming white marble palace beside a river in Agra, India.',
      'Its white domes look soft pink at sunrise, bright white at noon, and golden at sunset!',
      'It has four tall slender towers called minarets framing a peaceful reflecting pool.',
    ],
    factsExplorer: [
      'Over 20,000 artisans crafted the Taj Mahal using translucent white Makrana marble inlaid with 28 kinds of semi-precious stones.',
      'Its four outer minarets lean slightly outward so that in an earthquake they would fall away from the central dome.',
      'Perfect bilateral symmetry makes the monument and its gardens a masterpiece of Mughal architecture.',
    ],
  },
  {
    id: 'fuji',
    name: 'Mount Fuji',
    country: 'Japan',
    continent: 'Asia',
    lat: 35.36,
    lon: 138.72,
    color: '#2589f5',
    stats: [
      { label: 'Country', value: 'Japan' },
      { label: 'Continent', value: 'Asia' },
      { label: 'Height', value: '3,776 m' },
      { label: 'Type', value: 'Volcano' },
    ],
    factsJunior: [
      'Mount Fuji is Japan’s tallest mountain—a nearly perfect cone wearing a snowy white cap!',
      'On clear sunny mornings, people can spot Mount Fuji all the way from Tokyo.',
      'Artists in Japan have painted Mount Fuji with cherry blossoms for hundreds of years.',
    ],
    factsExplorer: [
      'Mount Fuji is a dormant stratovolcano formed where three tectonic plates meet beneath Japan.',
      'It last erupted in 1707 and now welcomes over 200,000 hikers each summer climbing to watch the sunrise above the clouds.',
      'Its crisp cone silhouette inspired Hokusai’s world-famous woodblock print "The Great Wave off Kanagawa".',
    ],
  },
  {
    id: 'machupicchu',
    name: 'Machu Picchu',
    country: 'Peru',
    continent: 'South America',
    lat: -13.16,
    lon: -72.54,
    color: '#18a96b',
    stats: [
      { label: 'Country', value: 'Peru' },
      { label: 'Continent', value: 'South America' },
      { label: 'Mountains', value: 'Andes' },
      { label: 'Built By', value: 'Inca Empire' },
    ],
    factsJunior: [
      'Machu Picchu is a secret stone city perched high above the clouds in Peru!',
      'Friendly fluffy llamas love walking along the green grassy terraces.',
      'Inca builders fit huge stones together like a puzzle without using any glue!',
    ],
    factsExplorer: [
      'Perched 2,430 meters high in the Andes Mountains, Machu Picchu was built by the Inca in the 1400s.',
      'Its dry-stone walls are cut so precisely that not even a sheet of paper fits between the blocks—and they survive earthquakes!',
      'Stepped agricultural terraces prevented landslides while growing corn and potatoes in the clouds.',
    ],
  },
  {
    id: 'liberty',
    name: 'Statue of Liberty',
    country: 'United States',
    continent: 'North America',
    lat: 40.68,
    lon: -74.04,
    color: '#14b8a6',
    stats: [
      { label: 'Country', value: 'USA' },
      { label: 'Continent', value: 'North America' },
      { label: 'Height', value: '93 meters' },
      { label: 'Metal', value: 'Copper' },
    ],
    factsJunior: [
      'The Statue of Liberty welcomes ships in New York Harbor holding a golden torch high!',
      'She used to be shiny penny-brown copper before sea air turned her mint green.',
      'Her spiky crown has 7 rays representing the 7 continents and 7 seas of Earth.',
    ],
    factsExplorer: [
      'A gift of friendship from France to the United States in 1886, the statue was shipped across the Atlantic in 350 pieces inside 214 crates.',
      'Her mint-green color is a natural protective layer called patina that stops the copper from rusting away.',
      'Her internal iron skeleton was engineered by Gustave Eiffel—the same engineer who built the Eiffel Tower!',
    ],
  },
  {
    id: 'sydney',
    name: 'Sydney Opera House',
    country: 'Australia',
    continent: 'Oceania',
    lat: -33.85,
    lon: 151.21,
    color: '#3b82f6',
    stats: [
      { label: 'Country', value: 'Australia' },
      { label: 'Continent', value: 'Oceania' },
      { label: 'Roof Tiles', value: '1 Million+' },
      { label: 'Opened', value: '1973' },
    ],
    factsJunior: [
      'The Sydney Opera House sits beside sparkling blue water and looks like giant white sailboat sails!',
      'Inside its curved shells, musicians play concerts, operas, and shows for thousands of people.',
      'Over 1 million shiny white tiles cover its roof so it cleans itself when it rains!',
    ],
    factsExplorer: [
      'Danish architect Jørn Utzon designed the iconic shells—all cut from the geometry of a single sphere!',
      'Over 1,056,000 glossy Swedish ceramic tiles cover the sails, shimmering cream and white in Australian sunlight.',
      'Australia is both a country and a continent, home to unique wildlife like kangaroos and koalas.',
    ],
  },
  {
    id: 'sundarbans',
    name: 'Sundarbans',
    country: 'Bangladesh',
    continent: 'Asia',
    lat: 21.95,
    lon: 89.18,
    color: '#16a34a',
    stats: [
      { label: 'Country', value: 'Bangladesh' },
      { label: 'Forest Type', value: 'Mangrove' },
      { label: 'Famous Star', value: 'Bengal Tiger!' },
      { label: 'UNESCO', value: 'World Wonder' },
    ],
    factsJunior: [
      'The Sundarbans in Bangladesh is the biggest mangrove forest on Earth—a magical maze of green rivers and trees!',
      'It is the famous home of the Royal Bengal Tiger, spotted deer, and friendly river dolphins!',
      'Funny fact: Mangrove trees grow roots that poke UP out of the mud like snorkels so they can breathe!',
    ],
    factsExplorer: [
      'Spanning the giant Ganges-Brahmaputra river delta in Bangladesh, the Sundarbans protects millions of people from cyclones.',
      'Named after the beautiful Sundari tree, its tidal waterways harbor the largest remaining population of Royal Bengal Tigers.',
      'Mangrove roots filter saltwater and act as a giant natural nursery for fish, crabs, and estuarine crocodiles.',
    ],
  },
  {
    id: 'colosseum',
    name: 'Colosseum',
    country: 'Italy',
    continent: 'Europe',
    lat: 41.89,
    lon: 12.49,
    color: '#d97706',
    stats: [
      { label: 'Country', value: 'Italy' },
      { label: 'Age', value: '1,940+ yrs' },
      { label: 'Seats', value: '50,000+' },
      { label: 'Arches', value: '80 Entrances' },
    ],
    factsJunior: [
      'The Colosseum is a giant oval stadium in Rome, Italy, built almost 2,000 years ago!',
      'It had 80 arched doorways so 50,000 people could walk in and find their seats in just 15 minutes!',
      'Funny fact: Ancient Romans even stretched a giant sun-umbrella sail over the top to keep spectators shady!',
    ],
    factsExplorer: [
      'Completed in 80 CE, the Flavian Amphitheatre is the largest ancient stone amphitheater ever built.',
      'Beneath its wooden arena floor sat the hypogeum—a secret underground maze of trapdoors and rope elevators!',
      'Modern sports stadiums still copy the Colosseum’s clever numbered-gate crowd-flow design today.',
    ],
  },
];

const EARTH_QUIZ = [
  {
    question: 'Which famous landmark sits in Egypt in the Sahara Desert?',
    options: ['Eiffel Tower', 'Great Pyramids', 'Mount Fuji', 'Sydney Opera House'],
    answerIndex: 1,
    highlightId: 'pyramids',
    hint: 'Look on the continent of Africa!',
    explain: 'The Great Pyramids of Giza were built in Egypt over 4,500 years ago.',
  },
  {
    question: 'Which snow-capped volcano is the tallest mountain in Japan?',
    options: ['Mount Fuji', 'Machu Picchu', 'Great Wall', 'Taj Mahal'],
    answerIndex: 0,
    highlightId: 'fuji',
    hint: 'Check the island country of Japan in East Asia!',
    explain: 'Mount Fuji rises 3,776 meters tall in Japan.',
  },
  {
    question: 'Which stone city high in the Andes Mountains was built by the Inca in Peru?',
    options: ['Taj Mahal', 'Machu Picchu', 'Statue of Liberty', 'Great Wall'],
    answerIndex: 1,
    highlightId: 'machupicchu',
    hint: 'Spin the globe to South America!',
    explain: 'Machu Picchu sits high in the clouds of Peru.',
  },
  {
    question: 'Which mint-green copper statue stands in New York Harbor in North America?',
    options: ['Sydney Opera House', 'Eiffel Tower', 'Statue of Liberty', 'Great Pyramids'],
    answerIndex: 2,
    highlightId: 'liberty',
    hint: 'Look at the East Coast of North America!',
    explain: 'The Statue of Liberty was a gift from France and turned green naturally.',
  },
  {
    question: 'Which landmark in Australia looks like giant white sailboat sails?',
    options: ['Taj Mahal', 'Sydney Opera House', 'Great Wall', 'Eiffel Tower'],
    answerIndex: 1,
    highlightId: 'sydney',
    hint: 'Spin down to the southern hemisphere in Oceania!',
    explain: 'The Sydney Opera House roof is covered in over 1 million white tiles.',
  },
];

export function mountEarthWorld(container) {
  let mode = 'wonders'; // 'wonders' | 'quiz'
  let selectedId = 'eiffel';
  let paused = false;
  let showLabels = true;
  let viewport = null;

  const studio = createStudioShell(container, {
    worldTitle: 'World Globe & Landmarks',
    themeClass: 'theme-earth',
    activeMode: mode,
    modes: [
      { id: 'wonders', label: 'World Wonders' },
      { id: 'quiz', label: t('quizMode'), isQuiz: true },
    ],
    initialPrompt: 'Spin the 3D Earth and tap any landmark pin to fly there!',
    onModeChange: (nextMode) => {
      mode = nextMode;
      rebuildMode();
    },
    onZoomIn: () => viewport?.zoomBy(0.8),
    onZoomOut: () => viewport?.zoomBy(1.25),
    onReset: () => viewport?.flyTo([0, 2.2, 7.6], [0, 0, 0], 0.85),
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
    cameraPos: [0, 2.2, 7.6],
    target: [0, 0, 0],
    minDistance: 4.1,
    maxDistance: 13,
  });

  // Bright cheerful daylight studio lighting
  const hemi = new THREE.HemisphereLight(0xffffff, 0xbae6fd, 1.15);
  const sun = new THREE.DirectionalLight(0xfff9ec, 1.45);
  sun.position.set(8, 10, 9);
  const fill = new THREE.DirectionalLight(0xc7e2ff, 0.55);
  fill.position.set(-7, -4, -6);
  viewport.scene.add(hemi, sun, fill);

  const globeGroup = new THREE.Group();
  viewport.scene.add(globeGroup);

  const earthMesh = new THREE.Mesh(
    new THREE.SphereGeometry(GLOBE_RADIUS, 72, 72),
    new THREE.MeshStandardMaterial({
      map: createEarthTexture(),
      roughnessMap: createEarthRoughnessTexture(),
      roughness: 0.9,
      metalness: 0.08,
    })
  );
  const cloudsMesh = new THREE.Mesh(
    new THREE.SphereGeometry(GLOBE_RADIUS * 1.022, 56, 56),
    new THREE.MeshStandardMaterial({
      map: createCloudTexture(),
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
    })
  );
  // Silky Fresnel atmospheric scatter rim
  const haloMesh = createFresnelGlowMesh(GLOBE_RADIUS * 1.075, 0x38bdf8, 0.92, 3.0);
  // Subtle golden longitude/latitude museum meridian rings
  const meridianRing = new THREE.Mesh(
    new THREE.TorusGeometry(GLOBE_RADIUS * 1.14, 0.012, 10, 112),
    new THREE.MeshStandardMaterial({ color: 0xe8b959, metalness: 0.85, roughness: 0.25, transparent: true, opacity: 0.45 })
  );
  const eqRing = meridianRing.clone();
  eqRing.rotation.x = Math.PI / 2;
  const skyMotes = createAmbientMotes(34, { x: 4.5, y: 3.8, z: 4.5 }, ['#ffffff', '#93c5fd', '#fde68a'], 0.14);
  globeGroup.add(earthMesh, cloudsMesh, haloMesh);
  viewport.scene.add(meridianRing, eqRing, skyMotes);

  // Helper: Sculpted 3D Miniature Monument on top of each Landmark Beacon!
  function buildMiniMonument(id, accentColor) {
    const m = new THREE.Group();
    const stone = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
    const gold = new THREE.MeshStandardMaterial({ color: 0xf4c152, metalness: 0.65, roughness: 0.28 });
    const colMat = new THREE.MeshPhysicalMaterial({ color: accentColor, roughness: 0.28, clearcoat: 0.65 });

    if (id === 'eiffel') {
      const base = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.38, 4), new THREE.MeshStandardMaterial({ color: 0x92400e, metalness: 0.6, roughness: 0.35 }));
      base.position.y = 0.2;
      const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.02, 0.14, 8), gold);
      tip.position.y = 0.42;
      m.add(base, tip);
    } else if (id === 'pyramids') {
      const p1 = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.22, 4), new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.5 }));
      p1.position.set(0, 0.11, 0);
      const p2 = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.15, 4), new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.5 }));
      p2.position.set(0.12, 0.08, 0.06);
      m.add(p1, p2);
    } else if (id === 'greatwall') {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.09, 0.07), new THREE.MeshStandardMaterial({ color: 0xd6b48a, roughness: 0.6 }));
      wall.position.y = 0.05;
      const tower = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.16, 0.1), new THREE.MeshStandardMaterial({ color: 0xc2986b, roughness: 0.55 }));
      tower.position.set(0.08, 0.09, 0);
      m.add(wall, tower);
    } else if (id === 'tajmahal') {
      const hall = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.11, 0.18), stone);
      hall.position.y = 0.06;
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 16), stone);
      dome.position.y = 0.15;
      const spire = new THREE.Mesh(new THREE.ConeGeometry(0.015, 0.08, 8), gold);
      spire.position.y = 0.26;
      m.add(hall, dome, spire);
    } else if (id === 'fuji') {
      const mtn = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.24, 20), new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.6 }));
      mtn.position.y = 0.12;
      const snow = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.1, 20), stone);
      snow.position.y = 0.2;
      m.add(mtn, snow);
    } else if (id === 'machupicchu') {
      for (let i = 0; i < 3; i++) {
        const tier = new THREE.Mesh(
          new THREE.CylinderGeometry(0.06 + i * 0.045, 0.08 + i * 0.045, 0.07, 10),
          new THREE.MeshStandardMaterial({ color: i === 0 ? 0x16a34a : 0x22c55e, roughness: 0.65 })
        );
        tier.position.y = 0.2 - i * 0.065;
        m.add(tier);
      }
    } else if (id === 'liberty') {
      const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.075, 0.26, 12), new THREE.MeshStandardMaterial({ color: 0x2dd4bf, roughness: 0.35 }));
      robe.position.y = 0.13;
      const torch = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 12), new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xf59e0b, emissiveIntensity: 0.85 }));
      torch.position.set(0.04, 0.31, 0);
      m.add(robe, torch);
    } else if (id === 'sundarbans') {
      // Sculpted emerald mangrove cluster (Sundarbans, Bangladesh!)
      const river = new THREE.Mesh(
        new THREE.CylinderGeometry(0.15, 0.16, 0.03, 20),
        new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, roughness: 0.12, clearcoat: 1 })
      );
      river.position.y = 0.03;
      m.add(river);
      [
        [-0.07, 0.14, 0.04, 0.08],
        [0.06, 0.17, -0.03, 0.095],
        [0.01, 0.13, 0.08, 0.07],
      ].forEach(([tx, ty, tz, tr]) => {
        const trunk = new THREE.Mesh(
          new THREE.CylinderGeometry(0.018, 0.024, ty, 8),
          new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.8 })
        );
        trunk.position.set(tx, ty * 0.5, tz);
        const canopy = new THREE.Mesh(
          new THREE.SphereGeometry(tr, 14, 14),
          new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.55 })
        );
        canopy.position.set(tx, ty + tr * 0.6, tz);
        m.add(trunk, canopy);
      });
    } else if (id === 'colosseum') {
      const arena = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.15, 0.16, 20, 1, true),
        new THREE.MeshStandardMaterial({ color: 0xe7cba0, roughness: 0.55, side: THREE.DoubleSide })
      );
      arena.position.y = 0.09;
      m.add(arena);
    } else {
      // Sydney Opera House sails
      for (let i = 0; i < 3; i++) {
        const sail = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.18 - i * 0.02, 8), stone);
        sail.position.set(-0.07 + i * 0.075, 0.1, 0);
        sail.rotation.z = -0.22;
        m.add(sail);
      }
    }
    const basePad = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.03, 20), colMat);
    basePad.position.y = 0.015;
    m.add(basePad);
    return m;
  }

  // Create 3D Monument Pin Beacons on the Globe + Animated Star-Shuttle Flyer!
  const pinMap = new Map();
  let flightArcMesh = null;
  let flightCurve = null;
  let flightProgress = 1;
  let lastLandmarkPos = null;

  const shuttle = new THREE.Mesh(
    new THREE.ConeGeometry(0.085, 0.24, 12),
    new THREE.MeshPhysicalMaterial({
      color: 0xffd166,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.75,
      clearcoat: 1.0,
    })
  );
  shuttle.visible = false;
  globeGroup.add(shuttle);

  LANDMARKS.forEach((lm) => {
    const pos = latLonToVector3(lm.lat, lm.lon, GLOBE_RADIUS);
    const normal = pos.clone().normalize();

    const pinGroup = new THREE.Group();
    pinGroup.position.copy(pos);
    pinGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);

    const monument = buildMiniMonument(lm.id, lm.color);

    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.07, 16, 16),
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(lm.color),
        roughness: 0.2,
        clearcoat: 0.9,
        emissive: new THREE.Color(lm.color),
        emissiveIntensity: 0.3,
      })
    );
    head.position.y = 0.44;

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.14, 0.2, 28),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(lm.color),
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.82,
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.025;

    pinGroup.add(monument, head, ring);
    pinGroup.userData.pickId = lm.id;
    globeGroup.add(pinGroup);
    viewport.clickables.push(pinGroup);
    pinMap.set(lm.id, { lm, pinGroup, head, ring, localPos: pos.clone() });
  });

  function drawFlightArc(fromLocal, toLocal) {
    if (flightArcMesh) {
      globeGroup.remove(flightArcMesh);
      flightArcMesh.geometry.dispose();
      flightArcMesh.material.dispose();
      flightArcMesh = null;
    }
    if (!fromLocal || fromLocal.distanceTo(toLocal) < 0.2) return;
    const mid = fromLocal.clone().add(toLocal).multiplyScalar(0.5).normalize().multiplyScalar(GLOBE_RADIUS + 0.95);
    const curve = new THREE.QuadraticBezierCurve3(fromLocal.clone().multiplyScalar(1.02), mid, toLocal.clone().multiplyScalar(1.02));
    flightCurve = curve;
    flightProgress = 0;
    shuttle.visible = true;
    const geo = new THREE.TubeGeometry(curve, 40, 0.024, 10, false);
    const mat = new THREE.MeshStandardMaterial({
      color: 0xffd166,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.75,
      transparent: true,
      opacity: 0.9,
    });
    flightArcMesh = new THREE.Mesh(geo, mat);
    globeGroup.add(flightArcMesh);
  }

  function flyToLandmark(id) {
    const entry = pinMap.get(id);
    if (!entry) return;
    drawFlightArc(lastLandmarkPos, entry.localPos);
    lastLandmarkPos = entry.localPos.clone();
    const worldPos = new THREE.Vector3();
    entry.head.getWorldPosition(worldPos);
    const dir = worldPos.clone().normalize();
    const camPos = dir.multiplyScalar(6.1);
    camPos.y = THREE.MathUtils.clamp(camPos.y + 0.6, -4.5, 4.8);
    viewport.flyTo([camPos.x, camPos.y, camPos.z], [0, 0, 0], 0.92);
  }

  function selectLandmark(id, fly = true) {
    const entry = pinMap.get(id);
    if (!entry) return;
    selectedId = id;
    paused = true; // pause gentle spin while inspecting a chosen landmark
    recordDiscovery(`earth:${id}`, entry.lm.name);

    studio.bottomDock.querySelectorAll('[data-lm-id]').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.lmId === id);
    });

    const facts = state.level === 'junior' ? entry.lm.factsJunior : entry.lm.factsExplorer;
    renderInspectorCard(studio.drawerContent, {
      eyebrow: `${entry.lm.continent} • ${entry.lm.country}`,
      title: entry.lm.name,
      stats: entry.lm.stats,
      facts,
      speechText: `${entry.lm.name}, in ${entry.lm.country}. ${facts.join(' ')}`,
    });

    if (fly) flyToLandmark(id);
  }

  function renderDock() {
    studio.bottomDock.innerHTML = `
      <div class="dock-bar" role="listbox" aria-label="World landmarks">
        ${LANDMARKS.map(
          (lm) => `
          <button type="button" class="dock-chip ${selectedId === lm.id ? 'is-active' : ''}" data-lm-id="${lm.id}">
            <span class="dock-chip-dot" style="background:${lm.color}"></span>
            <span>${lm.name}</span>
          </button>`
        ).join('')}
      </div>
    `;
    studio.bottomDock.querySelectorAll('[data-lm-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        playChime('tap');
        selectLandmark(btn.dataset.lmId, true);
      });
    });
  }

  function rebuildMode() {
    if (mode === 'quiz') {
      studio.setPrompt('Geography Finder: Spin the globe and answer to win Explorer Stars!');
      studio.bottomDock.innerHTML = '';
      paused = false;
      renderQuizDrawer(studio.drawerContent, EARTH_QUIZ, (lmId) => {
        selectedId = lmId;
        paused = true;
        flyToLandmark(lmId);
      });
    } else {
      studio.setPrompt('Spin the 3D Earth and tap any landmark pin to fly there!');
      renderDock();
      selectLandmark(selectedId, true);
    }
  }

  viewport.onPick = (id) => {
    if (mode !== 'wonders') return;
    playChime('discover');
    selectLandmark(id, true);
  };

  const labelItems = LANDMARKS.map((lm) => ({
    id: lm.id,
    label: lm.name,
    color: lm.color,
    offsetY: 12,
    getWorldPos: () => {
      const v = new THREE.Vector3();
      pinMap.get(lm.id).head.getWorldPosition(v);
      return v;
    },
    isVisible: (cam) => {
      const p = new THREE.Vector3();
      pinMap.get(lm.id).head.getWorldPosition(p);
      // Only show pins on the camera-facing hemisphere of the globe!
      return p.clone().normalize().dot(cam.position.clone().normalize()) > 0.15;
    },
    onClick: () => {
      if (mode !== 'wonders') return;
      playChime('tap');
      selectLandmark(lm.id, true);
    },
  }));

  viewport.onUpdate = (dt, elapsed) => {
    if (!paused) {
      globeGroup.rotation.y += dt * 0.16;
    }
    cloudsMesh.rotation.y += dt * 0.03;
    skyMotes.rotation.y += dt * 0.035;
    meridianRing.rotation.y += dt * 0.05;

    // Animate golden 3D explorer shuttle flying along the landmark arc!
    if (flightCurve && flightProgress < 1) {
      flightProgress = Math.min(1, flightProgress + dt * 0.85);
      const pt = flightCurve.getPoint(flightProgress);
      const tan = flightCurve.getTangent(flightProgress).normalize();
      shuttle.position.copy(pt);
      shuttle.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tan);
      shuttle.scale.setScalar(0.85 + Math.sin(flightProgress * Math.PI) * 0.45);
      if (flightProgress >= 1) {
        const worldPt = new THREE.Vector3();
        shuttle.getWorldPosition(worldPt);
        viewport.spawnClickBurst(worldPt, 0xffd166);
      }
    }

    // Gentle pulse on selected landmark ring
    pinMap.forEach(({ ring, head }, id) => {
      const isSel = id === selectedId;
      const pulse = isSel ? 1 + Math.sin(elapsed * 5) * 0.25 : 1;
      ring.scale.setScalar(pulse);
      head.scale.setScalar(isSel ? 1.28 : 1);
    });

    viewport.updateLabels(
      studio.labelsLayer,
      labelItems,
      selectedId,
      showLabels && mode === 'wonders'
    );
  };

  rebuildMode();

  return () => {
    viewport.dispose();
  };
}
