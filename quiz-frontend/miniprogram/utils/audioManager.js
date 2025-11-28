const STORAGE_KEY = 'audio_settings';

const DEFAULT_SETTINGS = {
  bgmEnabled: true,
  bgmVolume: 0.6,
  sfxVolume: 1,
  bgmTrack: 'summer'
};

const BACKGROUND_TRACKS = [
  {
    id: 'summer',
    name: '夏日律动',
    desc: '90rang - Summer',
    src: '/music/background_music/90rang- Summer.mp3'
  },
  {
    id: 'dreamworld',
    name: '梦境星河',
    desc: 'Dreamworld',
    src: '/music/background_music/Dreamworld.mp3'
  }
];

const TRACK_MAP = BACKGROUND_TRACKS.reduce((acc, item) => {
  acc[item.id] = item;
  return acc;
}, {});

let bgmContext = null;

function loadSettings() {
  const cached = wx.getStorageSync(STORAGE_KEY) || {};
  return { ...DEFAULT_SETTINGS, ...cached };
}

function persist(settings) {
  wx.setStorageSync(STORAGE_KEY, settings);
}

function ensureBgmContext() {
  if (!bgmContext) {
    bgmContext = wx.createInnerAudioContext();
    bgmContext.autoplay = false;
    bgmContext.loop = true;
    bgmContext.obeyMuteSwitch = false;
    bgmContext.volume = DEFAULT_SETTINGS.bgmVolume;
  }
  return bgmContext;
}

function playBackgroundMusic(trackId, forceRestart = false) {
  const settings = loadSettings();
  if (!settings.bgmEnabled) {
    stopBackgroundMusic();
    return;
  }
  const track = TRACK_MAP[trackId] || TRACK_MAP[settings.bgmTrack] || BACKGROUND_TRACKS[0];
  const ctx = ensureBgmContext();
  if (ctx.src !== track.src || forceRestart) {
    ctx.stop();
    ctx.src = track.src;
  }
  ctx.volume = settings.bgmVolume;
  ctx.play();
}

function stopBackgroundMusic() {
  if (bgmContext) {
    bgmContext.stop();
  }
}

function setBgmEnabled(enabled) {
  const settings = loadSettings();
  settings.bgmEnabled = enabled;
  persist(settings);
  if (enabled) {
    playBackgroundMusic(settings.bgmTrack, true);
  } else {
    stopBackgroundMusic();
  }
}

function setBgmVolume(volume) {
  const safeVolume = Math.max(0, Math.min(1, volume));
  const settings = loadSettings();
  settings.bgmVolume = safeVolume;
  persist(settings);
  if (settings.bgmEnabled) {
    const ctx = ensureBgmContext();
    ctx.volume = safeVolume;
    if (ctx.paused) {
      ctx.play();
    }
  }
}

function setSfxVolume(volume) {
  const safeVolume = Math.max(0, Math.min(1, volume));
  const settings = loadSettings();
  settings.sfxVolume = safeVolume;
  persist(settings);
}

function switchTrack(trackId) {
  if (!TRACK_MAP[trackId]) return;
  const settings = loadSettings();
  settings.bgmTrack = trackId;
  persist(settings);
  if (settings.bgmEnabled) {
    playBackgroundMusic(trackId, true);
  }
}

function getSettings() {
  return loadSettings();
}

function getTrackList() {
  return BACKGROUND_TRACKS;
}

function getSfxVolume() {
  return loadSettings().sfxVolume;
}

module.exports = {
  getSettings,
  getTrackList,
  getSfxVolume,
  playBackgroundMusic,
  stopBackgroundMusic,
  setBgmEnabled,
  setBgmVolume,
  setSfxVolume,
  switchTrack
};

