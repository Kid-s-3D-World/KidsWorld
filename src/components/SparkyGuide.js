// Sparky — Safe, Offline Kid-Friendly AI Science Guide with Read-Aloud & 3D World Deep-Links
import { state, setSparkyOpen, setRoute } from '../core/state.js';
import { t } from '../data/i18n.js';
import { playChime, speakText } from '../core/speech.js';

const KNOWLEDGE_BASE = [
  {
    keywords: ['ai', 'artificial intelligence', 'robot', 'learn', 'neural', 'network', 'think', 'machine', 'train', 'robo'],
    world: 'ai',
    worldLabel: 'AI & Robot Brain Lab',
    junior:
      'AI (Artificial Intelligence) is a smart computer helper that learns by looking at lots of examples—just like how you learn to spot cats, dogs, or recycling! Try teaching Robo-Bot inside the AI Lab!',
    explorer:
      'Artificial Intelligence uses layers of connected math units called Neural Networks to spot patterns in training data. The cleaner and more varied the training examples, the more accurately AI makes predictions!',
  },
  {
    keywords: ['dinosaur', 'dino', 'trex', 't-rex', 'brachiosaurus', 'triceratops', 'stegosaurus', 'fossil', 'jurassic', 'tallest', 'pteranodon'],
    world: 'dinosaurs',
    worldLabel: 'Dinosaur Park',
    junior:
      'Dinosaurs ruled Earth millions of years ago! Brachiosaurus was tall enough to peek into a 4th-floor window, while T-Rex had banana-sized teeth. Visit Dinosaur Park to compare them next to a kid!',
    explorer:
      'Non-avian dinosaurs lived across the Triassic, Jurassic, and Cretaceous periods for over 165 million years. Scientists study fossilized bones and trackways to reconstruct their towering scale and diets.',
  },
  {
    keywords: ['mars', 'red', 'planet', 'saturn', 'ring', 'jupiter', 'sun', 'space', 'moon', 'earth', 'solar', 'day', 'night'],
    world: 'space',
    worldLabel: 'Solar System & Space',
    junior:
      'Mars looks rusty red because its dusty rocks are packed with iron! Saturn wears icy rings, and Earth spins once every 24 hours to give us bright daytime and starry night!',
    explorer:
      'Our Solar System orbits the Sun—holding 99.8% of the system’s mass. Mars gets its color from oxidized iron dust, while Earth’s 23.5° axial tilt creates the four seasons.',
  },
  {
    keywords: ['pyramid', 'egypt', 'eiffel', 'fuji', 'taj', 'machu', 'sydney', 'liberty', 'globe', 'country', 'landmark', 'map', 'world'],
    world: 'earth',
    worldLabel: 'World Globe & Landmarks',
    junior:
      'Earth has 7 amazing continents! You can spin our 3D World Globe to fly to Egypt’s Great Pyramids, Japan’s snowy Mount Fuji, or Paris’s sparkling Eiffel Tower!',
    explorer:
      'Every landmark on Earth sits at a unique latitude and longitude coordinate. Spin our 3D World Globe to explore architectural wonders from the Inca’s Machu Picchu to Australia’s Sydney Opera House.',
  },
  {
    keywords: ['water', 'ice', 'float', 'steam', 'molecule', 'atom', 'chemistry', 'salt', 'diamond', 'oxygen', 'co2', 'solid', 'liquid', 'gas'],
    world: 'chemistry',
    worldLabel: 'Chemistry & Molecules Lab',
    junior:
      'Every tiny drop of water is made of H₂O molecules shaped like Mickey Mouse! When water freezes below 0 °C, its molecules spread into a crystal grid with tiny spaces—which makes ice lighter so it floats!',
    explorer:
      'Water (H₂O) forms hydrogen-bonded hexagonal lattices when frozen below 0 °C, making solid ice less dense than liquid water. Above 100 °C, kinetic energy breaks intermolecular attractions so molecules zoom apart as steam!',
  },
  {
    keywords: ['cube', 'shape', 'net', 'unfold', 'sphere', 'pyramid', 'cone', 'cylinder', 'geometry', 'faces', 'edges', 'corners', 'torus'],
    world: 'geometry',
    worldLabel: 'Geometry Studio',
    junior:
      'A cube has 6 flat square faces, 12 edges, and 8 pointy corners! In Geometry Studio, you can literally unfold a 3D wooden cube flat into its 6-square 2D net!',
    explorer:
      'Polyhedra follow Euler’s famous formula: Faces + Vertices − Edges = 2! A cube has 6 + 8 − 12 = 2, and unfolding its edges reveals its flat 2D cross net.',
  },
  {
    keywords: ['heart', 'lungs', 'brain', 'stomach', 'body', 'breathe', 'blood', 'plant', 'sunflower', 'roots', 'leaf', 'leaves', 'photosynthesis', 'biology'],
    world: 'biology',
    worldLabel: 'Human Body & Plant Nature',
    junior:
      'Your heart beats around 100,000 times every single day pumping oxygen from your lungs! And green plant leaves catch sunlight like tiny solar panels to make fresh oxygen for us!',
    explorer:
      'Your four-chambered heart pumps roughly 7,000 liters of oxygenated blood daily while your brain coordinates signals across 86 billion neurons. Meanwhile, plants use chlorophyll in leaves to power photosynthesis.',
  },
  {
    keywords: ['magnet', 'stick', 'iron', 'apple', 'steel', 'physics', 'blocks', 'tens', 'hundreds', 'maths', 'math', 'count'],
    world: 'physics',
    worldLabel: 'Physics & Maths Playground',
    junior:
      'Magnets pull on special metals like iron and steel (nails, keys, and paperclips), but wood, apples, and glass never stick! You can test all 8 objects on our 3D workbench!',
    explorer:
      'Ferromagnetic materials like iron, nickel, and cobalt align their microscopic magnetic domains inside a magnet’s field—creating attraction—while organic and non-metallic items stay unaffected.',
  },
];

