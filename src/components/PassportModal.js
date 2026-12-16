// Upgraded Explorer Passport Modal — 7 Kid Avatars, Stars, Trophy Meter, and 9 World Badges (with Bangla support)
import { state, setPassportOpen, setAvatar } from '../core/state.js';
import { BADGES, AVATARS } from '../data/i18n.js';
import { playChime } from '../core/speech.js';

export function renderPassportModal() {
  if (!state.passportOpen) return null;

  const isBn = state.lang === 'bn';
  const earnedCount = BADGES.filter((b) => b.check(state)).length;
  const activeAvatar = AVATARS.find((a) => a.id === state.avatar) || AVATARS[0];
  const rank = isBn
    ? state.stars >= 25
      ? 'মাস্টার ৩ডি বিজ্ঞানী'
      : state.stars >= 12
        ? 'ছোট্ট উদ্ভাবক'
        : state.stars >= 5
          ? 'কৌতূহলী অভিযাত্রী'
          : 'নতুন অভিযাত্রী'
    : state.stars >= 25
      ? 'Master 3D Scientist'
      : state.stars >= 12
        ? 'Junior Inventor'
        : state.stars >= 5
          ? 'Curious Explorer'
          : 'New Adventurer';

  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.id = 'passport-modal';
  backdrop.innerHTML = `
    <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="passport-title">
      <div class="modal-header">
        <div style="display:flex;align-items:center;gap:14px;">
          <div class="passport-avatar-badge" style="background:${activeAvatar.color}">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.2">
              <circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/>
            </svg>
          </div>
          <div>
            <h2 id="passport-title">${isBn ? 'এক্সপ্লোরার পাসপোর্ট' : 'Explorer Passport'}</h2>
            <p class="drawer-subtitle">${isBn ? activeAvatar.bnLabel : activeAvatar.label} • ${isBn ? 'পদবি' : 'Rank'}: <strong>${rank}</strong></p>
          </div>
        </div>
        <button type="button" class="header-icon-btn" id="close-passport-btn" aria-label="Close Passport">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
        </button>
      </div>

      <div class="passport-summary">
        <div class="passport-metric">
          <strong>${state.stars}</strong>
          <span>${isBn ? 'অভিযাত্রী তারা' : 'Explorer Stars'}</span>
        </div>
        <div class="passport-metric">
          <strong>${state.discoveries.size}</strong>
          <span>${isBn ? '৩ডি আবিষ্কার' : '3D Discoveries'}</span>
        </div>
        <div class="passport-metric">
          <strong>${earnedCount} / ${BADGES.length}</strong>
          <span>${isBn ? 'বিশ্ব ব্যাজ' : 'World Badges'}</span>
        </div>
      </div>

      <div class="passport-section-label">${isBn ? 'তোমার অভিযাত্রী চরিত্র বেছে নাও' : 'Choose Your Explorer Role'}</div>
      <div class="avatar-picker-row">
        ${AVATARS.map(
          (av) => `
          <button type="button" class="avatar-pick-btn ${state.avatar === av.id ? 'is-active' : ''}" data-pick-avatar="${av.id}">
            <span class="dock-chip-dot" style="background:${av.color}"></span>
            <span>${isBn ? av.bnLabel : av.label}</span>
          </button>`
        ).join('')}
      </div>

      <div class="passport-section-label" style="margin-top:18px;">${isBn ? '৯টি ৩ডি বিজ্ঞান ব্যাজ' : '9 World Science Badges'}</div>
      <div class="badges-grid">
        ${BADGES.map((badge) => {
          const earned = badge.check(state);
          return `
            <div class="badge-tile ${earned ? 'is-earned' : 'is-locked'}">
              <div class="badge-icon-ring">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="${earned ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.1">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 22 12 18.56 5.82 22 7 14.14 2 9.27l6.91-1.01L12 2z"/>
                </svg>
              </div>
              <div class="badge-name">${isBn ? badge.bnName : badge.name}</div>
              <div class="badge-hint">${earned ? (isBn ? 'আনলক হয়েছে!' : 'Unlocked!') : isBn ? badge.bnHint : badge.hint}</div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) setPassportOpen(false);
  });
  backdrop.querySelector('#close-passport-btn').addEventListener('click', () => setPassportOpen(false));
  backdrop.querySelectorAll('[data-pick-avatar]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playChime('tap');
      setAvatar(btn.dataset.pickAvatar);
    });
  });

  return backdrop;
}
