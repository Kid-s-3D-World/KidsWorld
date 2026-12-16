// World 7: AI & Robot Brain Lab (Interactive 3D Neural Network + Trainable 3D Helper Robot + AI Safety Quiz)
import * as THREE from 'three';
import { state, recordDiscovery, awardQuizStar } from '../core/state.js';
import { playChime } from '../core/speech.js';
import { t } from '../data/i18n.js';
import {
  WorldViewport,
  createWoodTexture,
  createFresnelGlowMesh,
  createAmbientMotes,
  createCurvedTube,
} from '../core/three-utils.js';
import { createStudioShell, renderInspectorCard, renderQuizDrawer } from '../components/StudioLayout.js';

const INPUT_CLUES = [
  { id: 'whiskers', label: 'Whiskers & Fur', color: '#f5a623' },
  { id: 'legs', label: '4 Paws / Legs', color: '#18a96b' },
  { id: 'wheels', label: 'Spinning Wheels', color: '#2589f5' },
  { id: 'wings', label: 'Wings / Fins', color: '#0ea5a4' },
  { id: 'round', label: 'Round & Sweet', color: '#ff6b4a' },
];

const HIDDEN_PATTERNS = [
  { id: 'h-pet', label: 'Animal Pattern', weights: [0.95, 0.9, 0.0, 0.1, 0.05] },
  { id: 'h-drive', label: 'Road Pattern', weights: [0.0, 0.05, 1.0, 0.15, 0.1] },
  { id: 'h-fly', label: 'Sky Pattern', weights: [0.0, 0.0, 0.1, 1.0, 0.05] },
  { id: 'h-food', label: 'Fruit Pattern', weights: [0.0, 0.0, 0.0, 0.0, 1.0] },
];

const OUTPUT_OBJECTS = [
  {
    id: 'cat',
    name: 'Cute Cat',
    color: '#f5a623',
    clues: [1, 1, 0, 0, 0],
    outWeights: [0.95, 0.0, 0.05, 0.0],
    extraBias: (clues) => (clues[0] ? 0.35 : 0),
    factsJunior: [
      'Watch the glowing signals zip from "Whiskers & Fur" + "4 Paws" into the Animal Pattern neuron!',
      'AI does not "see" a cat the way eyes do—it spots math clues and guesses the best match!',
      'Try toggling different clues below to see how the 3D AI brain changes its guess!',
    ],
    factsExplorer: [
      'Each connection line carries a numeric "weight." Strong clues pass bright energy to the hidden layer.',
      'The output layer converts neuron scores into probabilities—here "Cute Cat" wins with high confidence!',
      'Toggle individual input features to experiment with how neural networks classify unseen combinations.',
    ],
  },
  {
    id: 'dog',
    name: 'Playful Dog',
    color: '#18a96b',
    clues: [0, 1, 0, 0, 0],
    outWeights: [0.85, 0.05, 0.0, 0.0],
    extraBias: (clues) => (!clues[0] && clues[1] ? 0.42 : 0),
    factsJunior: [
      'A dog has 4 paws just like a cat, so both Animal neurons light up!',
      'Without tiny cat whiskers, the AI brain leans toward "Playful Dog" instead!',
      'That is why AI learns best when humans show it lots of clear clues.',
    ],
    factsExplorer: [
      'Notice how Cat and Dog share the "4 Paws" feature—similar categories activate overlapping hidden neurons!',
      'In machine learning, distinguishing close classes (like cats vs. dogs) requires subtle distinguishing features.',
      'Real image AIs check millions of tiny pixel-edge patterns across dozens of hidden layers.',
    ],
  },
  {
    id: 'apple',
    name: 'Red Apple',
    color: '#ff6b4a',
    clues: [0, 0, 0, 0, 1],
    outWeights: [0.0, 0.0, 0.0, 1.0],
    extraBias: (clues) => (clues[4] ? 0.3 : 0),
    factsJunior: [
      'When "Round & Sweet" lights up, energy zooms straight to the Fruit Pattern and predicts Red Apple!',
      'Notice the Animal and Road neurons stay quiet—AI ignores clues that do not match.',
      'Grocery stores use friendly AI cameras to sort fresh apples by ripeness!',
    ],
    factsExplorer: [
      'Sparse activation happens here: only the bottom fruit pathway fires strongly while unrelated pathways stay near zero.',
      'Computer vision systems inspect color histograms and round contours to classify fruits on real farm conveyor belts.',
      'Try turning on BOTH "Wheels" and "Round & Sweet" to see AI split its confidence when clues are mixed!',
    ],
  },
  {
    id: 'bus',
    name: 'School Bus',
    color: '#2589f5',
    clues: [0, 0, 1, 0, 0],
    outWeights: [0.0, 1.0, 0.0, 0.0],
    extraBias: (clues) => (clues[2] ? 0.35 : 0),
    factsJunior: [
      '"Spinning Wheels" activates the Road Pattern neuron and makes the AI guess School Bus!',
      'Self-driving cars use AI brains like this to spot buses, bikes, and crosswalks safely.',
      'Every bright golden pulse shows information traveling from clue to guess!',
    ],
    factsExplorer: [
      'Autonomous vehicles run real-time neural networks at 30+ frames per second to detect buses, cyclists, and stop signs.',
      'High connection weight between "Spinning Wheels" and "Road Pattern" creates a confident prediction.',
      'Engineers test road AIs in millions of simulated 3D miles before driving on real streets.',
    ],
  },
  {
    id: 'rocket',
    name: 'Space Rocket',
    color: '#0ea5a4',
    clues: [0, 0, 0, 1, 0],
    outWeights: [0.0, 0.08, 1.0, 0.0],
    extraBias: (clues) => (clues[3] ? 0.35 : 0),
    factsJunior: [
      '"Wings / Fins" fires the Sky Pattern neuron and launches our prediction to Space Rocket!',
      'NASA uses AI helpers on Mars rovers to steer safely around bumpy rocks all by themselves!',
      'Click any glowing ball in the 3D brain to toggle clues yourself!',
    ],
    factsExplorer: [
      'Spacecraft AI like NASA’s AutoNav lets Mars rovers analyze 3D terrain and choose safe driving paths without waiting 14 minutes for Earth commands.',
      'Notice the Sky Pattern hidden neuron bridges input wings/fins to the Rocket output node.',
      'What happens if you activate BOTH "Wings / Fins" and "Wheels"? Watch the AI weigh both possibilities!',
    ],
  },
];

