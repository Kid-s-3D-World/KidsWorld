// Homepage with Live 3D Hero (Robo-Bot, Earth, Saturn, Shapes), Daily Explorer Quest, 8 World Cards & Safety Footer
import * as THREE from 'three';
import {
  state,
  setRoute,
  setLevel,
  setPassportOpen,
  getWorldDiscoveryCount,
  claimDailyQuestBonus,
} from '../core/state.js';
import { t, WORLDS, DAILY_QUEST_STEPS } from '../data/i18n.js';
import { playChime } from '../core/speech.js';
import { WorldViewport, createEarthTexture, createCloudTexture, createPlanetTexture } from '../core/three-utils.js';

export function mountHomePage(container) {
  const page = document.createElement('div');
  page.className = 'home-wrapper';

  let heroPreviewMode = 'robot'; // 'robot' | 'earth' | 'space' | 'shapes'
  let heroViewport = null;

  const completedQuestCount = DAILY_QUEST_STEPS.filter((s) => s.check(state)).length;
  const allQuestsDone = completedQuestCount === DAILY_QUEST_STEPS.length;

  const renderCardsHTML = (query = '') => {
    const q = query.trim().toLowerCase();
    const filtered = q
      ? WORLDS.filter(
          (w) =>
            w.title.toLowerCase().includes(q) ||
            w.desc.toLowerCase().includes(q) ||
            w.keywords.toLowerCase().includes(q)
        )
      : WORLDS;

    if (filtered.length === 0) {
      return `<p class="section-subtitle" style="grid-column:1/-1;padding:24px 0;">${t('noSearchResults')}</p>`;
    }

    return filtered
      .map((w) => {
        const discovered = getWorldDiscoveryCount(w.id);
        return `
          <article class="world-card" role="button" tabindex="0" data-open-world="${w.id}" id="world-card-${w.id}">
            <div class="world-card-media">
              <img src="${w.image}" alt="${w.title} 3D miniature world" />
              <span class="world-card-badge ${w.isNew ? 'is-new' : ''}">${w.isNew ? t('newBadge') : t('allLiveBadge')}</span>
              <span class="world-card-progress">★ ${discovered}/${w.totalDiscoveries}</span>
            </div>
            <div class="world-card-body">
              <h3 class="world-card-title">${w.title}</h3>
              <p class="world-card-desc">${w.desc}</p>
              <div class="world-card-topics">
                ${w.topics.map((topic) => `<span class="topic-chip">${topic}</span>`).join('')}
              </div>
              <div class="world-card-footer">
                <span class="world-card-cta">
                  <span>${t('playWorld')}</span>
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 5l7 7-7 7"/></svg>
                </span>
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  };

  page.innerHTML = `
    <main class="home-page">
      <section class="hero-section">
        <div class="hero-copy">
          <span class="hero-kicker">${t('heroKicker')}</span>
          <h1 class="hero-headline">${t('heroHeadlineBefore')}<em>${t('heroHeadlineAccent')}</em></h1>
          <p class="hero-lead">${t('heroLead')}</p>

          <div class="hero-cta-row">
            <button type="button" class="btn-primary" id="hero-ai-btn">
              <span>${t('tryAiLab')}</span>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 5l7 7-7 7"/></svg>
            </button>
            <a href="#worlds-catalog" class="btn-secondary" id="hero-start-btn">
              <span>${t('startExploring')}</span>
            </a>
          </div>

          <div class="hero-level-bar">
            <span>${t('readingLevel')}</span>
            <div class="level-toggle" role="group" aria-label="Reading Level">
              <button type="button" class="level-btn ${state.level === 'junior' ? 'is-active' : ''}" data-level="junior">${t('levelJunior')}</button>
              <button type="button" class="level-btn ${state.level === 'explorer' ? 'is-active' : ''}" data-level="explorer">${t('levelExplorer')}</button>
            </div>
          </div>
        </div>

        <div class="hero-stage-shell">
          <div class="hero-canvas-mount" id="hero-3d-mount" aria-label="Interactive 3D miniature diorama"></div>
          <div class="hero-stage-hud">
            <div class="hero-stage-hint">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M18 11V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v0M14 10V4a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v2M10 10.5V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/></svg>
              <span>${t('dragHint')}</span>
            </div>
            <div class="hero-stage-switcher" role="tablist" aria-label="Hero 3D preview">
              <button type="button" class="hero-preview-tab is-active" data-hero-scene="robot">AI Bot</button>
              <button type="button" class="hero-preview-tab" data-hero-scene="earth">Earth</button>
              <button type="button" class="hero-preview-tab" data-hero-scene="space">Saturn</button>
              <button type="button" class="hero-preview-tab" data-hero-scene="shapes">Shapes</button>
            </div>
          </div>
        </div>
      </section>

      <section class="quest-banner" aria-label="Today's Explorer Quest">
        <div class="quest-banner-left">
          <div class="quest-kicker">Today's Explorer Quest (${completedQuestCount}/${DAILY_QUEST_STEPS.length})</div>
          <h2 class="quest-title">Complete 3 mini-missions to unlock +5 Bonus Stars!</h2>
          <div class="quest-steps-row">
            ${DAILY_QUEST_STEPS.map((step) => {
              const done = step.check(state);
              return `
                <button type="button" class="quest-step-pill ${done ? 'is-done' : ''}" data-quest-route="${step.route}">
                  <span class="quest-check">${done ? '✓' : '○'}</span>
                  <span>${step.label}</span>
                </button>
              `;
            }).join('')}
          </div>
        </div>
        <div class="quest-banner-right">
          ${
            state.questClaimed
              ? `<span class="quest-claimed-tag">★ Bonus Claimed!</span>`
              : allQuestsDone
                ? `<button type="button" class="btn-primary" id="claim-quest-btn">Claim +5 Stars!</button>`
                : `<button type="button" class="btn-secondary" id="open-passport-quest-btn">${t('openPassport')}</button>`
          }
        </div>
      </section>

      <section id="worlds-catalog" aria-labelledby="worlds-heading">
        <div class="section-header-row">
          <div>
            <h2 class="section-title" id="worlds-heading">${t('worldsHeading')}</h2>
            <p class="section-subtitle">${t('worldsSub')}</p>
          </div>
          <div class="search-box">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
            <input type="search" class="search-input" id="world-search-input" placeholder="${t('searchPlaceholder')}" value="${state.searchQuery}" />
          </div>
        </div>

        <div class="worlds-grid" id="worlds-grid">
          ${renderCardsHTML(state.searchQuery)}
        </div>
      </section>

      <section class="pillars-strip" aria-label="Why kids and parents love 3D World">
        <div class="pillar-card">
          <div class="pillar-icon sky">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/></svg>
          </div>
          <h3>${t('pillar1Title')}</h3>
          <p>${t('pillar1Desc')}</p>
        </div>
        <div class="pillar-card">
          <div class="pillar-icon emerald">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>
          </div>
          <h3>${t('pillar2Title')}</h3>
          <p>${t('pillar2Desc')}</p>
        </div>
        <div class="pillar-card">
          <div class="pillar-icon amber">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/></svg>
          </div>
          <h3>${t('pillar3Title')}</h3>
          <p>${t('pillar3Desc')}</p>
        </div>
      </section>
    </main>

    <footer class="site-footer">
      <div class="site-footer-inner">
        <strong>${t('footerNote')}</strong>
        <div class="footer-pledge">
          <span class="pledge-item">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>
            ${t('pledgeAds')}
          </span>
          <span class="pledge-item">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>
            ${t('pledgeAccount')}
          </span>
          <span class="pledge-item">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M20 6L9 17l-5-5"/></svg>
            ${t('pledgeAudio')}
          </span>
        </div>
      </div>
    </footer>
  `;

  container.appendChild(page);

  const bindCards = () => {
    page.querySelectorAll('[data-open-world]').forEach((card) => {
      const open = () => {
        playChime('tap');
        setRoute(card.dataset.openWorld);
      };
      card.addEventListener('click', open);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    });
  };
  bindCards();

  page.querySelector('#hero-ai-btn').addEventListener('click', () => {
    playChime('discover');
    setRoute('ai');
  });

  page.querySelectorAll('[data-quest-route]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playChime('tap');
      setRoute(btn.dataset.questRoute);
    });
  });

  page.querySelector('#claim-quest-btn')?.addEventListener('click', () => {
    playChime('correct');
    claimDailyQuestBonus();
    setRoute('home');
  });

  page.querySelector('#open-passport-quest-btn')?.addEventListener('click', () => {
    playChime('tap');
    setPassportOpen(true);
  });

  const searchInput = page.querySelector('#world-search-input');
  searchInput.addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    page.querySelector('#worlds-grid').innerHTML = renderCardsHTML(state.searchQuery);
    bindCards();
  });

  page.querySelectorAll('[data-level]').forEach((btn) => {
    btn.addEventListener('click', () => {
      playChime('tap');
      setLevel(btn.dataset.level);
    });
  });

  // Build Live 3D Hero Diorama
  const mountEl = page.querySelector('#hero-3d-mount');
  heroViewport = new WorldViewport(mountEl, {
    cameraPos: [0, 2.0, 6.2],
    target: [0, 0.1, 0],
    minDistance: 3.4,
    maxDistance: 10,
    autoRotate: true,
    autoRotateSpeed: 0.85,
  });

  const scene = heroViewport.scene;
  const ambient = new THREE.HemisphereLight(0xffffff, 0xffe4c4, 1.15);
  const sunLight = new THREE.DirectionalLight(0xfff6e5, 1.5);
  sunLight.position.set(6, 8, 6);
  const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.55);
  rimLight.position.set(-6, -3, -5);
  scene.add(ambient, sunLight, rimLight);

  const rootGroup = new THREE.Group();
  scene.add(rootGroup);

  let animHook = () => {};

  function buildHeroModel(mode) {
    while (rootGroup.children.length > 0) rootGroup.remove(rootGroup.children[0]);

    if (mode === 'robot') {
      const bot = new THREE.Group();
      const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });
      const coralMat = new THREE.MeshStandardMaterial({ color: 0xff6b4a, roughness: 0.35 });
      const visorMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15 });
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.66, 0.65, 16, 28), whiteMat);
      body.position.y = -0.45;
      const head = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.92, 0.96), whiteMat);
      head.position.y = 0.68;
      const visor = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.6, 0.08), visorMat);
      visor.position.set(0, 0.7, 0.46);
      const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 16), eyeMat);
      eyeL.position.set(-0.24, 0.74, 0.52);
      const eyeR = eyeL.clone();
      eyeR.position.x = 0.24;
      const ant = new THREE.Mesh(new THREE.OctahedronGeometry(0.2), new THREE.MeshStandardMaterial({ color: 0xf5a623, emissive: 0xf59e0b, emissiveIntensity: 0.4 }));
      ant.position.y = 1.48;
      const earL = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.15, 16), coralMat);
      earL.rotation.z = Math.PI / 2;
      earL.position.set(-0.7, 0.68, 0);
      const earR = earL.clone();
      earR.position.x = 0.7;

      // Floating mini 3D neural network orbit around the AI Bot!
      const orbitGrp = new THREE.Group();
      const neuronCols = [0xf5a623, 0x0ea5a4, 0x2589f5, 0x18a96b, 0xff6b4a];
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const orb = new THREE.Mesh(
          new THREE.SphereGeometry(0.18, 18, 18),
          new THREE.MeshStandardMaterial({ color: neuronCols[i], emissive: neuronCols[i], emissiveIntensity: 0.25 })
        );
        orb.position.set(Math.cos(a) * 2.05, 0.35 + Math.sin(a * 2) * 0.38, Math.sin(a) * 2.05);
        orbitGrp.add(orb);
      }
      const haloRing = new THREE.Mesh(
        new THREE.TorusGeometry(2.05, 0.02, 10, 64),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.35 })
      );
      haloRing.rotation.x = Math.PI / 2;
      haloRing.position.y = 0.35;
      orbitGrp.add(haloRing);

      bot.add(body, head, visor, eyeL, eyeR, ant, earL, earR);
      rootGroup.add(bot, orbitGrp);

      animHook = (dt, tNow) => {
        bot.position.y = Math.sin(tNow * 2.4) * 0.12;
        ant.rotation.y += dt * 2.4;
        orbitGrp.rotation.y -= dt * 0.65;
      };
    } else if (mode === 'earth') {
      const earth = new THREE.Mesh(
        new THREE.SphereGeometry(1.75, 48, 48),
        new THREE.MeshStandardMaterial({ map: createEarthTexture(), roughness: 0.62, metalness: 0.05 })
      );
      const clouds = new THREE.Mesh(
        new THREE.SphereGeometry(1.81, 36, 36),
        new THREE.MeshStandardMaterial({ map: createCloudTexture(), transparent: true, opacity: 0.72, depthWrite: false })
      );
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(2.55, 0.018, 12, 72),
        new THREE.MeshBasicMaterial({ color: 0x2589f5, transparent: true, opacity: 0.28 })
      );
      ring.rotation.x = Math.PI / 2 - 0.18;
      const moon = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 24, 24),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.85 })
      );
      moon.position.set(-2.35, 0.85, -0.6);
      rootGroup.add(earth, clouds, ring, moon);
      animHook = (dt) => {
        earth.rotation.y += dt * 0.25;
        clouds.rotation.y += dt * 0.32;
      };
    } else if (mode === 'space') {
      const saturn = new THREE.Mesh(
        new THREE.SphereGeometry(1.38, 44, 44),
        new THREE.MeshStandardMaterial({
          map: createPlanetTexture(['#f4d8a8', '#e5b87b', '#cfa067', '#ebd09e'], 'banded'),
          roughness: 0.65,
        })
      );
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(1.75, 2.78, 64),
        new THREE.MeshStandardMaterial({ color: 0xf3d49b, side: THREE.DoubleSide, transparent: true, opacity: 0.88 })
      );
      ring.rotation.x = Math.PI / 2 - 0.36;
      ring.rotation.y = 0.18;
      saturn.rotation.z = 0.32;
      rootGroup.add(saturn, ring);
      animHook = (dt) => {
        saturn.rotation.y += dt * 0.3;
      };
    } else {
      const shapes = [
        { geo: new THREE.BoxGeometry(1.1, 1.1, 1.1), color: 0xff6b4a, pos: [-1.25, 0.2, 0.3] },
        { geo: new THREE.ConeGeometry(0.72, 1.35, 32), color: 0xf5a623, pos: [1.25, 0.25, 0.2] },
        { geo: new THREE.OctahedronGeometry(0.88), color: 0x18a96b, pos: [0, 0.75, -0.6] },
        { geo: new THREE.TorusGeometry(0.58, 0.22, 20, 40), color: 0x2589f5, pos: [0, -0.85, 0.7] },
      ];
      const meshes = shapes.map((s) => {
        const m = new THREE.Mesh(s.geo, new THREE.MeshStandardMaterial({ color: s.color, roughness: 0.38 }));
        m.position.set(...s.pos);
        rootGroup.add(m);
        return m;
      });
      animHook = (dt, tNow) => {
        meshes.forEach((m, i) => {
          m.rotation.y += dt * (0.45 + i * 0.12);
          m.rotation.x += dt * 0.2;
          m.position.y += Math.sin(tNow * 2 + i * 1.3) * 0.0025;
        });
      };
    }
  }

  buildHeroModel(heroPreviewMode);
  heroViewport.onUpdate = (dt, elapsed) => animHook(dt, elapsed);

  page.querySelectorAll('[data-hero-scene]').forEach((tab) => {
    tab.addEventListener('click', () => {
      playChime('tap');
      heroPreviewMode = tab.dataset.heroScene;
      page.querySelectorAll('[data-hero-scene]').forEach((b) => b.classList.toggle('is-active', b === tab));
      buildHeroModel(heroPreviewMode);
    });
  });

  return () => {
    heroViewport?.dispose();
  };
}
