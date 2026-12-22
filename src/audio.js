// Professional Audio Manager: BGM tracks + SFX from asset_map.json,
// autoplay-safe unlock, independent music/SFX toggles, volume sliders, and mute all.

const AUDIO_STORAGE_KEY = 'gdg_river_quest_audio_v1';

export function createAudioManager() {
  let settings = {
    musicOn: true,
    sfxOn: true,
    musicVol: 0.55,
    sfxVol: 0.75,
    muted: false,
  };
  try {
    const raw = localStorage.getItem(AUDIO_STORAGE_KEY);
    if (raw) settings = { ...settings, ...JSON.parse(raw) };
  } catch (_) {}

  let unlocked = false;
  let currentBgmId = null;
  let currentBgmEl = null;
  const cache = new Map();

  function save() {
    try { localStorage.setItem(AUDIO_STORAGE_KEY, JSON.stringify(settings)); } catch (_) {}
  }

  function getUrl(id) {
    const a = window.lib && lib.getAsset ? lib.getAsset(id) : null;
    return a && a.url ? a.url : '';
  }

  function applyBgmVolume() {
    if (!currentBgmEl) return;
    currentBgmEl.volume = (settings.muted || !settings.musicOn) ? 0 : settings.musicVol;
    if (settings.muted || !settings.musicOn) {
      if (!currentBgmEl.paused) currentBgmEl.pause();
    } else if (unlocked && currentBgmEl.paused) {
      currentBgmEl.play().catch(() => {});
    }
  }

  function unlock() {
    if (unlocked) return;
    unlocked = true;
    if (currentBgmId) {
      const id = currentBgmId;
      currentBgmId = null;
      playMusic(id);
    }
  }

  const onGesture = () => unlock();
  window.addEventListener('pointerdown', onGesture, { passive: true });
  window.addEventListener('keydown', onGesture, { passive: true });

  function playMusic(id, loop = true) {
    if (currentBgmId === id && currentBgmEl) {
      applyBgmVolume();
      return;
    }
    if (currentBgmEl) {
      currentBgmEl.pause();
      currentBgmEl.currentTime = 0;
      currentBgmEl = null;
    }
    currentBgmId = id;
    const url = getUrl(id);
    if (!url) return;

    let el = cache.get(id);
    if (!el) {
      el = new Audio(url);
      el.preload = 'auto';
      el.crossOrigin = 'anonymous';
      cache.set(id, el);
    }
    el.loop = loop;
    currentBgmEl = el;
    applyBgmVolume();
    if (unlocked && !settings.muted && settings.musicOn) {
      el.play().catch(() => {});
    }
  }

  function playSfx(id) {
    if (!unlocked || settings.muted || !settings.sfxOn || settings.sfxVol <= 0) return;
    const url = getUrl(id);
    if (!url) return;
    try {
      const el = new Audio(url);
      el.crossOrigin = 'anonymous';
      el.volume = settings.sfxVol;
      el.play().catch(() => {});
    } catch (_) {}
  }

  return {
    getSettings: () => ({ ...settings }),
    setMusicOn(v) { settings.musicOn = Boolean(v); save(); applyBgmVolume(); },
    setSfxOn(v) { settings.sfxOn = Boolean(v); save(); },
    setMusicVol(v) { settings.musicVol = Math.max(0, Math.min(1, Number(v))); save(); applyBgmVolume(); },
    setSfxVol(v) { settings.sfxVol = Math.max(0, Math.min(1, Number(v))); save(); },
    toggleMute() { settings.muted = !settings.muted; save(); applyBgmVolume(); return settings.muted; },
    unlock,
    playMusic,
    playSfx,
    destroy() {
      window.removeEventListener('pointerdown', onGesture);
      window.removeEventListener('keydown', onGesture);
      if (currentBgmEl) currentBgmEl.pause();
    },
  };
}