const ROBOT_TRAIN_ITEMS = [
  { id: 'bottle', name: 'Plastic Bottle', category: 'recycle', color: '#38bdf8', shape: 'bottle' },
  { id: 'banana', name: 'Banana Peel', category: 'compost', color: '#facc15', shape: 'banana' },
  { id: 'can', name: 'Metal Soda Can', category: 'recycle', color: '#fb7185', shape: 'can' },
  { id: 'applecore', name: 'Apple Core', category: 'compost', color: '#ef4444', shape: 'apple' },
  { id: 'box', name: 'Cardboard Box', category: 'recycle', color: '#d99a5b', shape: 'box' },
  { id: 'leaf', name: 'Green Leaf', category: 'compost', color: '#22c55e', shape: 'leaf' },
];

const ROBOT_TEST_ITEMS = [
  { id: 'test-jar', name: 'Mystery Glass Jar', category: 'recycle', color: '#60a5fa', shape: 'bottle' },
  { id: 'test-orange', name: 'Mystery Orange Peel', category: 'compost', color: '#fb923c', shape: 'apple' },
  { id: 'test-tin', name: 'Mystery Tin Can', category: 'recycle', color: '#94a3b8', shape: 'can' },
  { id: 'test-twig', name: 'Mystery Garden Leaf', category: 'compost', color: '#16a34a', shape: 'leaf' },
];

const AI_QUIZ = [
  {
    question: 'How does an AI learn to recognize a cat or sort recycling?',
    options: [
      'By magic spells',
      'By studying lots of labeled examples (training data)',
      'It is born already knowing everything',
      'Only by guessing randomly forever',
    ],
    answerIndex: 1,
    highlightId: 'cat',
    hint: 'Think about how you taught Robo-Bot in the Train Robo-Bot tab!',
    explain: 'AI learns patterns from examples called training data—better examples make smarter AI!',
  },
  {
    question: 'In a 3D Neural Network, what do the glowing connected spheres represent?',
    options: ['Planets in space', 'Tiny math helpers called Neurons', 'Water drops', 'Magnets'],
    answerIndex: 1,
    highlightId: 'rocket',
    hint: 'They are inspired by nerve cells inside our own brains!',
    explain: 'Artificial neurons pass weighted signals from input clues to a final prediction.',
  },
  {
    question: 'What happens if you train an AI robot with ONLY 1 example or wrong labels?',
    options: [
      'It becomes 100% perfect instantly',
      'It gets confused and makes silly mistakes',
      'It turns into a real puppy',
      'It stops needing electricity',
    ],
    answerIndex: 1,
    highlightId: 'dog',
    hint: 'Remember testing Robo-Bot before teaching it!',
    explain: 'Just like people practicing a skill, AI needs plenty of accurate, varied examples.',
  },
  {
    question: 'Who should always stay in charge of deciding how AI is used safely and fairly?',
    options: ['Nobody', 'Humans—kids, parents, teachers, and engineers!', 'Only toaster ovens', 'Random dice'],
    answerIndex: 1,
    highlightId: 'bus',
    hint: 'AI is a helpful tool built to assist people!',
    explain: 'AI is a powerful tool, and kind, thoughtful humans stay responsible for keeping it safe and helpful.',
  },
];

