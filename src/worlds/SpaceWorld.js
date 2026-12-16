// World 1: Solar System & Space (Solar System Explorer + Day & Night Earth Studio + Space Quiz)
import * as THREE from 'three';
import { state, recordDiscovery } from '../core/state.js';
import { playChime } from '../core/speech.js';
import { t } from '../data/i18n.js';
import {
  WorldViewport,
  createPlanetTexture,
  createEarthTexture,
  createEarthRoughnessTexture,
  createCloudTexture,
  createStarfield,
  createSaturnRingTexture,
  createRadialRingGeometry,
  createFresnelGlowMesh,
} from '../core/three-utils.js';
import { createStudioShell, renderInspectorCard, renderQuizDrawer } from '../components/StudioLayout.js';

const CELESTIAL_BODIES = [
  {
    id: 'sun',
    name: 'The Sun',
    eyebrow: 'Yellow Dwarf Star',
    color: '#ffb703',
    radius: 2.35,
    orbit: 0,
    speed: 0,
    spin: 0.16,
    palette: ['#fff3b0', '#ffbe0b', '#fb8500'],
    style: 'sun',
    stats: [
      { label: 'Type', value: 'Star' },
      { label: 'Surface Temp', value: '5,500 °C' },
      { label: 'Light to Earth', value: '8 mins' },
      { label: 'Planets', value: '8' },
    ],
    factsJunior: [
      'The Sun is a giant glowing ball of super-hot gas at the center of our Solar System.',
      'More than 1 million Earths could fit inside the Sun!',
      'Its warm sunlight helps plants grow and keeps our oceans liquid.',
    ],
    factsExplorer: [
      'The Sun holds 99.8% of all the mass in our entire Solar System, pulling every planet into orbit.',
      'Deep in its core, hydrogen atoms fuse into helium, releasing tremendous light and heat.',
      'Sunlight travels 150 million kilometers to reach Earth in just 8 minutes and 20 seconds.',
    ],
  },
  {
    id: 'mercury',
    name: 'Mercury',
    eyebrow: '1st Planet • Rocky',
    color: '#a8a29e',
    radius: 0.45,
    orbit: 4.5,
    speed: 1.45,
    spin: 0.25,
    palette: ['#b5afa8', '#8d8780', '#736d68'],
    style: 'cratered',
    stats: [
      { label: 'One Year', value: '88 days' },
      { label: 'One Day', value: '59 Earth days' },
      { label: 'From Sun', value: '58M km' },
      { label: 'Moons', value: '0' },
    ],
    factsJunior: [
      'Mercury is the smallest planet and sits closest to the Sun.',
      'Its rocky surface is covered in round craters just like our Moon.',
      'It zooms around the Sun faster than any other planet!',
    ],
    factsExplorer: [
      'Because Mercury has almost no atmosphere to trap heat, days reach 430 °C while nights plunge to -180 °C.',
      'Mercury orbits the Sun at nearly 47 kilometers per second—the fastest planetary orbit.',
      'It has a giant iron core that takes up about 85% of the planet’s radius.',
    ],
  },
  {
    id: 'venus',
    name: 'Venus',
    eyebrow: '2nd Planet • Rocky',
    color: '#e9c46a',
    radius: 0.72,
    orbit: 6.8,
    speed: 1.05,
    spin: -0.15,
    palette: ['#f5deb3', '#e6b86a', '#d1984d'],
    style: 'banded',
    stats: [
      { label: 'One Year', value: '225 days' },
      { label: 'One Day', value: '243 days' },
      { label: 'From Sun', value: '108M km' },
      { label: 'Moons', value: '0' },
    ],
    factsJunior: [
      'Venus is the brightest planet in our night sky and looks like a shining star.',
      'Thick golden clouds wrap all the way around Venus like a warm blanket.',
      'Venus spins backwards compared to almost every other planet!',
    ],
    factsExplorer: [
      'Venus is the hottest planet in our Solar System (~465 °C) due to a runaway carbon-dioxide greenhouse effect.',
      'Its rotation is retrograde—the Sun rises in the west and sets in the east on Venus.',
      'One spin on its axis takes longer than a full trip around the Sun.',
    ],
  },
  {
    id: 'earth',
    name: 'Earth',
    eyebrow: '3rd Planet • Our Home',
    color: '#2589f5',
    radius: 0.82,
    orbit: 9.5,
    speed: 0.8,
    spin: 0.9,
    isEarth: true,
    stats: [
      { label: 'One Year', value: '365 days' },
      { label: 'One Day', value: '24 hours' },
      { label: 'From Sun', value: '150M km' },
      { label: 'Moons', value: '1' },
    ],
    factsJunior: [
      'Earth is our home—the only known planet with liquid oceans, fluffy clouds, and living creatures!',
      'About 71% of Earth’s surface is covered in sparkling blue water.',
      'Our Moon orbits Earth and helps make ocean tides rise and fall.',
    ],
    factsExplorer: [
      'Earth orbits in the Sun’s habitable "Goldilocks Zone"—not too hot and not too cold for liquid water.',
      'A protective magnetic field shields our atmosphere from solar wind particles.',
      'Earth’s 23.5° axial tilt creates spring, summer, autumn, and winter as we orbit the Sun.',
    ],
  },
  {
    id: 'mars',
    name: 'Mars',
    eyebrow: '4th Planet • Red Planet',
    color: '#e76f51',
    radius: 0.62,
    orbit: 12.2,
    speed: 0.62,
    spin: 0.85,
    palette: ['#e07a5f', '#c95238', '#9e3824'],
    style: 'mars',
    stats: [
      { label: 'One Year', value: '687 days' },
      { label: 'One Day', value: '24.6 hours' },
      { label: 'From Sun', value: '228M km' },
      { label: 'Moons', value: '2' },
    ],
    factsJunior: [
      'Mars is called the Red Planet because its dusty rocks are full of rusty iron.',
      'Robot rovers drive across Mars right now taking pictures for scientists!',
      'Mars has white ice caps at its North and South poles.',
    ],
    factsExplorer: [
      'Mars is home to Olympus Mons, a giant shield volcano nearly three times taller than Mount Everest.',
      'Two tiny potato-shaped moons named Phobos and Deimos orbit Mars.',
      'Ancient dry river valleys prove liquid water once flowed across Mars billions of years ago.',
    ],
  },
  {
    id: 'jupiter',
    name: 'Jupiter',
    eyebrow: '5th Planet • Gas Giant',
    color: '#d8a56f',
    radius: 1.55,
    orbit: 16.8,
    speed: 0.36,
    spin: 1.4,
    palette: ['#d8a56f', '#f0d7b5', '#b97b49', '#e5c199'],
    style: 'banded',
    stats: [
      { label: 'One Year', value: '12 years' },
      { label: 'One Day', value: '10 hours' },
      { label: 'From Sun', value: '778M km' },
      { label: 'Moons', value: '95' },
    ],
    factsJunior: [
      'Jupiter is the biggest planet in our Solar System—over 1,300 Earths could fit inside!',
      'The giant red oval on Jupiter is a swirling storm bigger than our whole Earth.',
      'Even though it is huge, Jupiter spins super fast—a day is only 10 hours long!',
    ],
    factsExplorer: [
      'Jupiter is a gas giant made mostly of hydrogen and helium with no solid ground to stand on.',
      'Its Great Red Spot is a high-pressure storm that has raged for at least 300 years.',
      'Jupiter’s four largest Galilean moons—Io, Europa, Ganymede, and Callisto—were spotted in 1610.',
    ],
  },
  {
    id: 'saturn',
    name: 'Saturn',
    eyebrow: '6th Planet • Ringed Giant',
    color: '#f3d49b',
    radius: 1.3,
    orbit: 21.8,
    speed: 0.25,
    spin: 1.25,
    hasRings: true,
    palette: ['#f4dfb4', '#dfc085', '#c5a064', '#ecd3a2'],
    style: 'banded',
    stats: [
      { label: 'One Year', value: '29.5 years' },
      { label: 'One Day', value: '10.7 hours' },
      { label: 'From Sun', value: '1.4B km' },
      { label: 'Moons', value: '146' },
    ],
    factsJunior: [
      'Saturn is famous for its dazzling golden rings made of billions of ice chunks and rocks!',
      'Saturn is so light for its size that it would float in a giant bathtub of water.',
      'Saturn has more moons than any other planet in our Solar System.',
    ],
    factsExplorer: [
      'Saturn’s ring system stretches 282,000 km wide yet is remarkably thin—often just 10 meters thick.',
      'Its largest moon, Titan, has a thick hazy atmosphere and lakes of liquid methane.',
      'Saturn’s average density (0.69 g/cm³) is lower than liquid water.',
    ],
  },
  {
    id: 'uranus',
    name: 'Uranus',
    eyebrow: '7th Planet • Ice Giant',
    color: '#7dd3fc',
    radius: 0.96,
    orbit: 26.2,
    speed: 0.18,
    spin: 0.9,
    hasVerticalRing: true,
    palette: ['#a5f3fc', '#67e8f9', '#38bdf8'],
    style: 'banded',
    stats: [
      { label: 'One Year', value: '84 years' },
      { label: 'One Day', value: '17.2 hours' },
      { label: 'From Sun', value: '2.9B km' },
      { label: 'Moons', value: '28' },
    ],
    factsJunior: [
      'Uranus is a pale icy-blue planet that rolls on its side like a bowling ball!',
      'It has faint vertical rings looping over its top and bottom.',
      'Methane gas in its sky gives Uranus its cool aquamarine color.',
    ],
    factsExplorer: [
      'Uranus is tilted at a dramatic 98°, likely from an ancient giant collision early in Solar System history.',
      'It is classified as an "ice giant" rich in icy water, ammonia, and methane above a rocky core.',
      'Because of its extreme tilt, each pole gets 42 straight years of sunlight followed by 42 years of darkness.',
    ],
  },
  {
    id: 'neptune',
    name: 'Neptune',
    eyebrow: '8th Planet • Ice Giant',
    color: '#3b82f6',
    radius: 0.94,
    orbit: 30.2,
    speed: 0.14,
    spin: 0.95,
    palette: ['#60a5fa', '#2563eb', '#1d4ed8'],
    style: 'banded',
    stats: [
      { label: 'One Year', value: '165 years' },
      { label: 'One Day', value: '16 hours' },
      { label: 'From Sun', value: '4.5B km' },
      { label: 'Moons', value: '16' },
    ],
    factsJunior: [
      'Neptune is the farthest major planet from the Sun—a deep sapphire-blue world!',
      'It has the strongest supersonic winds in the entire Solar System.',
      'One year on Neptune takes 165 Earth years!',
    ],
    factsExplorer: [
      'Neptune was the first planet discovered using mathematics before anyone ever spotted it through a telescope.',
      'Winds on Neptune whip past 2,100 km/h—faster than the speed of sound on Earth.',
      'Its largest moon, Triton, orbits backwards and erupts geysers of nitrogen ice.',
    ],
  },
  {
    id: 'pluto',
    name: 'Pluto',
    eyebrow: 'Dwarf Planet • Icy Heart',
    color: '#f472b6',
    radius: 0.42,
    orbit: 34.4,
    speed: 0.1,
    spin: 0.45,
    palette: ['#f5e1d3', '#d6b29a', '#a67b63'],
    style: 'cratered',
    stats: [
      { label: 'Type', value: 'Dwarf Planet' },
      { label: 'One Year', value: '248 Earth yrs' },
      { label: 'Famous Spot', value: 'Giant Ice Heart!' },
      { label: 'Moons', value: '5 (Charon+)' },
    ],
    factsJunior: [
      'Meet lovable icy Pluto—it is smaller than our Moon, yet it wears a giant white HEART made of frozen nitrogen right on its tummy!',
      'Funny fact: Pluto is so far out that it hasn’t even finished ONE birthday lap around the Sun since it was discovered in 1930!',
      'It was named by an 11-year-old girl named Venetia Burney!',
    ],
    factsExplorer: [
      'NASA’s New Horizons spacecraft flew past Pluto in 2015 and revealed Tombaugh Regio—a 1,590 km heart-shaped glacier of frozen nitrogen.',
      'Pluto’s largest moon, Charon, is half as wide as Pluto itself, so the two orbit around a shared center point like cosmic dance partners.',
      'One year on Pluto lasts 248 Earth years, and its blue haze atmosphere freezes into snow when it swings farthest from the Sun.',
    ],
  },
];

