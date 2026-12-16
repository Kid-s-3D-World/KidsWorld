// Web Speech API read-aloud narrator + gentle Web Audio tactile chimes
import { state } from './state.js';

const LANG_LOCALES = {
  en: 'en-US',
  bn: 'bn-BD',
  es: 'es-ES',
  fr: 'fr-FR',
  ko: 'ko-KR',
  ar: 'ar-SA',
  hi: 'hi-IN',
};

let audioCtx = null;
let speakingNow = false;
const speakListeners = new Set();

function getAudioContext() {
  if (!audioCtx && typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playChime(type = 'tap') {
  if (!state.soundOn) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const playTone = (freq, startOffset, duration, gainPeak = 0.08, wave = 'sine') => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, now + startOffset);
    gain.gain.setValueAtTime(0.0001, now + startOffset);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + startOffset + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + startOffset);
    osc.stop(now + startOffset + duration + 0.02);
  };

  if (type === 'tap') {
    playTone(520, 0, 0.09, 0.05, 'triangle');
  } else if (type === 'discover') {
    playTone(523.25, 0, 0.14, 0.07, 'sine');
    playTone(659.25, 0.08, 0.18, 0.07, 'sine');
    playTone(783.99, 0.16, 0.24, 0.08, 'sine');
  } else if (type === 'correct') {
    playTone(587.33, 0, 0.12, 0.07, 'triangle');
    playTone(880, 0.1, 0.24, 0.08, 'triangle');
  } else if (type === 'wrong') {
    playTone(280, 0, 0.14, 0.06, 'sine');
    playTone(230, 0.11, 0.18, 0.05, 'sine');
  } else if (type === 'magnet') {
    playTone(390, 0, 0.08, 0.06, 'triangle');
    playTone(620, 0.05, 0.1, 0.06, 'triangle');
  }
}

export function onSpeakingChange(cb) {
  speakListeners.add(cb);
  return () => speakListeners.delete(cb);
}

function setSpeaking(val) {
  speakingNow = val;
  speakListeners.forEach((cb) => cb(val));
}

export function isSpeaking() {
  return speakingNow;
}

export function stopSpeaking() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  setSpeaking(false);
}

export function speakText(text) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text) return;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = LANG_LOCALES[state.lang] || 'en-US';
  utter.rate = state.level === 'junior' ? 0.92 : 0.98;
  utter.pitch = 1.04;
  utter.onstart = () => setSpeaking(true);
  utter.onend = () => setSpeaking(false);
  utter.onerror = () => setSpeaking(false);
  window.speechSynthesis.speak(utter);
}
