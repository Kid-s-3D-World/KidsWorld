// Homepage with Museum-Grade Live 3D Hero Dioramas (6 Switchable Worlds), 3D Tilt Cards, Daily Explorer Quest & Safety Footer
import * as THREE from 'three';
import {
  state,
  setRoute,
  setLevel,
  setPassportOpen,
  getWorldDiscoveryCount,
  claimDailyQuestBonus,
} from '../core/state.js';
import { t, WORLDS, DAILY_QUEST_STEPS, FUNNY_SCIENCE_JOKES, getWorldCopy } from '../data/i18n.js';
import { playChime, speakText } from '../core/speech.js';
import {
  WorldViewport,
  createEarthTexture,
  createEarthRoughnessTexture,
  createCloudTexture,
  createPlanetTexture,
  createSaturnRingTexture,
  createRadialRingGeometry,
  createFresnelGlowMesh,
  createStudioPedestal,
  createAmbientMotes,
  createStarfield,
  createWoodTexture,
  latLonToVector3,
} from '../core/three-utils.js';

const HERO_SCENES = [
  { id: 'cosmic', label: 'Cosmic', bnLabel: 'কসমিক', route: 'cosmic', mood: 'mood-space' },
  { id: 'robot', label: 'AI Bot', bnLabel: 'এআই বট', route: 'ai', mood: 'mood-ai' },
  { id: 'earth', label: 'Earth', bnLabel: 'পৃথিবী', route: 'earth', mood: 'mood-earth' },
  { id: 'space', label: 'Saturn', bnLabel: 'শনি গ্রহ', route: 'space', mood: 'mood-space' },
  { id: 'dino', label: 'T-Rex', bnLabel: 'টি-রেক্স', route: 'dinosaurs', mood: 'mood-dino' },
  { id: 'atoms', label: 'Atoms', bnLabel: 'অণু', route: 'chemistry', mood: 'mood-atoms' },
];

