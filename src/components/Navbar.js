// Global Top Navigation Bar with all 8 3D Worlds (including AI for Kids & Dinosaurs), Passport, Sound & Language
import { state, setRoute, setLanguage, toggleSound, setPassportOpen } from '../core/state.js';
import { t, LANGUAGES } from '../data/i18n.js';
import { playChime } from '../core/speech.js';

const WORLD_NAV_ITEMS = [
  {
    id: 'cosmic',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4L12 2z"/></svg>`,
  },
  {
    id: 'ai',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="7" width="16" height="12" rx="4"/><circle cx="9.5" cy="12.5" r="1.2" fill="currentColor"/><circle cx="14.5" cy="12.5" r="1.2" fill="currentColor"/><path d="M12 7V3.5"/></svg>`,
  },
  {
    id: 'dinosaurs',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19h16M7 19v-5l3-3V6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2h-3v4l2 2v5"/></svg>`,
  },
  {
    id: 'space',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-24 12 12)"/></svg>`,
  },
  {
    id: 'earth',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8M12 3a13 13 0 0 1 0 18"/></svg>`,
  },
  {
    id: 'chemistry',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6M10 3v6.5L4.8 18.4A2 2 0 0 0 6.5 21h11a2 2 0 0 0 1.7-2.6L14 9.5V3"/></svg>`,
  },
  {
    id: 'geometry',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/></svg>`,
  },
  {
    id: 'biology',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/></svg>`,
  },
  {
    id: 'physics',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M6 15v-5a6 6 0 1 1 12 0v5"/><path d="M6 15h4v4H6zM14 15h4v4h-4z"/></svg>`,
  },
];

export function renderNavbar() {
  const header = document.createElement('header');
  header.className = 'site-header';
  header.innerHTML = `
    <div class="site-header-inner">
      <button type="button" class="brand-btn" id="nav-brand-home" aria-label="Go to 3D World Home">
        <span class="brand-mark" aria-hidden="true">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round">
            <path d="M12 2.5L20.5 7.3V16.7L12 21.5L3.5 16.7V7.3L12 2.5Z" fill="#FFD166" stroke="#1A2538"/>
            <path d="M12 12L20.5 7.3M12 12V21.5M12 12L3.5 7.3" stroke="#1A2538"/>
          </svg>
        </span>
        <span class="brand-text">
          <span class="brand-title">${t('brandTitle')}</span>
          <span class="brand-sub">${t('brandSub')}</span>
        </span>
      </button>

      <nav class="nav-worlds" aria-label="3D Worlds">
        ${WORLD_NAV_ITEMS.map(
          (w) => `
          <button type="button" class="nav-world-link ${state.route === w.id ? 'is-active' : ''}" data-world-nav="${w.id}">
            ${w.icon}
            <span>${t(`nav.${w.id}`)}</span>
          </button>`
        ).join('')}
      </nav>

      <div class="header-actions">
        <button type="button" class="header-pill-btn is-passport" id="nav-passport-btn" title="${t('openPassport')}">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 22 12 18.56 5.82 22 7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
          <span class="pill-label-hide-sm">${t('passport')}</span>
          <span class="star-count" id="nav-star-count">${state.stars}</span>
        </button>

        <button type="button" class="header-icon-btn ${state.soundOn ? 'is-active' : ''}" id="nav-sound-btn" aria-label="${state.soundOn ? t('soundOn') : t('soundOff')}" title="${state.soundOn ? t('soundOn') : t('soundOff')}">
          ${
            state.soundOn
              ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`
              : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`
          }
        </button>

        <select class="lang-select" id="nav-lang-select" aria-label="Language">
          ${LANGUAGES.map(
            (l) => `<option value="${l.code}" ${state.lang === l.code ? 'selected' : ''}>${l.label}</option>`
          ).join('')}
        </select>
      </div>
    </div>
  `;

  header.querySelector('#nav-brand-home').addEventListener('click', () => {
    playChime('tap');
    setRoute('home');
  });

  header.querySelectorAll('[data-world-nav]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playChime('tap');
      setRoute(btn.dataset.worldNav);
    });
  });

  header.querySelector('#nav-passport-btn').addEventListener('click', () => {
    playChime('tap');
    setPassportOpen(true);
  });

  header.querySelector('#nav-sound-btn').addEventListener('click', () => {
    toggleSound();
    playChime('tap');
  });

  header.querySelector('#nav-lang-select').addEventListener('change', (e) => {
    setLanguage(e.target.value);
  });

  return header;
}
