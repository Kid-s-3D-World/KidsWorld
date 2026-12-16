// Reactive application state, localStorage-backed Explorer Passport, Avatars, Daily Quest, and Celebration Confetti

const STORAGE_KEY = 'kids3d_world_passport_v2';

const DEFAULT_PASSPORT = {
  discoveries: [], // e.g. 'ai:cat', 'dinosaurs:trex', 'space:earth'
  stars: 0,
  quizzesCompleted: 0,
  lang: 'en',
  level: 'junior', // 'junior' (5-7) | 'explorer' (8-11)
  soundOn: true,
  avatar: 'inventor', // 'inventor' | 'astronaut' | 'ranger' | 'scientist' | 'architect' | 'explorer'
  questClaimed: false,
};

function loadPersisted() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('kids3d_world_passport_v1');
    if (!raw) return { ...DEFAULT_PASSPORT };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_PASSPORT,
      ...parsed,
      discoveries: Array.isArray(parsed.discoveries) ? parsed.discoveries : [],
    };
  } catch {
    return { ...DEFAULT_PASSPORT };
  }
}

const persisted = loadPersisted();

export const state = {
  route: 'home', // 'home' | 'ai' | 'dinosaurs' | 'space' | 'earth' | 'chemistry' | 'geometry' | 'biology' | 'physics'
  lang: persisted.lang,
  level: persisted.level,
  soundOn: persisted.soundOn,
  avatar: persisted.avatar,
  questClaimed: Boolean(persisted.questClaimed),
  discoveries: new Set(persisted.discoveries),
  stars: persisted.stars,
  quizzesCompleted: persisted.quizzesCompleted,
  searchQuery: '',
  passportOpen: false,
  sparkyOpen: false,
};

const listeners = new Set();

function save() {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        discoveries: Array.from(state.discoveries),
        stars: state.stars,
        quizzesCompleted: state.quizzesCompleted,
        lang: state.lang,
        level: state.level,
        soundOn: state.soundOn,
        avatar: state.avatar,
        questClaimed: state.questClaimed,
      })
    );
  } catch {
    // Ignore storage quota / private mode issues
  }
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function emit(change = 'all') {
  listeners.forEach((fn) => fn(change, state));
}

export function setRoute(route) {
  if (state.route === route) return;
  state.route = route;
  window.location.hash = route === 'home' ? '' : `#/${route}`;
  window.scrollTo({ top: 0, behavior: 'instant' });
  emit('route');
}

export function setLanguage(lang) {
  state.lang = lang;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  save();
  emit('lang');
}

export function setLevel(level) {
  state.level = level;
  save();
  emit('level');
}

export function setAvatar(avatarId) {
  state.avatar = avatarId;
  save();
  emit('passport');
}

export function toggleSound() {
  state.soundOn = !state.soundOn;
  save();
  emit('sound');
}

export function setPassportOpen(open) {
  state.passportOpen = open;
  emit('passport');
}

export function setSparkyOpen(open) {
  state.sparkyOpen = open;
  emit('sparky');
}

export function recordDiscovery(id, label) {
  if (state.discoveries.has(id)) return false;
  state.discoveries.add(id);
  state.stars += 1;
  save();
  emit('progress');
  showDiscoveryToast(label);
  return true;
}

export function awardQuizStar(points = 2) {
  state.stars += points;
  state.quizzesCompleted += 1;
  save();
  emit('progress');
  launchConfettiBurst();
}

export function claimDailyQuestBonus() {
  if (state.questClaimed) return false;
  state.questClaimed = true;
  state.stars += 5;
  save();
  emit('progress');
  launchConfettiBurst();
  showDiscoveryToast('Daily Quest Complete (+5 Stars!)');
  return true;
}

export function getWorldDiscoveryCount(worldPrefix) {
  let count = 0;
  for (const key of state.discoveries) {
    if (key.startsWith(`${worldPrefix}:`)) count += 1;
  }
  return count;
}

export function showDiscoveryToast(label) {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = 'discovery-toast';
  toast.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 22 12 18.56 5.82 22 7 14.14 2 9.27l6.91-1.01L12 2z"/></svg><span>+1 Star • ${label}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(8px)';
    toast.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
    setTimeout(() => toast.remove(), 260);
  }, 2600);
}

// Lightweight joyful celebration confetti burst (pure DOM, auto-cleans)
export function launchConfettiBurst() {
  const colors = ['#ff6b4a', '#2589f5', '#f5a623', '#18a96b', '#0ea5a4', '#fb7185'];
  const layer = document.createElement('div');
  layer.className = 'confetti-layer';
  layer.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 28; i++) {
    const piece = document.createElement('span');
    piece.className = 'confetti-piece';
    const angle = (Math.PI * 2 * i) / 28 + (Math.random() - 0.5) * 0.25;
    const dist = 70 + Math.random() * 140;
    piece.style.setProperty('--tx', `${Math.cos(angle) * dist}px`);
    piece.style.setProperty('--ty', `${Math.sin(angle) * dist - 40}px`);
    piece.style.setProperty('--rot', `${Math.floor(Math.random() * 540 - 270)}deg`);
    piece.style.background = colors[i % colors.length];
    layer.appendChild(piece);
  }
  document.body.appendChild(layer);
  setTimeout(() => layer.remove(), 1100);
}

document.documentElement.lang = state.lang;
document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