export function mountHomePage(container) {
  const page = document.createElement('div');
  page.className = 'home-wrapper';

  const isBn = state.lang === 'bn';
  let heroPreviewMode = 'cosmic';
  let heroViewport = null;
  let jokeIdx = Math.floor(Math.random() * FUNNY_SCIENCE_JOKES.length);
  let jokeRevealed = false;

  const completedQuestCount = DAILY_QUEST_STEPS.filter((s) => s.check(state)).length;
  const allQuestsDone = completedQuestCount === DAILY_QUEST_STEPS.length;

  const renderCardsHTML = (query = '') => {
    const q = query.trim().toLowerCase();
    const filtered = q
      ? WORLDS.filter((w) => {
          const copy = getWorldCopy(w);
          return (
            copy.title.toLowerCase().includes(q) ||
            copy.desc.toLowerCase().includes(q) ||
            w.title.toLowerCase().includes(q) ||
            w.keywords.toLowerCase().includes(q)
          );
        })
      : WORLDS;

    if (filtered.length === 0) {
      return `<p class="section-subtitle" style="grid-column:1/-1;padding:24px 0;">${t('noSearchResults')}</p>`;
    }

    return filtered
      .map((w, idx) => {
        const copy = getWorldCopy(w);
        const discovered = getWorldDiscoveryCount(w.id);
        const pct = Math.min(100, Math.round((discovered / Math.max(1, w.totalDiscoveries)) * 100));
        return `
          <article class="world-card reveal-on-scroll" style="--stagger-i:${idx % 3}" role="button" tabindex="0" data-open-world="${w.id}" id="world-card-${w.id}">
            <div class="world-card-sheen" aria-hidden="true"></div>
            <div class="world-card-media">
              <img src="${w.image}" alt="${copy.title} 3D miniature world" loading="lazy" />
              <span class="world-card-badge ${w.isNew ? 'is-new' : ''}">
                <span class="live-dot" aria-hidden="true"></span>
                <span>${w.isNew ? t('newBadge') : t('allLiveBadge')}</span>
              </span>
              <span class="world-card-progress">★ ${discovered}/${w.totalDiscoveries}</span>
            </div>
            <div class="world-card-body">
              <h3 class="world-card-title">${copy.title}</h3>
              <p class="world-card-desc">${copy.desc}</p>
              <div class="world-card-topics">
                ${copy.topics.map((topic) => `<span class="topic-chip">${topic}</span>`).join('')}
              </div>
              <div class="world-card-meter" aria-hidden="true">
                <div class="world-card-meter-fill" style="width:${pct}%"></div>
              </div>
              <div class="world-card-footer">
                <span class="world-card-cta">
                  <span>${t('playWorld')}</span>
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 5l7 7-7 7"/></svg>
                </span>
                <span class="world-card-3d-tag">WebGL 3D</span>
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  };

  page.innerHTML = `
    <div class="bg-ambient-orbs" aria-hidden="true">
      <span class="ambient-orb orb-1"></span>
      <span class="ambient-orb orb-2"></span>
      <span class="ambient-orb orb-3"></span>
    </div>
    <main class="home-page">
      <section class="hero-section">
        <div class="hero-copy">
          <span class="hero-kicker">
            <span class="kicker-spark" aria-hidden="true">✦</span>
            <span>${t('heroKicker')}</span>
          </span>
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

          <div class="hero-meta-row">
            <div class="hero-level-bar">
              <span>${t('readingLevel')}</span>
              <div class="level-toggle" role="group" aria-label="Reading Level">
                <button type="button" class="level-btn ${state.level === 'junior' ? 'is-active' : ''}" data-level="junior">${t('levelJunior')}</button>
                <button type="button" class="level-btn ${state.level === 'explorer' ? 'is-active' : ''}" data-level="explorer">${t('levelExplorer')}</button>
              </div>
            </div>
          </div>
        </div>

        <div class="hero-stage-shell mood-space" id="hero-stage-shell">
          <div class="hero-stage-top">
            <span class="hero-live-pill">
              <span class="live-dot" aria-hidden="true"></span>
              <span>${isBn ? 'লাইভ ইন্টারেক্টিভ ৩ডি' : 'Live Interactive 3D'}</span>
            </span>
            <button type="button" class="hero-jump-pill" id="hero-jump-world-btn">
              <span id="hero-jump-label">${isBn ? 'কসমিক জগতে যাও' : 'Explore Cosmic'}</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 5l7 7-7 7"/></svg>
            </button>
          </div>
          <div class="hero-canvas-mount" id="hero-3d-mount" aria-label="Interactive 3D miniature diorama"></div>
          <div class="hero-stage-hud">
            <div class="hero-stage-hint">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M18 11V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v0M14 10V4a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v2M10 10.5V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/></svg>
              <span>${t('dragHint')}</span>
            </div>
            <div class="hero-stage-switcher" role="tablist" aria-label="Hero 3D preview">
              ${HERO_SCENES.map(
                (sc, idx) => `
                <button type="button" class="hero-preview-tab ${idx === 0 ? 'is-active' : ''}" data-hero-scene="${sc.id}">${isBn ? sc.bnLabel : sc.label}</button>`
              ).join('')}
            </div>
          </div>
        </div>
      </section>

      <section class="home-fun-strip">
        <div class="quest-banner" aria-label="Today's Explorer Quest">
          <div class="quest-banner-left">
            <div class="quest-kicker">${t('questKicker')} (${completedQuestCount}/${DAILY_QUEST_STEPS.length})</div>
            <h2 class="quest-title">${t('questTitle')}</h2>
            <div class="quest-steps-row">
              ${DAILY_QUEST_STEPS.map((step) => {
                const done = step.check(state);
                return `
                  <button type="button" class="quest-step-pill ${done ? 'is-done' : ''}" data-quest-route="${step.route}">
                    <span class="quest-check">${done ? '✓' : '○'}</span>
                    <span>${isBn ? step.bnLabel : step.label}</span>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
          <div class="quest-banner-right">
            ${
              state.questClaimed
                ? `<span class="quest-claimed-tag">${t('questClaimed')}</span>`
                : allQuestsDone
                  ? `<button type="button" class="btn-primary" id="claim-quest-btn">${t('questClaimBtn')}</button>`
                  : `<button type="button" class="btn-secondary" id="open-passport-quest-btn">${t('openPassport')}</button>`
            }
          </div>
        </div>

        <div class="joke-banner" id="joke-banner" aria-label="Funny Science Joke Corner"></div>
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

  // Smooth staggered scroll-reveal observer for World Cards & Pillar Cards
  let revealObserver = null;
  const observeReveals = () => {
    revealObserver?.disconnect();
    const els = page.querySelectorAll('.reveal-on-scroll, .pillar-card');
    if (typeof IntersectionObserver === 'undefined') {
      els.forEach((el) => el.classList.add('is-revealed'));
      return;
    }
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            revealObserver?.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );
    els.forEach((el) => revealObserver.observe(el));
  };

  // Interactive 3D perspective tilt + specular light reflection on every world card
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

      card.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const rotY = (px - 0.5) * 8;
        const rotX = (0.5 - py) * 7;
        card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
        card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
        card.style.transform = `perspective(1000px) translateY(-6px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });
    observeReveals();
  };
  bindCards();

  page.querySelector('#hero-ai-btn').addEventListener('click', () => {
    playChime('discover');
    setRoute('cosmic');
  });

  // Interactive Funny Science Joke Corner (Bilingual EN/BN + Read Aloud + Jump to World)
  const jokeBannerEl = page.querySelector('#joke-banner');
  function renderJokeBanner() {
    const joke = FUNNY_SCIENCE_JOKES[jokeIdx % FUNNY_SCIENCE_JOKES.length];
    const qText = isBn ? joke.qBn : joke.qEn;
    const aText = isBn ? joke.aBn : joke.aEn;
    const jumpText = isBn ? joke.labelBn : joke.labelEn;

    jokeBannerEl.innerHTML = `
      <div class="joke-banner-top">
        <span class="joke-kicker">😄 ${t('jokeCornerKicker')}</span>
        <button type="button" class="speak-btn" id="joke-speak-btn" style="padding:5px 11px;font-size:0.76rem;">🔊 ${t('readAloud')}</button>
      </div>
      <div class="joke-question">${qText}</div>
      ${
        jokeRevealed
          ? `<div class="joke-answer">${aText}</div>`
          : `<button type="button" class="joke-reveal-btn" id="joke-reveal-btn">${t('jokeReveal')}</button>`
      }
      <div class="joke-actions">
        <button type="button" class="quest-step-pill" id="joke-next-btn">🎲 ${t('jokeNext')}</button>
        <button type="button" class="quest-step-pill is-done" id="joke-world-btn">${jumpText} →</button>
      </div>
    `;

    jokeBannerEl.querySelector('#joke-speak-btn').addEventListener('click', () => {
      speakText(jokeRevealed ? `${qText} ${aText}` : qText);
    });
    jokeBannerEl.querySelector('#joke-reveal-btn')?.addEventListener('click', () => {
      playChime('correct');
      jokeRevealed = true;
      renderJokeBanner();
    });
    jokeBannerEl.querySelector('#joke-next-btn').addEventListener('click', () => {
      playChime('tap');
      jokeIdx = (jokeIdx + 1) % FUNNY_SCIENCE_JOKES.length;
      jokeRevealed = false;
      renderJokeBanner();
    });
    jokeBannerEl.querySelector('#joke-world-btn').addEventListener('click', () => {
      playChime('discover');
      setRoute(joke.world);
    });
  }
  renderJokeBanner();

  const stageShell = page.querySelector('#hero-stage-shell');
  const jumpLabel = page.querySelector('#hero-jump-label');
  const jumpBtn = page.querySelector('#hero-jump-world-btn');

  jumpBtn.addEventListener('click', () => {
    const active = HERO_SCENES.find((s) => s.id === heroPreviewMode) || HERO_SCENES[0];
    playChime('discover');
    setRoute(active.route);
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

  // =========================================================================
  // Museum-Grade Live 3D Hero Stage (IBL, Fresnel Shaders, Turntable Plinth)
  // =========================================================================
  const mountEl = page.querySelector('#hero-3d-mount');
  heroViewport = new WorldViewport(mountEl, {
    cameraPos: [0, 1.85, 6.4],
    target: [0, 0.15, 0],
    minDistance: 3.4,
    maxDistance: 10.5,
    autoRotate: true,
    autoRotateSpeed: 0.78,
    envIntensity: 0.92,
  });

  const scene = heroViewport.scene;
  const ambient = new THREE.HemisphereLight(0xffffff, 0xffe4c4, 1.05);
  const sunLight = new THREE.DirectionalLight(0xfff7e8, 1.55);
  sunLight.position.set(6, 9, 7);
  sunLight.castShadow = true;
  const rimLight = new THREE.DirectionalLight(0x7dd3fc, 0.72);
  rimLight.position.set(-6, 3, -5);
  scene.add(ambient, sunLight, rimLight);

  const rootGroup = new THREE.Group();
  scene.add(rootGroup);

  let animHook = () => {};
  let transitionScale = 0.01;

  function clearGroup(grp) {
    while (grp.children.length > 0) {
      const child = grp.children[0];
      grp.remove(child);
      child.traverse?.((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => {
            if (m.map) m.map.dispose();
            if (m.roughnessMap) m.roughnessMap.dispose();
            m.dispose();
          });
        }
      });
    }
  }

  function buildHeroModel(mode) {
    clearGroup(rootGroup);
    transitionScale = 0.78;

    const sceneMeta = HERO_SCENES.find((s) => s.id === mode) || HERO_SCENES[0];
    HERO_SCENES.forEach((s) => stageShell.classList.remove(s.mood));
    stageShell.classList.add(sceneMeta.mood);
    jumpLabel.textContent = isBn ? `${sceneMeta.bnLabel} দেখো` : `Explore ${sceneMeta.label}`;

    if (mode === 'cosmic') {
      const stars = createStarfield(520, 18);
      const bhGrp = new THREE.Group();
      const horizon = new THREE.Mesh(
        new THREE.SphereGeometry(0.95, 42, 42),
        new THREE.MeshBasicMaterial({ color: 0x02040a })
      );
      const lens = createFresnelGlowMesh(1.08, 0xfbbf24, 1.35, 2.0);
      const outer = createFresnelGlowMesh(1.36, 0xf97316, 0.72, 2.8);
      const disk = new THREE.Mesh(
        new THREE.RingGeometry(1.15, 2.55, 96),
        new THREE.MeshBasicMaterial({ color: 0xfbbf24, side: THREE.DoubleSide, transparent: true, opacity: 0.78 })
      );
      disk.rotation.x = Math.PI / 2 - 0.28;
      const lensArc = new THREE.Mesh(
        new THREE.TorusGeometry(1.22, 0.065, 14, 72),
        new THREE.MeshBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.72 })
      );
      const swirl = new THREE.Group();
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        const r = 1.48 + (i % 4) * 0.28;
        const orb = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.08),
          new THREE.MeshBasicMaterial({ color: [0xfde047, 0x38bdf8, 0xf472b6][i % 3] })
        );
        orb.position.set(Math.cos(a) * r, Math.sin(a * 2) * 0.1, Math.sin(a) * r);
        swirl.add(orb);
      }
      swirl.rotation.x = -0.28;
      bhGrp.add(horizon, lens, outer, disk, lensArc, swirl);
      rootGroup.add(stars, bhGrp);

      animHook = (dt, tNow) => {
        swirl.rotation.y += dt * 1.4;
        disk.rotation.z -= dt * 0.65;
        lensArc.rotation.y = tNow * 0.35;
        stars.rotation.y += dt * 0.03;
      };
    } else if (mode === 'robot') {
      const pedestal = createStudioPedestal(1.9, { topColor: 0xffffff, rimColor: 0x38bdf8 });
      pedestal.position.y = -1.65;
      const motes = createAmbientMotes(36, { x: 3.2, y: 2.3, z: 3.2 }, ['#38bdf8', '#fbbf24', '#ff6b4a', '#ffffff'], 0.14);

      const bot = new THREE.Group();
      const ceramicMat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: 0.18,
        metalness: 0.05,
        clearcoat: 0.85,
        clearcoatRoughness: 0.12,
      });
      const coralMat = new THREE.MeshPhysicalMaterial({
        color: 0xff6b4a,
        roughness: 0.24,
        metalness: 0.08,
        clearcoat: 0.65,
      });
      const brassMat = new THREE.MeshStandardMaterial({ color: 0xf4c152, metalness: 0.88, roughness: 0.22 });
      const visorMat = new THREE.MeshPhysicalMaterial({
        color: 0x0b1224,
        roughness: 0.06,
        metalness: 0.3,
        clearcoat: 1.0,
      });
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.64, 0.62, 20, 32), ceramicMat);
      body.position.y = -0.46;
      const chestCore = new THREE.Mesh(
        new THREE.TorusGeometry(0.24, 0.045, 16, 36),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.8, roughness: 0.15 })
      );
      chestCore.position.set(0, -0.36, 0.62);

      const head = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.9, 0.94), ceramicMat);
      head.position.y = 0.68;
      const visor = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.58, 0.1), visorMat);
      visor.position.set(0, 0.7, 0.45);
      const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.115, 20, 20), eyeMat);
      eyeL.position.set(-0.24, 0.75, 0.51);
      const eyeR = eyeL.clone();
      eyeR.position.x = 0.24;
      const smile = new THREE.Mesh(
        new THREE.TorusGeometry(0.15, 0.025, 10, 24, Math.PI),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
      );
      smile.rotation.z = Math.PI;
      smile.position.set(0, 0.6, 0.51);

      const antStem = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.04, 0.34, 12), brassMat);
      antStem.position.y = 1.28;
      const ant = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.21),
        new THREE.MeshPhysicalMaterial({
          color: 0xfbbf24,
          emissive: 0xf59e0b,
          emissiveIntensity: 0.55,
          roughness: 0.1,
          clearcoat: 1,
        })
      );
      ant.position.y = 1.56;
      const antGlow = createFresnelGlowMesh(0.32, 0xfbbf24, 0.65, 2.2);
      antGlow.position.copy(ant.position);

      const earL = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.16, 20), coralMat);
      earL.rotation.z = Math.PI / 2;
      earL.position.set(-0.7, 0.68, 0);
      const earR = earL.clone();
      earR.position.x = 0.7;

      const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.46, 12, 20), coralMat);
      armL.position.set(-0.88, -0.35, 0.08);
      armL.rotation.z = 0.32;
      const armR = armL.clone();
      armR.position.x = 0.88;
      armR.rotation.z = -0.32;

      // Double-gyroscope 3D Neural Orbit
      const orbitGrp = new THREE.Group();
      const orbitGrp2 = new THREE.Group();
      const neuronCols = [0xf5a623, 0x0ea5a4, 0x2589f5, 0x18a96b, 0xff6b4a];
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const orb = new THREE.Mesh(
          new THREE.SphereGeometry(0.17, 24, 24),
          new THREE.MeshPhysicalMaterial({
            color: neuronCols[i],
            emissive: neuronCols[i],
            emissiveIntensity: 0.35,
            roughness: 0.15,
            clearcoat: 0.9,
          })
        );
        orb.position.set(Math.cos(a) * 2.1, 0.35 + Math.sin(a * 2) * 0.34, Math.sin(a) * 2.1);
        orbitGrp.add(orb);
      }
      const haloRing = new THREE.Mesh(
        new THREE.TorusGeometry(2.1, 0.022, 12, 80),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45 })
      );
      haloRing.rotation.x = Math.PI / 2;
      haloRing.position.y = 0.35;
      orbitGrp.add(haloRing);

      const haloRing2 = new THREE.Mesh(
        new THREE.TorusGeometry(1.75, 0.015, 10, 72),
        new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.32 })
      );
      haloRing2.rotation.set(Math.PI / 2.6, 0.4, 0);
      haloRing2.position.y = 0.35;
      orbitGrp2.add(haloRing2);

      bot.add(body, chestCore, head, visor, eyeL, eyeR, smile, antStem, ant, antGlow, earL, earR, armL, armR);
      rootGroup.add(pedestal, bot, orbitGrp, orbitGrp2, motes);

      animHook = (dt, tNow) => {
        bot.position.y = Math.sin(tNow * 2.2) * 0.13;
        armL.rotation.z = 0.32 + Math.sin(tNow * 2.6) * 0.1;
        armR.rotation.z = -0.32 - Math.sin(tNow * 2.6) * 0.1;
        ant.rotation.y += dt * 2.5;
        orbitGrp.rotation.y -= dt * 0.62;
        orbitGrp2.rotation.y += dt * 0.42;
        const blink = Math.sin(tNow * 1.9) > 0.96 ? 0.14 : 1;
        eyeL.scale.y = blink;
        eyeR.scale.y = blink;
        motes.rotation.y += dt * 0.08;
      };
    } else if (mode === 'earth') {
      const earthGrp = new THREE.Group();
      const earth = new THREE.Mesh(
        new THREE.SphereGeometry(1.72, 64, 64),
        new THREE.MeshStandardMaterial({
          map: createEarthTexture(),
          roughnessMap: createEarthRoughnessTexture(),
          roughness: 0.92,
          metalness: 0.08,
        })
      );
      const clouds = new THREE.Mesh(
        new THREE.SphereGeometry(1.78, 48, 48),
        new THREE.MeshStandardMaterial({ map: createCloudTexture(), transparent: true, opacity: 0.72, depthWrite: false })
      );
      const atmo = createFresnelGlowMesh(1.88, 0x38bdf8, 0.95, 3.0);

      // Mini golden landmark beacons around the Hero Earth!
      const pins = [
        [48.85, 2.29, '#ff6b4a'],
        [29.97, 31.13, '#f5a623'],
        [35.36, 138.72, '#38bdf8'],
        [40.68, -74.04, '#18a96b'],
        [-33.85, 151.21, '#fb7185'],
      ];
      pins.forEach(([lat, lon, col]) => {
        const p = latLonToVector3(lat, lon, 1.74);
        const beacon = new THREE.Mesh(
          new THREE.SphereGeometry(0.065, 14, 14),
          new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.65, roughness: 0.2 })
        );
        beacon.position.copy(p);
        earthGrp.add(beacon);
      });

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(2.58, 0.018, 12, 96),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.38 })
      );
      ring.rotation.x = Math.PI / 2 - 0.22;

      const moonPivot = new THREE.Group();
      moonPivot.rotation.z = 0.22;
      const moon = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 32, 32),
        new THREE.MeshStandardMaterial({
          map: createPlanetTexture(['#e2e8f0', '#cbd5e1', '#94a3b8'], 'cratered'),
          roughness: 0.85,
        })
      );
      moon.position.set(2.58, 0, 0);
      moonPivot.add(moon);

      const motes = createAmbientMotes(30, { x: 3.4, y: 2.2, z: 3.4 }, ['#ffffff', '#93c5fd', '#fde68a'], 0.12);
      earthGrp.add(earth, clouds);
      rootGroup.add(earthGrp, atmo, ring, moonPivot, motes);

      animHook = (dt) => {
        earthGrp.rotation.y += dt * 0.24;
        clouds.rotation.y += dt * 0.08;
        moonPivot.rotation.y += dt * 0.45;
        motes.rotation.y -= dt * 0.05;
      };
    } else if (mode === 'space') {
      const stars = createStarfield(450, 18);
      const saturnGrp = new THREE.Group();
      saturnGrp.rotation.z = 0.34;

      const saturn = new THREE.Mesh(
        new THREE.SphereGeometry(1.28, 56, 56),
        new THREE.MeshStandardMaterial({
          map: createPlanetTexture(['#f7dfb4', '#e5ba7d', '#cfa067', '#eed29e'], 'banded'),
          roughness: 0.6,
          metalness: 0.04,
        })
      );
      const atmo = createFresnelGlowMesh(1.36, 0xfde68a, 0.62, 3.2);
      const ring = new THREE.Mesh(
        createRadialRingGeometry(1.62, 2.86, 112),
        new THREE.MeshStandardMaterial({
          map: createSaturnRingTexture(),
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.96,
          roughness: 0.55,
        })
      );
      ring.rotation.x = Math.PI / 2;

      // Orbiting icy moon Titan
      const titanPivot = new THREE.Group();
      const titan = new THREE.Mesh(
        new THREE.SphereGeometry(0.19, 24, 24),
        new THREE.MeshStandardMaterial({ color: 0xf6c478, roughness: 0.55 })
      );
      titan.position.set(3.05, 0.25, 0);
      titanPivot.add(titan);

      saturnGrp.add(saturn, atmo, ring, titanPivot);
      rootGroup.add(stars, saturnGrp);

      animHook = (dt) => {
        saturn.rotation.y += dt * 0.32;
        titanPivot.rotation.y += dt * 0.55;
        stars.rotation.y += dt * 0.025;
      };
    } else if (mode === 'dino') {
      const island = new THREE.Group();
      island.position.y = -1.35;
      const dirt = new THREE.Mesh(
        new THREE.CylinderGeometry(2.1, 1.9, 0.42, 48),
        new THREE.MeshStandardMaterial({ color: 0x9c6644, roughness: 0.88 })
      );
      const grass = new THREE.Mesh(
        new THREE.CylinderGeometry(2.14, 2.12, 0.16, 48),
        new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.72 })
      );
      grass.position.y = 0.26;
      const pond = new THREE.Mesh(
        new THREE.CylinderGeometry(0.68, 0.68, 0.04, 28),
        new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.88 })
      );
      pond.position.set(0.95, 0.34, 0.7);
      const volcano = new THREE.Mesh(
        new THREE.ConeGeometry(0.68, 1.15, 24),
        new THREE.MeshStandardMaterial({ color: 0x6b645f, roughness: 0.85 })
      );
      volcano.position.set(-1.15, 0.85, -0.95);
      const lava = new THREE.Mesh(
        new THREE.CylinderGeometry(0.15, 0.24, 0.16, 16),
        new THREE.MeshStandardMaterial({ color: 0xff6b4a, emissive: 0xff4500, emissiveIntensity: 0.9 })
      );
      lava.position.set(-1.15, 1.4, -0.95);
      island.add(dirt, grass, pond, volcano, lava);

      // Sculpted Museum T-Rex Miniature
      const dino = new THREE.Group();
      dino.position.set(0.1, -0.96, 0.1);
      const skinMat = new THREE.MeshPhysicalMaterial({
        color: 0x18a96b,
        roughness: 0.38,
        clearcoat: 0.35,
      });
      const bellyMat = new THREE.MeshStandardMaterial({ color: 0xd9f99d, roughness: 0.5 });
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.48, 0.92, 16, 24), skinMat);
      body.rotation.z = Math.PI / 2 - 0.28;
      body.position.set(0, 1.18, 0);
      const legL = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.72, 12, 18), skinMat);
      legL.position.set(-0.12, 0.48, 0.28);
      const legR = legL.clone();
      legR.position.z = -0.28;
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.55, 16), skinMat);
      tail.rotation.z = Math.PI / 2 + 0.16;
      tail.position.set(-1.15, 1.1, 0);
      const headGrp = new THREE.Group();
      headGrp.position.set(0.8, 1.72, 0);
      const upper = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.38, 0.48), skinMat);
      upper.position.set(0.26, 0.1, 0);
      const lower = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.18, 0.38), bellyMat);
      lower.position.set(0.22, -0.15, 0);
      const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 14), new THREE.MeshBasicMaterial({ color: 0x0f172a }));
      eyeL.position.set(0.22, 0.18, 0.25);
      const eyeR = eyeL.clone();
      eyeR.position.z = -0.25;
      headGrp.add(upper, lower, eyeL, eyeR);
      dino.add(body, legL, legR, tail, headGrp);

      const motes = createAmbientMotes(28, { x: 2.8, y: 2.2, z: 2.8 }, ['#fde047', '#a3e635', '#ffffff'], 0.13);
      rootGroup.add(island, dino, motes);

      animHook = (dt, tNow) => {
        lower.rotation.z = -0.05 - Math.abs(Math.sin(tNow * 2.5)) * 0.22;
        tail.rotation.y = Math.sin(tNow * 2.2) * 0.14;
        motes.rotation.y += dt * 0.1;
      };
    } else if (mode === 'atoms') {
      const pedestal = createStudioPedestal(1.85, { topColor: 0xf4fbfa, rimColor: 0x0ea5a4 });
      pedestal.position.y = -1.65;

      const mol = new THREE.Group();
      const oxMat = new THREE.MeshPhysicalMaterial({
        color: 0xef4444,
        roughness: 0.14,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
      });
      const hyMat = new THREE.MeshPhysicalMaterial({
        color: 0xf8fafc,
        roughness: 0.16,
        clearcoat: 0.95,
      });
      const bondMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.65, roughness: 0.2 });

      const ox = new THREE.Mesh(new THREE.SphereGeometry(0.64, 36, 36), oxMat);
      const h1 = new THREE.Mesh(new THREE.SphereGeometry(0.4, 32, 32), hyMat);
      h1.position.set(-1.02, -0.78, 0);
      const h2 = new THREE.Mesh(new THREE.SphereGeometry(0.4, 32, 32), hyMat);
      h2.position.set(1.02, -0.78, 0);

      [h1.position, h2.position].forEach((p) => {
        const dir = p.clone();
        const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, dir.length(), 16), bondMat);
        cyl.position.copy(p).multiplyScalar(0.5);
        cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
        mol.add(cyl);
      });
      mol.add(ox, h1, h2);

      // Orbiting luminous electron shells!
      const shell1 = new THREE.Group();
      const ring1 = new THREE.Mesh(
        new THREE.TorusGeometry(1.85, 0.018, 12, 80),
        new THREE.MeshBasicMaterial({ color: 0x0ea5a4, transparent: true, opacity: 0.45 })
      );
      const e1 = new THREE.Mesh(
        new THREE.SphereGeometry(0.1, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
      );
      e1.position.set(1.85, 0, 0);
      shell1.add(ring1, e1);
      shell1.rotation.set(0.65, 0.3, 0);

      const shell2 = new THREE.Group();
      const ring2 = new THREE.Mesh(
        new THREE.TorusGeometry(2.1, 0.018, 12, 80),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.4 })
      );
      const e2 = new THREE.Mesh(
        new THREE.SphereGeometry(0.1, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0xf59e0b })
      );
      e2.position.set(-2.1, 0, 0);
      shell2.add(ring2, e2);
      shell2.rotation.set(-0.55, 0.45, 0.4);

      const motes = createAmbientMotes(30, { x: 3.0, y: 2.2, z: 3.0 }, ['#2dd4bf', '#38bdf8', '#ffffff'], 0.13);
      rootGroup.add(pedestal, mol, shell1, shell2, motes);

      animHook = (dt, tNow) => {
        mol.rotation.y += dt * 0.45;
        mol.position.y = 0.18 + Math.sin(tNow * 2.1) * 0.12;
        shell1.rotation.z += dt * 1.45;
        shell2.rotation.z -= dt * 1.15;
      };
    } else {
      const woodTex = createWoodTexture();
      const pedestal = createStudioPedestal(2.05, { topColor: 0xf9f1e4, rimColor: 0xd4a34a });
      pedestal.position.y = -1.65;

      const shapes = [
        { geo: new THREE.BoxGeometry(1.06, 1.06, 1.06), color: 0xff6b4a, pos: [-1.25, 0.25, 0.35] },
        { geo: new THREE.ConeGeometry(0.7, 1.32, 36), color: 0xf5a623, pos: [1.25, 0.32, 0.2] },
        { geo: new THREE.OctahedronGeometry(0.86), color: 0x18a96b, pos: [0, 0.88, -0.58] },
        { geo: new THREE.TorusGeometry(0.56, 0.21, 24, 48), color: 0x2589f5, pos: [0, -0.68, 0.72] },
      ];
      const meshes = shapes.map((s) => {
        const m = new THREE.Mesh(
          s.geo,
          new THREE.MeshPhysicalMaterial({
            color: s.color,
            map: woodTex,
            roughness: 0.32,
            clearcoat: 0.72,
            clearcoatRoughness: 0.18,
          })
        );
        m.position.set(...s.pos);
        m.userData.baseY = s.pos[1];
        rootGroup.add(m);
        return m;
      });
      const motes = createAmbientMotes(26, { x: 3.0, y: 2.2, z: 3.0 }, ['#fbbf24', '#ff6b4a', '#38bdf8'], 0.12);
      rootGroup.add(pedestal, motes);

      animHook = (dt, tNow) => {
        meshes.forEach((m, i) => {
          m.rotation.y += dt * (0.42 + i * 0.1);
          m.rotation.x += dt * 0.18;
          m.position.y = m.userData.baseY + Math.sin(tNow * 2.0 + i * 1.4) * 0.12;
        });
      };
    }
  }

  buildHeroModel(heroPreviewMode);
  heroViewport.onUpdate = (dt, elapsed) => {
    if (transitionScale < 1) {
      transitionScale = Math.min(1, transitionScale + dt * 2.8);
      const ease = 1 - Math.pow(1 - transitionScale, 3);
      rootGroup.scale.setScalar(0.85 + 0.15 * ease);
    }
    animHook(dt, elapsed);
  };

  page.querySelectorAll('[data-hero-scene]').forEach((tab) => {
    tab.addEventListener('click', () => {
      playChime('discover');
      heroPreviewMode = tab.dataset.heroScene;
      page.querySelectorAll('[data-hero-scene]').forEach((b) => b.classList.toggle('is-active', b === tab));
      buildHeroModel(heroPreviewMode);
      heroViewport?.spawnClickBurst(new THREE.Vector3(0, 0.2, 0), 0xffd166);
    });
  });

  return () => {
    revealObserver?.disconnect();
    heroViewport?.dispose();
  };
}
