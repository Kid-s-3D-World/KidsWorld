// Sparky — Safe, Offline Kid-Friendly AI Science Guide with Funny Jokes, Bangla Support, Read-Aloud & 3D World Deep-Links
import { state, setSparkyOpen, setRoute } from '../core/state.js';
import { t, FUNNY_SCIENCE_JOKES } from '../data/i18n.js';
import { playChime, speakText } from '../core/speech.js';

const KNOWLEDGE_BASE = [
  {
    keywords: [
      'cosmic', 'black hole', 'galaxy', 'milky way', 'nebula', 'supernova', 'comet', 'station', 'gravity', 'jump', 'weight', 'astronaut',
      'কসমিক', 'ব্ল্যাক হোল', 'গ্যালাক্সি', 'নীহারিকা', 'সুপারনোভা', 'ধূমকেতু', 'চাঁদে', 'লাফ', 'ওজন', 'মহাকাশ',
    ],
    world: 'cosmic',
    worldLabel: 'Cosmic World',
    bnWorldLabel: 'কসমিক জগত',
    junior:
      'Whoa—Cosmic space is WILD! A Black Hole acts like a super-hungry space vacuum, and on the Moon you weigh 6× less so you can jump right over a school bus! Try our Funny Space Jump Lab!',
    explorer:
      'Beyond our Solar System lie 200+ billion stars in the Milky Way, colorful star-forming Nebulae, silent Supernova explosions that forge gold, and Black Holes whose gravity even bends light!',
    bn:
      'মহাকাশ দারুণ মজার! ব্ল্যাক হোল হলো ক্ষুধার্ত স্পেস ভ্যাকুয়ামের মতো, আর চাঁদে ওজন ৬ গুণ কম বলে এক লাফে স্কুল বাস টপকে যাওয়া যায়! চলো কসমিক জগতে ঘুরে আসি!',
  },
  {
    keywords: [
      'ai', 'artificial intelligence', 'robot', 'learn', 'neural', 'network', 'think', 'machine', 'train', 'robo',
      'এআই', 'রোবট', 'বুদ্ধিমত্তা', 'কম্পিউটার', 'শেখে',
    ],
    world: 'ai',
    worldLabel: 'AI & Robot Brain Lab',
    bnWorldLabel: 'এআই ও রোবট ল্যাব',
    junior:
      'AI (Artificial Intelligence) is a smart computer helper that learns by looking at lots of examples—just like how you learn to spot cats, dogs, or recycling! Try teaching Robo-Bot inside the AI Lab!',
    explorer:
      'Artificial Intelligence uses layers of connected math units called Neural Networks to spot patterns in training data. The cleaner and more varied the training examples, the more accurately AI makes predictions!',
    bn:
      'এআই (AI) হলো স্মার্ট কম্পিউটার বন্ধু, যে অনেক উদাহরণ দেখে শেখে—যেমন তুমি বিড়াল বা কুকুর চিনতে শেখো! এআই ল্যাবে গিয়ে রোবো-বটকে রিসাইক্লিং শেখাও!',
  },
  {
    keywords: [
      'dinosaur', 'dino', 'trex', 't-rex', 'brachiosaurus', 'triceratops', 'stegosaurus', 'fossil', 'jurassic', 'tallest', 'pteranodon', 'ankylosaurus', 'velociraptor',
      'ডাইনোসর', 'টি-রেক্স', 'ফসিল', 'কঙ্কাল',
    ],
    world: 'dinosaurs',
    worldLabel: 'Dinosaur Park',
    bnWorldLabel: 'ডাইনোসর পার্ক',
    junior:
      'Dinosaurs ruled Earth millions of years ago! Meet 7 awesome 3D dinos—from banana-toothed T-Rex to club-tailed Ankylosaurus and feathery Velociraptor! Compare them right next to a kid!',
    explorer:
      'Non-avian dinosaurs lived across the Triassic, Jurassic, and Cretaceous periods for over 165 million years. Explore all 7 animated 3D dinosaurs and inspect their Fossil X-Ray skeletons!',
    bn:
      'লক্ষ লক্ষ বছর আগে পৃথিবীতে ডাইনোসর থাকত! আমাদের ডাইনোসর পার্কে ৭টি ৩ডি ডাইনোসর আছে—কলার মতো দাঁতওয়ালা টি-রেক্স আর বর্ম পরা অ্যাঙ্কিলোসরাস! গিয়ে ফসিল এক্স-রে দেখো!',
  },
  {
    keywords: [
      'mars', 'red', 'planet', 'saturn', 'ring', 'jupiter', 'sun', 'space', 'moon', 'earth', 'solar', 'day', 'night', 'pluto',
      'সূর্য', 'মঙ্গল', 'শনি', 'বৃহস্পতি', 'প্লুটো', 'সৌরজগত', 'গ্রহ', 'দিন', 'রাত',
    ],
    world: 'space',
    worldLabel: 'Solar System & Space',
    bnWorldLabel: 'সৌরজগত',
    junior:
      'Mars looks rusty red because its rocks are full of iron! Saturn wears icy rings, and tiny icy Pluto even has a giant heart-shaped glacier on its tummy!',
    explorer:
      'Our Solar System orbits the Sun—holding 99.8% of the system’s mass. Explore all 8 planets plus dwarf planet Pluto, and control Earth’s 23.5° axial tilt in Day & Night mode.',
    bn:
      'মঙ্গল গ্রহের মাটিতে মরিচা পড়া লোহা থাকায় ওকে লাল দেখায়! শনি গ্রহের সুন্দর বরফের বলয় আছে, আর ছোট্ট প্লুটোর গায়ে একটা বড় হৃদয়ের মতো বরফের মাঠ আছে!',
  },
  {
    keywords: [
      'pyramid', 'egypt', 'eiffel', 'fuji', 'taj', 'machu', 'sydney', 'liberty', 'globe', 'country', 'landmark', 'map', 'world', 'sundarbans', 'bangladesh', 'tiger', 'colosseum',
      'সুন্দরবন', 'বাংলাদেশ', 'বাঘ', 'পিরামিড', 'তাজমহল', 'আইফেল', 'পৃথিবী', 'গ্লোব',
    ],
    world: 'earth',
    worldLabel: 'World Globe & Landmarks',
    bnWorldLabel: 'পৃথিবী গ্লোব',
    junior:
      'Spin our 3D World Globe to visit 10 amazing landmarks—including the lush Sundarbans mangrove forest in Bangladesh (home of the Royal Bengal Tiger!), Egypt’s Pyramids, and the Taj Mahal!',
    explorer:
      'Every landmark sits at an exact latitude and longitude! Explore 10 sculpted 3D world wonders including Bangladesh’s UNESCO Sundarbans, Rome’s Colosseum, Japan’s Mount Fuji, and Peru’s Machu Picchu.',
    bn:
      'আমাদের ৩ডি পৃথিবী গ্লোব ঘুরিয়ে ১০টি বিখ্যাত জায়গায় যেতে পারো—বাংলাদেশের সুন্দরবন (রয়েল বেঙ্গল টাইগারের বাড়ি!), তাজমহল, মিসরের পিরামিড আর জাপানের মাউন্ট ফুজি!',
  },
  {
    keywords: [
      'water', 'ice', 'float', 'steam', 'molecule', 'atom', 'chemistry', 'salt', 'diamond', 'oxygen', 'co2', 'solid', 'liquid', 'gas', 'helium', 'sugar', 'balloon',
      'পানি', 'বরফ', 'বাষ্প', 'অণু', 'পরমাণু', 'রসায়ন', 'হিলিয়াম', 'চিনি', 'হীরা',
    ],
    world: 'chemistry',
    worldLabel: 'Chemistry & Molecules Lab',
    bnWorldLabel: 'রসায়ন ল্যাব',
    junior:
      'Water (H₂O) molecules look like tiny Mickey Mouse heads! Ice floats because frozen water spreads out like a fluffy crystal cage—and Helium atoms are so super-light they float balloons up!',
    explorer:
      'Water forms hydrogen-bonded hexagonal lattices when frozen below 0 °C, making ice less dense than liquid water. Zoom into 8 3D molecules including Water, Diamond, Sweet Glucose Sugar, and Helium!',
    bn:
      'পানির (H₂O) অণু দেখতে ছোট্ট মিকি মাউসের মতো! জমে বরফ হলে ভেতরে ফাঁকা জায়গা তৈরি হয় বলেই বরফ পানিতে ভাসে। রসায়ন ল্যাবে পানি, হীরা, চিনি আর হিলিয়াম দেখো!',
  },
  {
    keywords: [
      'cube', 'shape', 'net', 'unfold', 'sphere', 'pyramid', 'cone', 'cylinder', 'geometry', 'faces', 'edges', 'corners', 'torus',
      'ঘনক', 'জ্যামিতি', 'আকার', 'গোলক', 'কিউব',
    ],
    world: 'geometry',
    worldLabel: 'Geometry Studio',
    bnWorldLabel: 'জ্যামিতি স্টুডিও',
    junior:
      'A cube has 6 flat square faces, 12 edges, and 8 pointy corners! In Geometry Studio, you can literally unfold a 3D wooden cube flat into its 6-square 2D net!',
    explorer:
      'Polyhedra follow Euler’s famous formula: Faces + Vertices − Edges = 2! A cube has 6 + 8 − 12 = 2, and unfolding its edges reveals its flat 2D cross net.',
    bn:
      'একটা ঘনকের (Cube) ৬টি সমান বর্গাকার তল, ১২টি ধার আর ৮টি কোণা থাকে! জ্যামিতি স্টুডিওতে তুমি ৩ডি ঘনক খুলে চ্যাপ্টা ২ডি নেট বানাতে পারবে!',
  },
  {
    keywords: [
      'heart', 'lungs', 'brain', 'stomach', 'body', 'breathe', 'blood', 'plant', 'sunflower', 'roots', 'leaf', 'leaves', 'photosynthesis', 'biology',
      'হৃদপিণ্ড', 'হৃৎপিণ্ড', 'ফুসফুস', 'মস্তিষ্ক', 'শরীর', 'গাছ', 'সূর্যমুখী', 'পাতা', 'জীববিজ্ঞান',
    ],
    world: 'biology',
    worldLabel: 'Human Body & Plant Nature',
    bnWorldLabel: 'মানবদেহ ও গাছ',
    junior:
      'Your heart beats around 100,000 times every single day pumping oxygen from your lungs! And green plant leaves catch sunlight like tiny solar panels to make fresh oxygen for us!',
    explorer:
      'Your four-chambered heart pumps roughly 7,000 liters of oxygenated blood daily while your brain coordinates signals across 86 billion neurons. Meanwhile, plants use chlorophyll in leaves to power photosynthesis.',
    bn:
      'তোমার হৃৎপিণ্ড প্রতিদিন প্রায় ১ লক্ষ বার ধুকপুক করে সারা শরীরে রক্ত পাঠায়! আর সূর্যমুখী গাছের সবুজ পাতা সূর্যের আলো দিয়ে খাবার ও অক্সিজেন তৈরি করে!',
  },
  {
    keywords: [
      'magnet', 'stick', 'iron', 'apple', 'steel', 'physics', 'blocks', 'tens', 'hundreds', 'maths', 'math', 'count',
      'চুম্বক', 'লোহা', 'পদার্থবিজ্ঞান', 'গণিত', 'সংখ্যা', 'ব্লক',
    ],
    world: 'physics',
    worldLabel: 'Physics & Maths Playground',
    bnWorldLabel: 'পদার্থবিজ্ঞান ও গণিত',
    junior:
      'Magnets pull on special metals like iron and steel (nails, keys, and paperclips), but wood, apples, and glass never stick! You can test all 8 objects on our 3D workbench!',
    explorer:
      'Ferromagnetic materials like iron, nickel, and cobalt align their microscopic magnetic domains inside a magnet’s field—creating attraction—while organic and non-metallic items stay unaffected.',
    bn:
      'চুম্বক শুধু লোহা বা স্টিলের মতো বিশেষ ধাতুকে টানে (পেরেক, চাবি, পেপারক্লিপ), কিন্তু কাঠ, আপেল বা কাঁচ কখনো আটকায় না! ৩ডি টেবিলে পরীক্ষা করে দেখো!',
  },
];