const QUICK_PROMPTS = [
  'How does AI learn?',
  'Which dinosaur was tallest?',
  'Why is Mars red?',
  'Why do ice cubes float?',
  'What sticks to magnets?',
];

let messages = [
  {
    sender: 'sparky',
    text: "Hi! I'm Sparky, your 3D Science & AI Guide! Tap a curiosity question below or ask me anything about AI, dinosaurs, planets, molecules, or magnets!",
    world: 'ai',
    worldLabel: 'AI & Robot Brain Lab',
  },
];

function findSparkyReply(query) {
  const q = query.toLowerCase();
  let best = null;
  let bestScore = 0;

  KNOWLEDGE_BASE.forEach((entry) => {
    let score = 0;
    entry.keywords.forEach((kw) => {
      if (q.includes(kw)) score += kw.length > 4 ? 2 : 1;
    });
    if (score > bestScore) {
      bestScore = score;
      best = entry;
    }
  });

  if (best) {
    return {
      sender: 'sparky',
      text: state.level === 'junior' ? best.junior : best.explorer,
      world: best.world,
      worldLabel: best.worldLabel,
    };
  }

  return {
    sender: 'sparky',
    text: 'Great curiosity question! Try exploring our 8 interactive 3D worlds—ask me about AI robots, T-Rex & dinosaurs, Mars & Saturn, water molecules, unfolding cubes, the human heart, or magnets!',
    world: 'ai',
    worldLabel: 'AI & Robot Brain Lab',
  };
}