export function mountAiWorld(container) {
  let mode = 'network'; // 'network' | 'robot' | 'quiz'
  let activeClues = [1, 1, 0, 0, 0]; // Default: Cute Cat
  let selectedPresetId = 'cat';
  let paused = false;
  let showLabels = true;

  // Trainable Robo-Bot state
  let trainedRecycle = 0;
  let trainedCompost = 0;
  let currentTrainIdx = 0;
  let testIdx = 0;
  let robotStatus = 'Teach me by clicking Recycle or Compost below!';
  let robotMood = 'curious'; // 'curious' | 'happy' | 'confused'
  let sortingAnim = null; // { targetBinX, elapsed, duration, correct }
  let currentItemMesh = null;

  let viewport = null;

  const studio = createStudioShell(container, {
    worldTitle: 'AI & Robot Brain Lab',
    themeClass: 'theme-ai',
    activeMode: mode,
    modes: [
      { id: 'network', label: '3D Neural Network' },
      { id: 'robot', label: 'Train Robo-Bot' },
      { id: 'quiz', label: t('quizMode'), isQuiz: true },
    ],
    initialPrompt: 'Pick an object or tap glowing input clues to watch the 3D AI brain think live!',
    onModeChange: (m) => {
      mode = m;
      rebuildMode();
    },
    onZoomIn: () => viewport?.zoomBy(0.8),
    onZoomOut: () => viewport?.zoomBy(1.25),
    onReset: () => {
      if (mode === 'robot') viewport?.flyTo([0, 3.0, 6.8], [0, 0.2, 0], 0.8);
      else viewport?.flyTo([0, 0.8, 8.6], [0, 0, 0], 0.8);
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
    cameraPos: [0, 0.8, 8.6],
    target: [0, 0, 0],
    minDistance: 3.5,
    maxDistance: 14,
  });

  // Bright, crisp sunlit tech-museum lighting
  const hemi = new THREE.HemisphereLight(0xffffff, 0xdbeafe, 1.3);
  const key = new THREE.DirectionalLight(0xfffdf8, 1.4);
  key.position.set(6, 9, 8);
  key.castShadow = true;
  const accent = new THREE.DirectionalLight(0x93c5fd, 0.55);
  accent.position.set(-7, 2, -5);
  viewport.scene.add(hemi, key, accent);

  const netRoot = new THREE.Group();
  const robotRoot = new THREE.Group();
  const aiMotes = createAmbientMotes(42, { x: 5.5, y: 3.6, z: 4.0 }, ['#38bdf8', '#fbbf24', '#14b8a6', '#ffffff'], 0.14);
  viewport.scene.add(netRoot, robotRoot, aiMotes);

  // =========================================================================
  // 1. 3D Neural Network Architecture (5 Input -> 4 Hidden -> 5 Output)
  // =========================================================================
  const inputNodes = [];
  const hiddenNodes = [];
  const outputNodes = [];
  const synapseLines = [];
  const signalPulses = [];

  const createNeuron = (x, y, z, radius, colorHex, pickId = null) => {
    const mat = new THREE.MeshPhysicalMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 0.22,
      roughness: 0.14,
      metalness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 36, 36), mat);
    mesh.position.set(x, y, z);
    if (pickId) mesh.userData.pickId = pickId;

    const halo = createFresnelGlowMesh(radius * 1.38, colorHex, 0.72, 2.4);
    mesh.add(halo);
    netRoot.add(mesh);
    return { mesh, mat, halo, pos: new THREE.Vector3(x, y, z), activation: 0 };
  };

  INPUT_CLUES.forEach((clue, i) => {
    const y = (2 - i) * 1.05;
    const node = createNeuron(-3.1, y, 0, 0.34, new THREE.Color(clue.color).getHex(), `clue:${i}`);
    node.clue = clue;
    inputNodes.push(node);
  });

  HIDDEN_PATTERNS.forEach((pat, i) => {
    const y = (1.5 - i) * 1.15;
    const z = (i % 2 === 0 ? 1 : -1) * 0.45;
    const node = createNeuron(0, y, z, 0.32, 0x0ea5a4);
    node.pattern = pat;
    hiddenNodes.push(node);
  });

  OUTPUT_OBJECTS.forEach((obj, i) => {
    const y = (2 - i) * 1.05;
    const node = createNeuron(3.1, y, 0, 0.36, new THREE.Color(obj.color).getHex(), `preset:${obj.id}`);
    node.obj = obj;
    outputNodes.push(node);
  });

  // Build Sculpted 3D Glass Fiber-Optic Synapse Tubes + Animated Traveling Pulses
  const addSynapse = (fromNode, toNode, layerIdx, weight) => {
    const lift = (fromNode.pos.y - toNode.pos.y) * 0.12;
    const { mesh: line, curve, mat } = createCurvedTube(
      fromNode.pos,
      toNode.pos,
      weight > 0.35 ? 0.024 : 0.012,
      lift,
      0x94a3b8,
      0.2
    );
    netRoot.add(line);
    synapseLines.push({ line, mat, fromNode, toNode, layerIdx, weight });

    if (weight > 0.3) {
      const pulse = new THREE.Mesh(
        new THREE.SphereGeometry(0.095, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0xffd166 })
      );
      pulse.visible = false;
      netRoot.add(pulse);
      signalPulses.push({
        mesh: pulse,
        curve,
        fromNode,
        toNode,
        phase: Math.random(),
        speed: 0.65 + Math.random() * 0.35,
      });
    }
  };

  inputNodes.forEach((inNode, i) => {
    hiddenNodes.forEach((hNode) => {
      addSynapse(inNode, hNode, 0, hNode.pattern.weights[i]);
    });
  });

  hiddenNodes.forEach((hNode, hIdx) => {
    outputNodes.forEach((outNode) => {
      addSynapse(hNode, outNode, 1, outNode.obj.outWeights[hIdx]);
    });
  });

  function computeNetwork() {
    // 1. Input activations
    inputNodes.forEach((n, i) => {
      n.activation = activeClues[i];
    });

    // 2. Hidden pattern layer
    hiddenNodes.forEach((h) => {
      let sum = 0;
      inputNodes.forEach((inp, i) => {
        sum += inp.activation * h.pattern.weights[i];
      });
      h.activation = Math.min(1, sum);
    });

    // 3. Output scores + softmax confidence %
    const rawScores = OUTPUT_OBJECTS.map((obj, idx) => {
      let s = 0.06;
      hiddenNodes.forEach((h, hIdx) => {
        s += h.activation * obj.outWeights[hIdx];
      });
      s += obj.extraBias(activeClues);
      outputNodes[idx].raw = s;
      return s;
    });

    const expScores = rawScores.map((v) => Math.exp(v * 3.2));
    const sumExp = expScores.reduce((a, b) => a + b, 0);
    let bestIdx = 0;
    let bestProb = -1;

    outputNodes.forEach((o, i) => {
      o.activation = expScores[i] / sumExp;
      if (o.activation > bestProb) {
        bestProb = o.activation;
        bestIdx = i;
      }
    });

    // Visual glow updates
    [...inputNodes, ...hiddenNodes, ...outputNodes].forEach((n) => {
      n.mat.emissiveIntensity = 0.14 + n.activation * 0.95;
      if (n.halo.material.uniforms?.uIntensity) {
        n.halo.material.uniforms.uIntensity.value = 0.25 + n.activation * 0.95;
      }
      const sc = 0.92 + n.activation * 0.34;
      n.mesh.scale.setScalar(sc);
    });

    synapseLines.forEach((s) => {
      const strength = s.fromNode.activation * s.weight;
      const col = strength > 0.35 ? 0xf59e0b : 0x94a3b8;
      s.mat.color.setHex(col);
      s.mat.emissive.setHex(col);
      s.mat.emissiveIntensity = strength > 0.35 ? 0.65 : 0.05;
      s.mat.opacity = 0.14 + strength * 0.78;
    });

    return { bestObj: OUTPUT_OBJECTS[bestIdx], probs: outputNodes.map((o) => Math.round(o.activation * 100)) };
  }

  function renderNetworkDrawer() {
    const { bestObj, probs } = computeNetwork();
    const facts = state.level === 'junior' ? bestObj.factsJunior : bestObj.factsExplorer;

    const barsHTML = OUTPUT_OBJECTS.map((o, idx) => {
      const pct = probs[idx];
      const isWinner = o.id === bestObj.id;
      return `
        <div class="ai-bar-row">
          <div class="ai-bar-meta">
            <strong>${o.name}</strong>
            <span>${pct}%</span>
          </div>
          <div class="ai-bar-track">
            <div class="ai-bar-fill ${isWinner ? 'is-winner' : ''}" style="width:${pct}%;background:${o.color}"></div>
          </div>
        </div>
      `;
    }).join('');

    const clueButtonsHTML = INPUT_CLUES.map(
      (c, i) => `
      <button type="button" class="toggle-pill-btn ${activeClues[i] ? 'is-active' : ''}" data-toggle-clue="${i}">
        ${activeClues[i] ? '✓ ' : ''}${c.label}
      </button>`
    ).join('');

    renderInspectorCard(studio.drawerContent, {
      eyebrow: 'Live 3D AI Prediction',
      title: `AI Guesses: ${bestObj.name}`,
      subtitle: 'Toggle input clues to see the 3D neural pathways change in real time!',
      facts,
      speechText: `The AI predicts ${bestObj.name}. ${facts[0]}`,
      extraHTML: `
        <div class="control-section">
          <div class="control-section-title">AI Confidence Meter</div>
          <div class="ai-bars-stack">${barsHTML}</div>
        </div>
        <div class="control-section">
          <div class="control-section-title">Toggle Input Clues</div>
          <div class="toggle-grid">${clueButtonsHTML}</div>
        </div>
      `,
    });

    studio.drawerContent.querySelectorAll('[data-toggle-clue]').forEach((btn) => {
      btn.addEventListener('click', () => {
        playChime('tap');
        const idx = Number(btn.dataset.toggleClue);
        activeClues[idx] = activeClues[idx] ? 0 : 1;
        selectedPresetId = null;
        updateNetworkDockActive();
        renderNetworkDrawer();
      });
    });
  }

  function selectPreset(id) {
    const obj = OUTPUT_OBJECTS.find((o) => o.id === id) || OUTPUT_OBJECTS[0];
    selectedPresetId = obj.id;
    activeClues = [...obj.clues];
    recordDiscovery(`ai:${obj.id}`, `AI Brain: ${obj.name}`);
    updateNetworkDockActive();
    renderNetworkDrawer();
  }

  function updateNetworkDockActive() {
    studio.bottomDock.querySelectorAll('[data-ai-preset]').forEach((b) => {
      b.classList.toggle('is-active', b.dataset.aiPreset === selectedPresetId);
    });
  }

  function renderNetworkDock() {
    studio.bottomDock.innerHTML = `
      <div class="dock-bar" role="listbox" aria-label="Feed an object to the AI">
        ${OUTPUT_OBJECTS.map(
          (o) => `
          <button type="button" class="dock-chip ${selectedPresetId === o.id ? 'is-active' : ''}" data-ai-preset="${o.id}">
            <span class="dock-chip-dot" style="background:${o.color}"></span>
            <span>Feed: ${o.name}</span>
          </button>`
        ).join('')}
      </div>
    `;
    studio.bottomDock.querySelectorAll('[data-ai-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        playChime('discover');
        selectPreset(btn.dataset.aiPreset);
      });
    });
  }

  // =========================================================================
  // 2. Trainable 3D Helper Robot ("Robo-Bot") + Sorting Workbench
  // =========================================================================
  const table = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 0.32, 3.8),
    new THREE.MeshStandardMaterial({ map: createWoodTexture(), roughness: 0.72 })
  );
  table.position.y = -1.2;
  table.receiveShadow = true;
  robotRoot.add(table);

  // Cute friendly 3D Robo-Bot (Ceramic Clearcoat + Holographic Scanner)
  const robo = new THREE.Group();
  robo.position.set(0, 0.25, -0.75);
  const whiteMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.16, clearcoat: 0.9, clearcoatRoughness: 0.1 });
  const coralMat = new THREE.MeshPhysicalMaterial({ color: 0xff6b4a, roughness: 0.24, clearcoat: 0.65 });
  const visorMat = new THREE.MeshPhysicalMaterial({ color: 0x0b1224, roughness: 0.06, metalness: 0.3, clearcoat: 1.0 });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.62, 0.65, 16, 28), whiteMat);
  const chestRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.24, 0.045, 12, 28),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.45 })
  );
  chestRing.position.set(0, 0.05, 0.6);

  const head = new THREE.Group();
  head.position.set(0, 1.08, 0);
  const headShell = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.86, 0.92), whiteMat);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.56, 0.08), visorMat);
  visor.position.set(0, 0.02, 0.44);
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 16), eyeMat);
  eyeL.position.set(-0.22, 0.06, 0.49);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.22;
  const earL = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.14, 16), coralMat);
  earL.rotation.z = Math.PI / 2;
  earL.position.set(-0.64, 0, 0);
  const earR = earL.clone();
  earR.position.x = 0.64;

  const antStem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.36, 10), coralMat);
  antStem.position.set(0, 0.58, 0);
  const antCrystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.16),
    new THREE.MeshStandardMaterial({ color: 0xf5a623, emissive: 0xf59e0b, emissiveIntensity: 0.5 })
  );
  antCrystal.position.set(0, 0.82, 0);
  head.add(headShell, visor, eyeL, eyeR, earL, earR, antStem, antCrystal);

  const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.52, 10, 16), coralMat);
  armL.position.set(-0.82, 0.1, 0.15);
  armL.rotation.z = 0.35;
  const armR = armL.clone();
  armR.position.x = 0.82;
  armR.rotation.z = -0.35;

  robo.add(torso, chestRing, head, armL, armR);
  robotRoot.add(robo);

  // Two Color-Coded Sorting Bins on Left & Right
  const makeBin = (x, colorHex) => {
    const bin = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(1.55, 0.95, 1.35),
      new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.45 })
    );
    const rim = new THREE.Mesh(
      new THREE.BoxGeometry(1.68, 0.12, 1.48),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 })
    );
    rim.position.y = 0.48;
    bin.add(body, rim);
    bin.position.set(x, -0.56, 0.65);
    robotRoot.add(bin);
    return bin;
  };
  const recycleBin = makeBin(-2.4, 0x2589f5);
  const compostBin = makeBin(2.4, 0x18a96b);

  // Center Conveyor / Scanning Pad + Holographic Scan Cone
  const scanPad = new THREE.Mesh(
    new THREE.CylinderGeometry(0.76, 0.84, 0.14, 40),
    new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, emissive: 0x38bdf8, emissiveIntensity: 0.32, clearcoat: 0.8 })
  );
  scanPad.position.set(0, -0.96, 0.85);
  const scanBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.52, 0.72, 1.05, 32, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  scanBeam.position.set(0, -0.4, 0.85);
  robotRoot.add(scanPad, scanBeam);

  const itemHolder = new THREE.Group();
  robotRoot.add(itemHolder);

  function spawnRobotItem(item) {
    while (itemHolder.children.length) itemHolder.remove(itemHolder.children[0]);
    const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(item.color), roughness: 0.35 });
    let mesh;
    if (item.shape === 'bottle') {
      const g = new THREE.Group();
      const b = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.65, 20), mat);
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 0.24, 16), mat);
      neck.position.y = 0.42;
      g.add(b, neck);
      mesh = g;
    } else if (item.shape === 'can') {
      mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.56, 22), mat);
    } else if (item.shape === 'box') {
      mesh = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.52, 0.56), mat);
    } else if (item.shape === 'banana') {
      mesh = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.11, 12, 24, Math.PI * 0.85), mat);
    } else if (item.shape === 'leaf') {
      mesh = new THREE.Mesh(new THREE.SphereGeometry(0.35, 16, 12), mat);
      mesh.scale.set(1.3, 0.22, 0.72);
    } else {
      mesh = new THREE.Mesh(new THREE.SphereGeometry(0.3, 22, 22), mat);
    }
    mesh.position.set(0, -0.52, 0.85);
    itemHolder.add(mesh);
    currentItemMesh = mesh;
  }

  function getTrainingScorePct() {
    const total = Math.min(6, trainedRecycle + trainedCompost);
    const balancedBonus = trainedRecycle >= 2 && trainedCompost >= 2 ? 1 : 0.75;
    return Math.min(100, Math.round((total / 6) * 100 * balancedBonus));
  }

  function teachRobot(label) {
    const item = ROBOT_TRAIN_ITEMS[currentTrainIdx % ROBOT_TRAIN_ITEMS.length];
    const isRightLabel = label === item.category;
    if (isRightLabel) {
      if (label === 'recycle') trainedRecycle += 1;
      else trainedCompost += 1;
      robotMood = 'happy';
      robotStatus = `Got it! "${item.name}" goes in ${label === 'recycle' ? 'Blue Recycle' : 'Green Compost'}!`;
      playChime('discover');
      recordDiscovery('ai:robot-trainer', 'Trained Robo-Bot');
    } else {
      robotMood = 'confused';
      robotStatus = `Hmm, "${item.name}" actually belongs in ${item.category === 'recycle' ? 'Blue Recycle' : 'Green Compost'}! Try teaching the right bin!`;
      playChime('wrong');
    }

    sortingAnim = {
      targetX: label === 'recycle' ? -2.4 : 2.4,
      elapsed: 0,
      duration: 0.65,
      onDone: () => {
        if (isRightLabel) currentTrainIdx = (currentTrainIdx + 1) % ROBOT_TRAIN_ITEMS.length;
        spawnRobotItem(ROBOT_TRAIN_ITEMS[currentTrainIdx]);
        renderRobotDrawer();
      },
    };
    renderRobotDrawer();
  }

  function testRobotOnMystery() {
    const mystery = ROBOT_TEST_ITEMS[testIdx % ROBOT_TEST_ITEMS.length];
    testIdx += 1;
    spawnRobotItem(mystery);

    const score = getTrainingScorePct();
    // Trained robot predicts accurately! Untrained robot guesses randomly!
    const robotGetsRight = score >= 55 ? true : Math.random() > 0.65;
    const chosenBin = robotGetsRight
      ? mystery.category
      : mystery.category === 'recycle'
        ? 'compost'
        : 'recycle';

    if (robotGetsRight) {
      robotMood = 'happy';
      robotStatus = `SUCCESS! Robo-Bot recognized "${mystery.name}" and sorted it into ${chosenBin === 'recycle' ? 'Blue Recycle' : 'Green Compost'}! (+2 Stars)`;
      playChime('correct');
      awardQuizStar(2);
    } else {
      robotMood = 'confused';
      robotStatus = `Oops! Robo-Bot guessed wrong on "${mystery.name}" because it only has ${score}% training! Teach it a few more examples!`;
      playChime('wrong');
    }

    sortingAnim = {
      targetX: chosenBin === 'recycle' ? -2.4 : 2.4,
      elapsed: 0,
      duration: 0.9,
      onDone: () => {
        spawnRobotItem(ROBOT_TRAIN_ITEMS[currentTrainIdx]);
      },
    };
    renderRobotDrawer();
  }

  function renderRobotDrawer() {
    const item = ROBOT_TRAIN_ITEMS[currentTrainIdx % ROBOT_TRAIN_ITEMS.length];
    const score = getTrainingScorePct();

    renderInspectorCard(studio.drawerContent, {
      eyebrow: 'Machine Learning Game',
      title: 'Train Robo-Bot!',
      subtitle: robotStatus,
      stats: [
        { label: 'AI Brain Trained', value: `${score}%` },
        { label: 'Current Item', value: item.name },
        { label: 'Recycle Lessons', value: `${trainedRecycle}` },
        { label: 'Compost Lessons', value: `${trainedCompost}` },
      ],
      facts: [
        'Robots do not magically know what is recyclable—YOU teach Robo-Bot by showing labeled examples!',
        'Teach at least 2 Recycle items and 2 Compost items, then press "Test Robo-Bot on Mystery Item!"',
      ],
      speechText: `Train Robo-Bot. ${robotStatus}`,
      extraHTML: `
        <div class="control-section">
          <div class="control-section-title">1. Teach Current Item (${item.name})</div>
          <div class="toggle-grid">
            <button type="button" class="toggle-pill-btn is-active" id="btn-teach-recycle">Teach: Recycle</button>
            <button type="button" class="toggle-pill-btn is-active" id="btn-teach-compost" style="background:var(--emerald-soft);color:var(--emerald-deep);border-color:rgba(24,169,107,0.35);">Teach: Compost</button>
          </div>
        </div>
        <div class="control-section">
          <div class="control-section-title">2. Test What Robo-Bot Learned</div>
          <button type="button" class="btn-primary" id="btn-test-robot" style="width:100%;">Test Robo-Bot on Mystery Item!</button>
        </div>
      `,
    });

    studio.drawerContent.querySelector('#btn-teach-recycle').addEventListener('click', () => teachRobot('recycle'));
    studio.drawerContent.querySelector('#btn-teach-compost').addEventListener('click', () => teachRobot('compost'));
    studio.drawerContent.querySelector('#btn-test-robot').addEventListener('click', () => testRobotOnMystery());
  }

  function rebuildMode() {
    studio.labelsLayer.innerHTML = '';
    viewport.clickables = [];

    if (mode === 'robot') {
      netRoot.visible = false;
      robotRoot.visible = true;
      viewport.flyTo([0, 2.8, 6.8], [0, 0.1, 0], 0.8);
      studio.setPrompt('Teach Robo-Bot which items belong in Recycle vs. Compost—then test its AI brain!');
      studio.bottomDock.innerHTML = '';
      spawnRobotItem(ROBOT_TRAIN_ITEMS[currentTrainIdx]);
      renderRobotDrawer();
    } else if (mode === 'quiz') {
      netRoot.visible = true;
      robotRoot.visible = false;
      viewport.flyTo([0, 0.8, 8.6], [0, 0, 0], 0.8);
      studio.setPrompt('AI & Safety Challenge: Earn +2 Explorer Stars for each right answer!');
      studio.bottomDock.innerHTML = '';
      renderQuizDrawer(studio.drawerContent, AI_QUIZ, (presetId) => {
        const obj = OUTPUT_OBJECTS.find((o) => o.id === presetId);
        if (obj) {
          activeClues = [...obj.clues];
          computeNetwork();
        }
      });
    } else {
      netRoot.visible = true;
      robotRoot.visible = false;
      [...inputNodes, ...outputNodes].forEach((n) => viewport.clickables.push(n.mesh));
      viewport.flyTo([0, 0.8, 8.6], [0, 0, 0], 0.8);
      studio.setPrompt('Pick an object or tap glowing 3D input clues to watch the AI neural network fire!');
      renderNetworkDock();
      selectPreset(selectedPresetId || 'cat');
    }
  }

  viewport.onPick = (pickId) => {
    if (mode !== 'network') return;
    if (pickId.startsWith('clue:')) {
      playChime('tap');
      const idx = Number(pickId.split(':')[1]);
      activeClues[idx] = activeClues[idx] ? 0 : 1;
      selectedPresetId = null;
      updateNetworkDockActive();
      renderNetworkDrawer();
    } else if (pickId.startsWith('preset:')) {
      playChime('discover');
      selectPreset(pickId.split(':')[1]);
    }
  };

  viewport.onUpdate = (dt, elapsed) => {
    if (!paused) {
      if (mode !== 'robot') {
        netRoot.rotation.y = Math.sin(elapsed * 0.45) * 0.18;
        // Animate golden signal pulses flying smoothly along curved 3D fiber-optic synapses
        signalPulses.forEach((p) => {
          const active = p.fromNode.activation > 0.35;
          p.mesh.visible = active;
          if (active) {
            p.phase = (p.phase + dt * p.speed) % 1;
            p.curve.getPoint(p.phase, p.mesh.position);
          }
        });
        aiMotes.rotation.y += dt * 0.04;
      } else {
        // Animate Robo-Bot breathing, antenna spin, eye blink, and item sorting arc
        robo.position.y = 0.25 + Math.sin(elapsed * 2.4) * 0.05;
        antCrystal.rotation.y += dt * 2.2;
        const blink = Math.sin(elapsed * 2.1) > 0.96 ? 0.15 : 1;
        eyeL.scale.y = blink;
        eyeR.scale.y = blink;
        eyeMat.color.setHex(robotMood === 'happy' ? 0x22c55e : robotMood === 'confused' ? 0xf59e0b : 0x38bdf8);

        if (sortingAnim && currentItemMesh) {
          sortingAnim.elapsed += dt;
          const p = Math.min(1, sortingAnim.elapsed / sortingAnim.duration);
          const x = THREE.MathUtils.lerp(0, sortingAnim.targetX, p);
          const arcY = -0.52 + Math.sin(p * Math.PI) * 1.45;
          currentItemMesh.position.set(x, arcY, 0.85);
          head.rotation.y = THREE.MathUtils.lerp(0, sortingAnim.targetX < 0 ? -0.45 : 0.45, Math.sin(p * Math.PI));
          if (p >= 1) {
            const done = sortingAnim.onDone;
            sortingAnim = null;
            head.rotation.y = 0;
            done?.();
          }
        }
      }
    }

    const activeLabels =
      mode === 'network'
        ? [
            ...inputNodes.map((n, i) => ({
              id: `in-${i}`,
              label: n.clue.label,
              color: n.clue.color,
              offsetY: 16,
              getWorldPos: () => {
                const v = new THREE.Vector3();
                n.mesh.getWorldPosition(v);
                return v;
              },
              onClick: () => {
                playChime('tap');
                activeClues[i] = activeClues[i] ? 0 : 1;
                selectedPresetId = null;
                updateNetworkDockActive();
                renderNetworkDrawer();
              },
            })),
            ...outputNodes.map((n) => ({
              id: `out-${n.obj.id}`,
              label: n.obj.name,
              color: n.obj.color,
              offsetY: 16,
              getWorldPos: () => {
                const v = new THREE.Vector3();
                n.mesh.getWorldPosition(v);
                return v;
              },
              onClick: () => {
                playChime('discover');
                selectPreset(n.obj.id);
              },
            })),
          ]
        : mode === 'robot'
          ? [
              {
                id: 'bin-rec',
                label: 'Blue Recycle Bin',
                color: '#2589f5',
                offsetY: 18,
                getWorldPos: () => {
                  const v = new THREE.Vector3();
                  recycleBin.getWorldPosition(v);
                  v.y += 0.65;
                  return v;
                },
              },
              {
                id: 'bin-comp',
                label: 'Green Compost Bin',
                color: '#18a96b',
                offsetY: 18,
                getWorldPos: () => {
                  const v = new THREE.Vector3();
                  compostBin.getWorldPosition(v);
                  v.y += 0.65;
                  return v;
                },
              },
            ]
          : [];

    viewport.updateLabels(studio.labelsLayer, activeLabels, null, showLabels && mode !== 'quiz');
  };

  rebuildMode();

  return () => {
    viewport.dispose();
  };
}