let sparkyJokeCursor = 0;

function getQuickPrompts() {
  if (state.lang === 'bn') {
    return [
      '😂 একটা মজার জোকস বলো!',
      'ব্ল্যাক হোল কী?',
      'সুন্দরবন কোথায়?',
      'এআই কীভাবে শেখে?',
      'বরফ কেন ভাসে?',
    ];
  }
  return [
    '😂 Tell me a funny joke!',
    'What is a Black Hole?',
    'How does AI learn?',
    'Where is the Sundarbans?',
    'Why do ice cubes float?',
  ];
}

function getWelcomeMessage() {
  if (state.lang === 'bn') {
    return {
      sender: 'sparky',
      text: 'হাই বন্ধু! আমি স্পার্কি, তোমার ৩ডি বিজ্ঞান ও কসমিক গাইড! নিচের মজার জোকস বাটনে চাপ দাও, অথবা ব্ল্যাক হোল, এআই, ডাইনোসর ও সুন্দরবন নিয়ে যা খুশি জিজ্ঞেস করো!',
      world: 'cosmic',
      worldLabel: 'কসমিক জগত',
    };
  }
  return {
    sender: 'sparky',
    text: "Hi! I'm Sparky, your funny 3D Science & Cosmic Guide! Tap a joke or curiosity button below, or ask me about Black Holes, AI robots, 7 dinosaurs, the Sundarbans, or magnets!",
    world: 'cosmic',
    worldLabel: 'Cosmic World',
  };
}