export function renderSparkyWidget() {
  const wrapper = document.createElement('div');
  wrapper.className = `sparky-floating-root ${state.route !== 'home' ? 'in-studio' : ''}`;

  const draw = () => {
    wrapper.innerHTML = `
      ${
        state.sparkyOpen
          ? `
        <div class="sparky-popover" role="dialog" aria-label="Sparky AI Science Guide">
          <div class="sparky-header">
            <div class="sparky-identity">
              <span class="sparky-avatar" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                  <rect x="4" y="7" width="16" height="12" rx="4" fill="#38bdf8" stroke="#1a2538"/>
                  <circle cx="9.5" cy="12.5" r="1.4" fill="#1a2538"/>
                  <circle cx="14.5" cy="12.5" r="1.4" fill="#1a2538"/>
                  <path d="M12 7V3.5M9.5 16h5" stroke="#1a2538" stroke-linecap="round"/>
                </svg>
              </span>
              <div>
                <strong>Sparky AI Guide</strong>
                <span>Kid-safe • Works offline</span>
              </div>
            </div>
            <button type="button" class="header-icon-btn" id="sparky-close-btn" aria-label="Close Sparky">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 6L6 18M6 6l12 12"/></svg>
            </button>
          </div>

          <div class="sparky-messages" id="sparky-messages">
            ${messages
              .map(
                (m, idx) => `
              <div class="sparky-bubble ${m.sender === 'kid' ? 'is-kid' : 'is-bot'}">
                <p>${m.text}</p>
                ${
                  m.sender === 'sparky'
                    ? `<div class="sparky-bubble-actions">
                        <button type="button" class="sparky-mini-btn" data-sparky-speak="${idx}">🔊 Listen</button>
                        ${
                          m.world
                            ? `<button type="button" class="sparky-mini-btn is-jump" data-sparky-jump="${m.world}">Open ${m.worldLabel} →</button>`
                            : ''
                        }
                      </div>`
                    : ''
                }
              </div>`
              )
              .join('')}
          </div>

          <div class="sparky-chips">
            ${QUICK_PROMPTS.map(
              (p) => `<button type="button" class="sparky-chip" data-sparky-prompt="${p}">${p}</button>`
            ).join('')}
          </div>

          <form class="sparky-form" id="sparky-form">
            <input type="text" class="sparky-input" id="sparky-input" placeholder="Ask about AI, dinos, space..." autocomplete="off" />
            <button type="submit" class="sparky-send-btn">Ask</button>
          </form>
        </div>
      `
          : ''
      }

      <button type="button" class="sparky-fab ${state.sparkyOpen ? 'is-open' : ''}" id="sparky-fab-btn" aria-expanded="${state.sparkyOpen}">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
          <rect x="4" y="7" width="16" height="12" rx="4"/>
          <circle cx="9.5" cy="12.5" r="1.3" fill="currentColor"/>
          <circle cx="14.5" cy="12.5" r="1.3" fill="currentColor"/>
          <path d="M12 7V3.5M9.5 16h5" stroke-linecap="round"/>
        </svg>
        <span>${t('askSparky')}</span>
      </button>
    `;

    wrapper.querySelector('#sparky-fab-btn').addEventListener('click', () => {
      playChime('tap');
      setSparkyOpen(!state.sparkyOpen);
    });

    wrapper.querySelector('#sparky-close-btn')?.addEventListener('click', () => {
      playChime('tap');
      setSparkyOpen(false);
    });

    const handleQuestion = (qText) => {
      const cleaned = qText.trim();
      if (!cleaned) return;
      playChime('discover');
      messages.push({ sender: 'kid', text: cleaned });
      messages.push(findSparkyReply(cleaned));
      if (messages.length > 14) messages = messages.slice(-14);
      draw();
      const box = wrapper.querySelector('#sparky-messages');
      if (box) box.scrollTop = box.scrollHeight;
    };

    wrapper.querySelector('#sparky-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = wrapper.querySelector('#sparky-input');
      handleQuestion(inp.value);
    });

    wrapper.querySelectorAll('[data-sparky-prompt]').forEach((btn) => {
      btn.addEventListener('click', () => handleQuestion(btn.dataset.sparkyPrompt));
    });

    wrapper.querySelectorAll('[data-sparky-speak]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const msg = messages[Number(btn.dataset.sparkySpeak)];
        if (msg) speakText(msg.text);
      });
    });

    wrapper.querySelectorAll('[data-sparky-jump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        playChime('tap');
        setSparkyOpen(false);
        setRoute(btn.dataset.sparkyJump);
      });
    });

    const box = wrapper.querySelector('#sparky-messages');
    if (box) box.scrollTop = box.scrollHeight;
  };

  draw();
  return wrapper;
}