const SPACE_QUIZ = [
  {
    question: 'Which planet is famous for its wide, icy rings?',
    options: ['Mercury', 'Saturn', 'Mars', 'Venus'],
    answerIndex: 1,
    highlightId: 'saturn',
    hint: 'Look at the 6th planet from the Sun!',
    explain: 'Saturn’s rings are made of billions of sparkling pieces of ice and rock.',
  },
  {
    question: 'Which planet is known as the Red Planet because of its rusty iron dust?',
    options: ['Mars', 'Jupiter', 'Neptune', 'Earth'],
    answerIndex: 0,
    highlightId: 'mars',
    hint: 'It sits right past Earth!',
    explain: 'Iron oxide on Mars gives it its warm reddish-orange glow.',
  },
  {
    question: 'Which is the largest planet in our Solar System?',
    options: ['Uranus', 'Earth', 'Jupiter', 'Saturn'],
    answerIndex: 2,
    highlightId: 'jupiter',
    hint: 'It has the famous Great Red Spot storm!',
    explain: 'Over 1,300 Earths could fit inside giant Jupiter.',
  },
  {
    question: 'Which icy-blue planet spins tipped sideways like a rolling ball?',
    options: ['Venus', 'Uranus', 'Mercury', 'Mars'],
    answerIndex: 1,
    highlightId: 'uranus',
    hint: 'Look for the light cyan planet with vertical rings!',
    explain: 'Uranus is tilted at 98 degrees on its side.',
  },
  {
    question: 'Which star sits at the center of our Solar System and gives Earth light?',
    options: ['The Moon', 'Neptune', 'The Sun', 'Venus'],
    answerIndex: 2,
    highlightId: 'sun',
    hint: 'It shines golden-yellow right in the middle!',
    explain: 'The Sun is our closest star, lighting up all 8 planets.',
  },
];