let messages = [];
let lastLang = null;

function findSparkyReply(query) {
  const q = query.toLowerCase();
  const isBn = state.lang === 'bn';

  // Funny Science Joke Mode!
  if (q.includes('joke') || q.includes('funny') || q.includes('laugh') || q.includes('জোকস') || q.includes('মজার') || q.includes('হাসি') || q.includes('😂')) {
    const joke = FUNNY_SCIENCE_JOKES[sparkyJokeCursor % FUNNY_SCIENCE_JOKES.length];
    sparkyJokeCursor += 1;
    return {
      sender: 'sparky',
      text: isBn ? `😄 ${joke.qBn} — ${joke.aBn}` : `😄 ${joke.qEn} — ${joke.aEn}`,
      world: joke.world,
      worldLabel: isBn ? joke.labelBn : joke.labelEn,
    };
  }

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
      text: isBn ? best.bn : state.level === 'junior' ? best.junior : best.explorer,
      world: best.world,
      worldLabel: isBn ? best.bnWorldLabel : best.worldLabel,
    };
  }

  return {
    sender: 'sparky',
    text: isBn
      ? 'দারুণ প্রশ্ন! আমাদের ৯টি ৩ডি জগত ঘুরে দেখো—আমাকে ব্ল্যাক হোল, মজার জোকস, এআই রোবট, ডাইনোসর, সুন্দরবন বা চুম্বক নিয়ে জিজ্ঞেস করতে পারো!'
      : 'Great curiosity question! Ask me for a funny science joke, or ask about Black Holes, AI robots, 7 dinosaurs, Pluto, the Sundarbans, molecules, or magnets!',
    world: 'cosmic',
    worldLabel: isBn ? 'কসমিক জগত' : 'Cosmic World',
  };
}

