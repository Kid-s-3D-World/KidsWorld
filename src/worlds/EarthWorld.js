// World 2: World Globe & Landmarks (Interactive 3D Earth with 8 World Wonders, Continents, and Geography Quiz)
import * as THREE from 'three';
import { state, recordDiscovery } from '../core/state.js';
import { playChime } from '../core/speech.js';
import { t } from '../data/i18n.js';
import {
  WorldViewport,
  createEarthTexture,
  createCloudTexture,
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
    new THREE.SphereGeometry(GLOBE_RADIUS, 64, 64),
    new THREE.MeshStandardMaterial({
      map: createEarthTexture(),
      roughness: 0.62,
      metalness: 0.04,
    })
  );
  const cloudsMesh = new THREE.Mesh(
    new THREE.SphereGeometry(GLOBE_RADIUS * 1.022, 48, 48),
    new THREE.MeshStandardMaterial({
      map: createCloudTexture(),
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
    })
  );
  // Subtle atmosphere halo
  const haloMesh = new THREE.Mesh(
    new THREE.SphereGeometry(GLOBE_RADIUS * 1.06, 40, 40),
    new THREE.MeshBasicMaterial({
      color: 0x60a5fa,
      transparent: true,
      opacity: 0.14,
      side: THREE.BackSide,
    })
  );
  globeGroup.add(earthMesh, cloudsMesh, haloMesh);

  // Create 3D Pin Beacons on the Globe
  const pinMap = new Map();
  LANDMARKS.forEach((lm) => {
    const pos = latLonToVector3(lm.lat, lm.lon, GLOBE_RADIUS);
    const normal = pos.clone().normalize();

    const pinGroup = new THREE.Group();
    pinGroup.position.copy(pos);
    pinGroup.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);

    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.012, 0.24, 10),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 })
    );
    stem.position.y = 0.12;

    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 20, 20),
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(lm.color),
        roughness: 0.3,
        emissive: new THREE.Color(lm.color),
        emissiveIntensity: 0.15,
      })
    );
    head.position.y = 0.27;

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.1, 0.16, 24),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(lm.color),
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.75,
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.02;

    pinGroup.add(stem, head, ring);
    pinGroup.userData.pickId = lm.id;
    globeGroup.add(pinGroup);
    viewport.clickables.push(pinGroup);
    pinMap.set(lm.id, { lm, pinGroup, head, ring });
  });

  function flyToLandmark(id) {
    const entry = pinMap.get(id);
    if (!entry) return;
    const worldPos = new THREE.Vector3();
    entry.head.getWorldPosition(worldPos);
    const dir = worldPos.clone().normalize();
    const camPos = dir.multiplyScalar(6.2);
    camPos.y = THREE.MathUtils.clamp(camPos.y + 0.6, -4.5, 4.8);
    viewport.flyTo([camPos.x, camPos.y, camPos.z], [0, 0, 0], 0.9);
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