export function mountSpaceWorld(container) {
  let mode = 'solar'; // 'solar' | 'daynight' | 'quiz'
  let selectedId = 'earth';
  let paused = false;
  let showLabels = true;
  let showOrbits = true;
  let orbitSpeedScale = 1.0;
  let dayHour = 10; // 0..24 for Day & Night studio

  let viewport = null;

  const studio = createStudioShell(container, {
    worldTitle: 'Solar System & Space',
    themeClass: 'theme-space',
    activeMode: mode,
    modes: [
      { id: 'solar', label: 'Solar System' },
      { id: 'daynight', label: 'Day & Night' },
      { id: 'quiz', label: t('quizMode'), isQuiz: true },
    ],
    initialPrompt: 'Tap any planet to fly closer, or drag to orbit around the Sun!',
    onModeChange: (nextMode) => {
      mode = nextMode;
      rebuildScene();
    },
    onZoomIn: () => viewport?.zoomBy(0.78),
    onZoomOut: () => viewport?.zoomBy(1.28),
    onReset: () => {
      if (mode === 'solar') {
        selectedId = null;
        viewport?.flyTo([0, 20, 38], [0, 0, 0], 0.9);
        updateSolarDockActive();
      } else {
        viewport?.resetView();
      }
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
    cameraPos: [0, 20, 38],
    target: [0, 0, 0],
    minDistance: 3,
    maxDistance: 85,
    envIntensity: 0.34,
  });

  const solarGroup = new THREE.Group();
  const dayNightGroup = new THREE.Group();
  const stars = createStarfield(1600, 150);
  viewport.scene.add(stars, solarGroup, dayNightGroup);

  // Lighting
  const ambient = new THREE.AmbientLight(0x88a8d8, 0.55);
  const sunPoint = new THREE.PointLight(0xfff5d6, 3.2, 160, 0.5);
  const dnSunDir = new THREE.DirectionalLight(0xfff7e2, 2.5);
  dnSunDir.position.set(12, 3, 4);
  viewport.scene.add(ambient, sunPoint, dnSunDir);

  // Build Solar System Meshes
  const planetRefs = new Map();
  const orbitLines = [];

  CELESTIAL_BODIES.forEach((body, idx) => {
    const pivot = new THREE.Group();
    pivot.rotation.y = idx * 0.95; // nicely spaced starting angles
    solarGroup.add(pivot);

    let mesh;
    if (body.isEarth) {
      const earthGrp = new THREE.Group();
      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(body.radius, 48, 48),
        new THREE.MeshStandardMaterial({
          map: createEarthTexture(),
          roughnessMap: createEarthRoughnessTexture(),
          roughness: 0.9,
          metalness: 0.08,
        })
      );
      const clouds = new THREE.Mesh(
        new THREE.SphereGeometry(body.radius * 1.03, 36, 36),
        new THREE.MeshStandardMaterial({
          map: createCloudTexture(),
          transparent: true,
          opacity: 0.68,
          depthWrite: false,
        })
      );
      const atmo = createFresnelGlowMesh(body.radius * 1.11, 0x38bdf8, 0.9, 3.0);
      // Orbiting Cratered Moon
      const moonPivot = new THREE.Group();
      const moon = new THREE.Mesh(
        new THREE.SphereGeometry(0.2, 24, 24),
        new THREE.MeshStandardMaterial({
          map: createPlanetTexture(['#e2e8f0', '#cbd5e1', '#94a3b8'], 'cratered'),
          roughness: 0.88,
        })
      );
      moon.position.x = 1.45;
      moonPivot.add(moon);
      earthGrp.add(sphere, clouds, atmo, moonPivot);
      earthGrp.userData.moonPivot = moonPivot;
      earthGrp.userData.clouds = clouds;
      mesh = earthGrp;
    } else if (body.id === 'sun') {
      const sunGrp = new THREE.Group();
      const core = new THREE.Mesh(
        new THREE.SphereGeometry(body.radius, 56, 56),
        new THREE.MeshBasicMaterial({ map: createPlanetTexture(body.palette, 'sun') })
      );
      const innerCorona = createFresnelGlowMesh(body.radius * 1.14, 0xffd166, 1.15, 2.1);
      const outerCorona = createFresnelGlowMesh(body.radius * 1.38, 0xfb8500, 0.68, 3.2);
      sunGrp.add(core, innerCorona, outerCorona);
      mesh = sunGrp;
    } else {
      const planetGrp = new THREE.Group();
      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(body.radius, 44, 44),
        new THREE.MeshStandardMaterial({
          map: createPlanetTexture(body.palette, body.style),
          roughness: 0.68,
          metalness: 0.04,
        })
      );
      planetGrp.add(sphere);

      // Subtle atmospheric Fresnel glow for gas/ice giants & Venus
      if (['venus', 'jupiter', 'saturn', 'uranus', 'neptune'].includes(body.id)) {
        const atmoCol = new THREE.Color(body.color).getHex();
        planetGrp.add(createFresnelGlowMesh(body.radius * 1.09, atmoCol, 0.55, 3.2));
      }

      if (body.hasRings) {
        const ring = new THREE.Mesh(
          createRadialRingGeometry(body.radius * 1.32, body.radius * 2.38, 108),
          new THREE.MeshStandardMaterial({
            map: createSaturnRingTexture(),
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.96,
            roughness: 0.55,
          })
        );
        ring.rotation.x = Math.PI / 2 - 0.42;
        planetGrp.add(ring);
      }
      if (body.hasVerticalRing) {
        const ring = new THREE.Mesh(
          createRadialRingGeometry(body.radius * 1.32, body.radius * 1.72, 72),
          new THREE.MeshBasicMaterial({
            color: 0xbaf3ff,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.42,
          })
        );
        ring.rotation.y = Math.PI / 2;
        planetGrp.add(ring);
      }
      mesh = planetGrp;
    }

    mesh.position.x = body.orbit;
    mesh.userData.pickId = body.id;
    pivot.add(mesh);
    viewport.clickables.push(mesh);

    if (body.orbit > 0) {
      const orbitGeo = new THREE.RingGeometry(body.orbit - 0.04, body.orbit + 0.04, 128);
      const orbitMat = new THREE.MeshBasicMaterial({
        color: 0x60a5fa,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.24,
      });
      const orbitRing = new THREE.Mesh(orbitGeo, orbitMat);
      orbitRing.rotation.x = Math.PI / 2;
      solarGroup.add(orbitRing);
      orbitLines.push(orbitRing);
    }

    planetRefs.set(body.id, { body, pivot, mesh });
  });

  // Sculpted 3D Instanced Asteroid Belt between Mars (12.2) and Jupiter (16.8)
  const beltCount = 260;
  const rockGeo = new THREE.DodecahedronGeometry(0.11, 0);
  const rockMat = new THREE.MeshStandardMaterial({ color: 0xb8c2d1, roughness: 0.85, metalness: 0.12 });
  const belt = new THREE.InstancedMesh(rockGeo, rockMat, beltCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < beltCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const r = 13.6 + Math.random() * 1.65;
    dummy.position.set(Math.cos(angle) * r, (Math.random() - 0.5) * 0.65, Math.sin(angle) * r);
    dummy.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
    const sc = 0.45 + Math.random() * 1.15;
    dummy.scale.set(sc, sc * (0.65 + Math.random() * 0.5), sc * (0.7 + Math.random() * 0.5));
    dummy.updateMatrix();
    belt.setMatrixAt(i, dummy.matrix);
  }
  belt.instanceMatrix.needsUpdate = true;
  solarGroup.add(belt);

  // Build Day & Night Close-Up Earth Group
  const dnTiltGroup = new THREE.Group();
  dnTiltGroup.rotation.z = THREE.MathUtils.degToRad(23.5);
  dayNightGroup.add(dnTiltGroup);

  const dnEarth = new THREE.Mesh(
    new THREE.SphereGeometry(2.8, 64, 64),
    new THREE.MeshStandardMaterial({
      map: createEarthTexture(),
      roughnessMap: createEarthRoughnessTexture(),
      roughness: 0.9,
      metalness: 0.08,
    })
  );
  const dnClouds = new THREE.Mesh(
    new THREE.SphereGeometry(2.86, 48, 48),
    new THREE.MeshStandardMaterial({
      map: createCloudTexture(),
      transparent: true,
      opacity: 0.64,
      depthWrite: false,
    })
  );
  const dnAtmo = createFresnelGlowMesh(3.04, 0x38bdf8, 0.82, 3.0);
  // Axis rod & Equator ring
  const axisRod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.038, 0.038, 7.3, 16),
    new THREE.MeshStandardMaterial({ color: 0xffd166, metalness: 0.78, roughness: 0.22 })
  );
  const equator = new THREE.Mesh(
    new THREE.TorusGeometry(2.94, 0.025, 14, 108),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.75 })
  );
  equator.rotation.x = Math.PI / 2;
  // Bright Sun sphere + corona on the right
  const dnSunGrp = new THREE.Group();
  const dnSun = new THREE.Mesh(
    new THREE.SphereGeometry(0.95, 36, 36),
    new THREE.MeshBasicMaterial({ map: createPlanetTexture(['#fff3b0', '#ffbe0b', '#fb8500'], 'sun') })
  );
  const dnSunGlow = createFresnelGlowMesh(1.28, 0xffb703, 0.95, 2.2);
  dnSunGrp.add(dnSun, dnSunGlow);
  dnSunGrp.position.set(8.2, 1.2, 1.8);
  dnTiltGroup.add(dnEarth, dnClouds, dnAtmo, axisRod, equator);
  dayNightGroup.add(dnSunGrp);

  function selectBody(id, fly = true) {
    const ref = planetRefs.get(id);
    if (!ref) return;
    selectedId = id;
    recordDiscovery(`space:${id}`, ref.body.name);
    updateSolarDockActive();

    const facts = state.level === 'junior' ? ref.body.factsJunior : ref.body.factsExplorer;
    renderInspectorCard(studio.drawerContent, {
      eyebrow: ref.body.eyebrow,
      title: ref.body.name,
      stats: ref.body.stats,
      facts,
      speechText: `${ref.body.name}. ${facts.join(' ')}`,
      extraHTML: `
        <div class="control-section">
          <div class="control-section-title">Space Controls</div>
          <div class="toggle-grid">
            <button type="button" class="toggle-pill-btn ${showOrbits ? 'is-active' : ''}" id="toggle-orbits-btn">Orbit Rings</button>
            <button type="button" class="toggle-pill-btn" id="see-all-solar-btn">See Whole System</button>
          </div>
        </div>
      `,
    });

    studio.drawerContent.querySelector('#toggle-orbits-btn')?.addEventListener('click', (e) => {
      playChime('tap');
      showOrbits = !showOrbits;
      orbitLines.forEach((l) => (l.visible = showOrbits));
      e.currentTarget.classList.toggle('is-active', showOrbits);
    });
    studio.drawerContent.querySelector('#see-all-solar-btn')?.addEventListener('click', () => {
      playChime('tap');
      selectedId = null;
      viewport.flyTo([0, 20, 38], [0, 0, 0], 0.9);
      updateSolarDockActive();
    });

    if (fly && mode !== 'daynight') {
      const worldPos = new THREE.Vector3();
      ref.mesh.getWorldPosition(worldPos);
      const dist = Math.max(ref.body.radius * 4.4, 3.6);
      const offset = worldPos.clone().normalize().multiplyScalar(dist);
      if (offset.length() < 0.1) offset.set(0, 2.5, dist);
      offset.y += ref.body.radius * 1.4;
      viewport.flyTo(
        [worldPos.x + offset.x, worldPos.y + offset.y, worldPos.z + offset.z],
        [worldPos.x, worldPos.y, worldPos.z],
        0.9
      );
    }
  }

  function updateSolarDockActive() {
    studio.bottomDock.querySelectorAll('[data-planet-id]').forEach((chip) => {
      chip.classList.toggle('is-active', chip.dataset.planetId === selectedId);
    });
  }

  function renderSolarDock() {
    studio.bottomDock.innerHTML = `
      <div class="slider-dock-card">
        <span class="slider-label">Orbit Speed</span>
        <input type="range" class="kid-slider" id="solar-speed-slider" min="0" max="3" step="0.1" value="${orbitSpeedScale}" />
        <span class="slider-label" id="solar-speed-val">${orbitSpeedScale.toFixed(1)}×</span>
      </div>
      <div class="dock-bar" role="listbox" aria-label="Select a planet">
        ${CELESTIAL_BODIES.map(
          (b) => `
          <button type="button" class="dock-chip ${selectedId === b.id ? 'is-active' : ''}" data-planet-id="${b.id}">
            <span class="dock-chip-dot" style="background:${b.color}"></span>
            <span>${b.name}</span>
          </button>`
        ).join('')}
      </div>
    `;

    studio.bottomDock.querySelector('#solar-speed-slider').addEventListener('input', (e) => {
      orbitSpeedScale = Number(e.target.value);
      studio.bottomDock.querySelector('#solar-speed-val').textContent = `${orbitSpeedScale.toFixed(1)}×`;
    });

    studio.bottomDock.querySelectorAll('[data-planet-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        playChime('tap');
        selectBody(btn.dataset.planetId, true);
      });
    });
  }

  function renderDayNightUI() {
    const timeLabel = `${String(Math.floor(dayHour)).padStart(2, '0')}:00`;
    studio.bottomDock.innerHTML = `
      <div class="slider-dock-card">
        <span class="slider-label">Spin Earth (24h)</span>
        <input type="range" class="kid-slider" id="daynight-slider" min="0" max="24" step="0.25" value="${dayHour}" />
        <span class="slider-label" id="daynight-time">${timeLabel}</span>
      </div>
    `;
    studio.bottomDock.querySelector('#daynight-slider').addEventListener('input', (e) => {
      dayHour = Number(e.target.value);
      const hh = String(Math.floor(dayHour) % 24).padStart(2, '0');
      const mm = dayHour % 1 >= 0.5 ? '30' : '00';
      studio.bottomDock.querySelector('#daynight-time').textContent = `${hh}:${mm}`;
      dnEarth.rotation.y = (dayHour / 24) * Math.PI * 2;
      dnClouds.rotation.y = dnEarth.rotation.y * 1.05;
    });

    const facts =
      state.level === 'junior'
        ? [
            'The side of Earth facing the Sun has bright daytime.',
            'The side facing away from the Sun is in shadow—that is nighttime!',
            'Earth makes one full spin every 24 hours, so every place gets both day and night.',
          ]
        : [
            'Earth rotates eastward at about 1,670 km/h at the Equator, completing one full spin in 24 hours.',
            'Notice the golden axis rod tilted at 23.5°—this tilt gives Earth its four seasons as it orbits the Sun.',
            'Drag the slider to spin Earth and watch continents travel from bright sunrise into starry night.',
          ];

    renderInspectorCard(studio.drawerContent, {
      eyebrow: 'Earth Science Lab',
      title: 'Day, Night & Tilt',
      subtitle: 'See why the Sun rises and sets every day',
      stats: [
        { label: 'One Spin', value: '24 Hours' },
        { label: 'Axial Tilt', value: '23.5°' },
      ],
      facts,
      speechText: `Day, Night and Tilt. ${facts.join(' ')}`,
    });
  }

  function rebuildScene() {
    studio.labelsLayer.innerHTML = '';
    if (mode === 'daynight') {
      solarGroup.visible = false;
      dayNightGroup.visible = true;
      sunPoint.intensity = 0;
      dnSunDir.intensity = 2.6;
      ambient.intensity = 0.22; // crisp day/night terminator contrast!
      viewport.flyTo([0, 2.2, 9.2], [0, 0, 0], 0.8);
      studio.setPrompt('Slide to spin Earth through 24 hours of sunlight and night shadow!');
      renderDayNightUI();
    } else {
      solarGroup.visible = true;
      dayNightGroup.visible = false;
      sunPoint.intensity = 3.2;
      dnSunDir.intensity = 0;
      ambient.intensity = 0.58;
      if (mode === 'quiz') {
        studio.setPrompt('Space Explorer Mission: Answer each question to earn Explorer Stars!');
        studio.bottomDock.innerHTML = '';
        viewport.flyTo([0, 20, 38], [0, 0, 0], 0.85);
        renderQuizDrawer(studio.drawerContent, SPACE_QUIZ, (planetId) => {
          const ref = planetRefs.get(planetId);
          if (ref) {
            const p = new THREE.Vector3();
            ref.mesh.getWorldPosition(p);
            const d = Math.max(ref.body.radius * 4.5, 4.2);
            viewport.flyTo([p.x + d, p.y + d * 0.45, p.z + d], [p.x, p.y, p.z], 0.9);
          }
        });
      } else {
        studio.setPrompt('Tap any planet to fly closer, or drag to orbit around the Sun!');
        renderSolarDock();
        selectBody(selectedId || 'earth', false);
      }
    }
  }

  viewport.onPick = (pickId) => {
    if (mode !== 'solar') return;
    playChime('discover');
    selectBody(pickId, true);
  };

  const labelItems = CELESTIAL_BODIES.map((b) => ({
    id: b.id,
    label: b.name,
    color: b.color,
    offsetY: 16,
    getWorldPos: () => {
      const ref = planetRefs.get(b.id);
      const v = new THREE.Vector3();
      ref.mesh.getWorldPosition(v);
      v.y += b.radius + 0.3;
      return v;
    },
    onClick: () => {
      if (mode !== 'solar') return;
      playChime('tap');
      selectBody(b.id, true);
    },
  }));

  viewport.onUpdate = (dt) => {
    if (!paused) {
      if (mode !== 'daynight') {
        CELESTIAL_BODIES.forEach((b) => {
          const ref = planetRefs.get(b.id);
          if (b.orbit > 0) {
            ref.pivot.rotation.y += dt * b.speed * 0.22 * orbitSpeedScale;
          }
          ref.mesh.rotation.y += dt * b.spin * 0.6;
          if (ref.mesh.userData.moonPivot) {
            ref.mesh.userData.moonPivot.rotation.y += dt * 1.4 * orbitSpeedScale;
            ref.mesh.userData.clouds.rotation.y += dt * 0.15;
          }
        });
        belt.rotation.y += dt * 0.03 * orbitSpeedScale;
      } else {
        dnClouds.rotation.y += dt * 0.08;
      }
    }

    viewport.updateLabels(
      studio.labelsLayer,
      labelItems,
      selectedId,
      showLabels && mode === 'solar'
    );
  };

  rebuildScene();

  return () => {
    viewport.dispose();
  };
}