export function renderSparkyWidget() {
  const isBn = state.lang === 'bn';
  if (messages.length === 0 || lastLang !== state.lang) {
    messages = [getWelcomeMessage()];
    lastLang = state.lang;
  }

  const wrapper = document.createElement('div');
  wrapper.className = `sparky-floating-root ${state.route !== 'home' ? 'in-studio' : ''}`;

  const draw = () => {
    const prompts = getQuickPrompts();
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
                <strong>${isBn ? 'স্পার্কি এআই বন্ধু' : 'Sparky AI Guide'}</strong>
                <span>${isBn ? 'শিশুদের জন্য নিরাপদ • অফলাইন' : 'Kid-safe • Jokes & 3D Help'}</span>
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
                        <button type="button" class="sparky-mini-btn" data-sparky-speak="${idx}">🔊 ${isBn ? 'শোনো' : 'Listen'}</button>
                        ${
                          m.world
                            ? `<button type="button" class="sparky-mini-btn is-jump" data-sparky-jump="${m.world}">${m.worldLabel} →</button>`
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
            ${prompts
              .map((p) => `<button type="button" class="sparky-chip" data-sparky-prompt="${p}">${p}</button>`)
              .join('')}
          </div>

          <form class="sparky-form" id="sparky-form">
            <input type="text" class="sparky-input" id="sparky-input" placeholder="${isBn ? 'জোকস, ব্ল্যাক হোল বা এআই নিয়ে জিজ্ঞেস করো...' : 'Ask for a joke, Black Hole, dinos...'}" autocomplete="off" />
            <button type="submit" class="sparky-send-btn">${isBn ? 'জিজ্ঞেস' : 'Ask'}</button>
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
