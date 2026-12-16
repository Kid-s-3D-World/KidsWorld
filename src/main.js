// 3D World for Kids — Main Application Router, 8 Worlds, Sparky AI Guide & Passport Sync
import './styles/index.css';
import { state, subscribe } from './core/state.js';
import { stopSpeaking } from './core/speech.js';
import { renderNavbar } from './components/Navbar.js';
import { renderPassportModal } from './components/PassportModal.js';
import { renderSparkyWidget } from './components/SparkyGuide.js';
import { mountHomePage } from './components/HomePage.js';
import { mountCosmicWorld } from './worlds/CosmicWorld.js';
import { mountAiWorld } from './worlds/AiWorld.js';
import { mountDinosaurWorld } from './worlds/DinosaurWorld.js';
import { mountSpaceWorld } from './worlds/SpaceWorld.js';
import { mountEarthWorld } from './worlds/EarthWorld.js';
import { mountChemistryWorld } from './worlds/ChemistryWorld.js';
import { mountGeometryWorld } from './worlds/GeometryWorld.js';
import { mountBiologyWorld } from './worlds/BiologyWorld.js';
import { mountPhysicsMathsWorld } from './worlds/PhysicsMathsWorld.js';

const WORLD_MOUNTERS = {
  home: mountHomePage,
  cosmic: mountCosmicWorld,
  ai: mountAiWorld,
  dinosaurs: mountDinosaurWorld,
  space: mountSpaceWorld,
  earth: mountEarthWorld,
  chemistry: mountChemistryWorld,
  geometry: mountGeometryWorld,
  biology: mountBiologyWorld,
  physics: mountPhysicsMathsWorld,
};

const appEl = document.getElementById('app');
const headerSlot = document.createElement('div');
const viewSlot = document.createElement('div');
const modalSlot = document.createElement('div');
const sparkySlot = document.createElement('div');
appEl.append(headerSlot, viewSlot, modalSlot, sparkySlot);

let currentCleanup = null;

function renderHeader() {
  headerSlot.innerHTML = '';
  headerSlot.appendChild(renderNavbar());
}

function renderModal() {
  modalSlot.innerHTML = '';
  const modal = renderPassportModal();
  if (modal) modalSlot.appendChild(modal);
}

function renderSparky() {
  sparkySlot.innerHTML = '';
  sparkySlot.appendChild(renderSparkyWidget());
}

function mountCurrentRoute() {
  stopSpeaking();
  if (typeof currentCleanup === 'function') {
    try {
      currentCleanup();
    } catch {
      // Safe cleanup
    }
    currentCleanup = null;
  }
  viewSlot.innerHTML = '';
  const mounter = WORLD_MOUNTERS[state.route] || mountHomePage;
  currentCleanup = mounter(viewSlot);
}

function syncFromHash() {
  const hash = window.location.hash.replace(/^#\/?/, '').trim();
  const validRoute = WORLD_MOUNTERS[hash] ? hash : 'home';
  if (state.route !== validRoute) {
    state.route = validRoute;
    renderHeader();
    mountCurrentRoute();
  }
}

subscribe((change) => {
  if (change === 'route' || change === 'lang' || change === 'level') {
    renderHeader();
    mountCurrentRoute();
    renderModal();
    renderSparky();
  } else if (change === 'sound') {
    renderHeader();
  } else if (change === 'progress') {
    const countEl = document.getElementById('nav-star-count');
    if (countEl) countEl.textContent = String(state.stars);
    if (state.passportOpen) renderModal();
  } else if (change === 'passport') {
    renderModal();
  } else if (change === 'sparky') {
    renderSparky();
  }
});

window.addEventListener('hashchange', syncFromHash);

const initialHash = window.location.hash.replace(/^#\/?/, '').trim();
if (WORLD_MOUNTERS[initialHash]) {
  state.route = initialHash;
}
renderHeader();
mountCurrentRoute();
renderModal();
renderSparky();
