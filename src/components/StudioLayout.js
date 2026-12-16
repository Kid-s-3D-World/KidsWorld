// Shared Zero-Overlap 3D Studio Shell + Reusable Fact Card & Quiz Challenge Renderer
import { setRoute, awardQuizStar } from '../core/state.js';
import { t } from '../data/i18n.js';
import { playChime, speakText, stopSpeaking, isSpeaking, onSpeakingChange } from '../core/speech.js';

export function createStudioShell(container, config) {
  const {
    worldTitle,
    themeClass,
    modes = [], // [{ id, label, isQuiz }]
    activeMode,
    onModeChange,
    onZoomIn,
    onZoomOut,
    onReset,
    onTogglePause,
    onToggleLabels,
    showPause = true,
    showLabels = true,
    initialPrompt = '',
  } = config;

  const shell = document.createElement('section');
  shell.className = 'studio-shell';
  shell.innerHTML = `
    <div class="studio-topbar">
      <div class="studio-title-group">
        <button type="button" class="back-btn" id="studio-back-btn">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
          <span>${t('backHome')}</span>
        </button>
        <h1 class="studio-world-name">${worldTitle}</h1>
      </div>

      <div class="mode-tabs" role="tablist" aria-label="Lesson modes">
        ${modes
          .map(
            (m) => `
          <button type="button" role="tab" aria-selected="${m.id === activeMode}" class="mode-tab ${m.isQuiz ? 'is-quiz' : ''} ${m.id === activeMode ? 'is-active' : ''}" data-mode-id="${m.id}">
            ${m.isQuiz ? `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 22 12 18.56 5.82 22 7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>` : ''}
            <span>${m.label}</span>
          </button>`
          )
          .join('')}
      </div>

      <div class="studio-topbar-actions"></div>
    </div>

    <div class="studio-main" id="studio-main">
      <div class="studio-stage ${themeClass}" id="studio-stage">
        <div class="stage-canvas-mount" id="stage-canvas-mount"></div>
        <div class="stage-labels-layer" id="stage-labels-layer"></div>

        <div class="stage-prompt-pill" id="stage-prompt-pill" ${initialPrompt ? '' : 'style="display:none"'}>
          <span>${initialPrompt}</span>
        </div>

        <div class="stage-camera-tools">
          <button type="button" class="cam-tool-btn" id="cam-zoom-in" title="Zoom in" aria-label="Zoom in">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 5v14M5 12h14"/></svg>
          </button>
          <button type="button" class="cam-tool-btn" id="cam-zoom-out" title="Zoom out" aria-label="Zoom out">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14"/></svg>
          </button>
          ${
            showPause
              ? `<button type="button" class="cam-tool-btn" id="cam-pause-btn" title="${t('pause')}">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>
                  <span class="cam-pause-label">${t('pause')}</span>
                </button>`
              : ''
          }
          ${
            showLabels
              ? `<button type="button" class="cam-tool-btn is-active" id="cam-labels-btn" title="${t('labels')}">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><circle cx="7" cy="7" r="1.5" fill="currentColor"/></svg>
                  <span>${t('labels')}</span>
                </button>`
              : ''
          }
          <button type="button" class="cam-tool-btn" id="cam-reset-btn" title="${t('resetView')}">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>
            <span>${t('resetView')}</span>
          </button>
        </div>

        <div class="stage-bottom-dock" id="stage-bottom-dock"></div>
      </div>

      <aside class="studio-drawer" id="studio-drawer" aria-label="Information and interactive controls">
        <div class="drawer-scroll" id="drawer-scroll"></div>
      </aside>
    </div>
  `;

  container.appendChild(shell);

  shell.querySelector('#studio-back-btn').addEventListener('click', () => {
    stopSpeaking();
    playChime('tap');
    setRoute('home');
  });

  shell.querySelectorAll('[data-mode-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      stopSpeaking();
      playChime('tap');
      const id = btn.dataset.modeId;
      shell.querySelectorAll('[data-mode-id]').forEach((b) => {
        const active = b.dataset.modeId === id;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      onModeChange?.(id);
    });
  });

  shell.querySelector('#cam-zoom-in').addEventListener('click', () => {
    playChime('tap');
    onZoomIn?.();
  });
  shell.querySelector('#cam-zoom-out').addEventListener('click', () => {
    playChime('tap');
    onZoomOut?.();
  });
  shell.querySelector('#cam-reset-btn').addEventListener('click', () => {
    playChime('tap');
    onReset?.();
  });

  const pauseBtn = shell.querySelector('#cam-pause-btn');
  if (pauseBtn) {
    pauseBtn.addEventListener('click', () => {
      playChime('tap');
      const paused = onTogglePause?.();
      pauseBtn.classList.toggle('is-active', !!paused);
      pauseBtn.querySelector('.cam-pause-label').textContent = paused ? t('play') : t('pause');
    });
  }

  const labelsBtn = shell.querySelector('#cam-labels-btn');
  if (labelsBtn) {
    labelsBtn.addEventListener('click', () => {
      playChime('tap');
      const showing = onToggleLabels?.();
      labelsBtn.classList.toggle('is-active', !!showing);
    });
  }

  return {
    shell,
    canvasMount: shell.querySelector('#stage-canvas-mount'),
    labelsLayer: shell.querySelector('#stage-labels-layer'),
    bottomDock: shell.querySelector('#stage-bottom-dock'),
    drawerContent: shell.querySelector('#drawer-scroll'),
    setPrompt(text) {
      const pill = shell.querySelector('#stage-prompt-pill');
      if (!text) {
        pill.style.display = 'none';
      } else {
        pill.style.display = 'inline-flex';
        pill.innerHTML = `<span>${text}</span>`;
      }
    },
    setActiveModeUI(modeId) {
      shell.querySelectorAll('[data-mode-id]').forEach((b) => {
        const active = b.dataset.modeId === modeId;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
    },
  };
}

// Helper to render a clean, age-friendly Inspector Drawer card with Read Aloud button
export function renderInspectorCard(drawerEl, opts) {
  const { eyebrow, title, subtitle, stats = [], facts = [], speechText, extraHTML = '' } = opts;

  drawerEl.innerHTML = `
    <div class="drawer-header">
      <div>
        <div class="drawer-eyebrow">${eyebrow}</div>
        <h2 class="drawer-title">${title}</h2>
        ${subtitle ? `<p class="drawer-subtitle">${subtitle}</p>` : ''}
      </div>
      ${
        speechText
          ? `<button type="button" class="speak-btn ${isSpeaking() ? 'is-speaking' : ''}" id="drawer-speak-btn">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
              <span>${isSpeaking() ? t('stopReading') : t('readAloud')}</span>
            </button>`
          : ''
      }
    </div>

    ${
      stats.length > 0
        ? `<div class="stats-grid">
            ${stats
              .map(
                (st) => `
              <div class="stat-tile">
                <div class="stat-label">${st.label}</div>
                <div class="stat-value">${st.value}</div>
              </div>`
              )
              .join('')}
          </div>`
        : ''
    }

    ${
      facts.length > 0
        ? `<ul class="facts-list">
            ${facts
              .map(
                (f, idx) => `
              <li class="fact-item">
                <span class="fact-bullet">${idx + 1}</span>
                <span>${f}</span>
              </li>`
              )
              .join('')}
          </ul>`
        : ''
    }

    ${extraHTML}
  `;

  const speakBtn = drawerEl.querySelector('#drawer-speak-btn');
  if (speakBtn && speechText) {
    speakBtn.addEventListener('click', () => {
      if (isSpeaking()) {
        stopSpeaking();
      } else {
        speakText(speechText);
      }
    });
    const unsub = onSpeakingChange((speaking) => {
      if (!document.body.contains(speakBtn)) {
        unsub();
        return;
      }
      speakBtn.classList.toggle('is-speaking', speaking);
      speakBtn.querySelector('span').textContent = speaking ? t('stopReading') : t('readAloud');
    });
  }
}

// Reusable Interactive Quiz Challenge rendered cleanly inside the docked drawer
export function renderQuizDrawer(drawerEl, questions, onCorrectHighlight) {
  let index = 0;
  let score = 0;
  let answered = false;

  function draw() {
    const q = questions[index];
    drawerEl.innerHTML = `
      <div class="quiz-card">
        <div class="quiz-score-row">
          <span>Question ${index + 1} of ${questions.length}</span>
          <span>★ Score: ${score}</span>
        </div>

        <div class="drawer-header">
          <div class="quiz-question">${q.question}</div>
          <button type="button" class="speak-btn" id="quiz-speak-btn" title="${t('readAloud')}">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>
          </button>
        </div>

        <div class="quiz-options">
          ${q.options
            .map(
              (opt, idx) =>
                `<button type="button" class="quiz-option-btn" data-opt-idx="${idx}">${opt}</button>`
            )
            .join('')}
        </div>

        <div id="quiz-feedback-slot"></div>
      </div>
    `;

    drawerEl.querySelector('#quiz-speak-btn').addEventListener('click', () => {
      speakText(q.question);
    });

    drawerEl.querySelectorAll('[data-opt-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (answered) return;
        const chosen = Number(btn.dataset.optIdx);
        const slot = drawerEl.querySelector('#quiz-feedback-slot');

        if (chosen === q.answerIndex) {
          answered = true;
          score += 1;
          btn.classList.add('is-correct');
          playChime('correct');
          awardQuizStar(2);
          onCorrectHighlight?.(q.highlightId);
          slot.innerHTML = `
            <div class="quiz-feedback correct">
              ${t('greatJob')} ${q.explain || ''}
            </div>
            <button type="button" class="btn-primary" id="quiz-next-btn" style="margin-top:10px;width:100%;">
              ${index < questions.length - 1 ? t('nextQuestion') : 'Play Again'}
            </button>
          `;
          drawerEl.querySelector('#quiz-next-btn').addEventListener('click', () => {
            playChime('tap');
            answered = false;
            index = (index + 1) % questions.length;
            if (index === 0) score = 0;
            draw();
          });
        } else {
          btn.classList.add('is-wrong');
          btn.disabled = true;
          playChime('wrong');
          slot.innerHTML = `<div class="quiz-feedback wrong">${t('tryAgain')} ${q.hint ? `Hint: ${q.hint}` : ''}</div>`;
        }
      });
    });
  }

  draw();
}
