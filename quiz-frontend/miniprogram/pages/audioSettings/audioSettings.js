const audioManager = require('../../utils/audioManager');

Page({
  data: {
    settings: audioManager.getSettings(),
    tracks: audioManager.getTrackList(),
    bgmSlider: Math.round(audioManager.getSettings().bgmVolume * 100),
    sfxSlider: Math.round(audioManager.getSettings().sfxVolume * 100)
  },

  onShow() {
    this.refreshSettings();
  },

  refreshSettings() {
    const settings = audioManager.getSettings();
    this.setData({
      settings,
      bgmSlider: Math.round(settings.bgmVolume * 100),
      sfxSlider: Math.round(settings.sfxVolume * 100)
    });
  },

  toggleBgm(e) {
    audioManager.setBgmEnabled(e.detail.value);
    this.refreshSettings();
  },

  onBgmVolumeChange(e) {
    const value = (e.detail.value || 0) / 100;
    audioManager.setBgmVolume(value);
    this.setData({
      bgmSlider: e.detail.value,
      'settings.bgmVolume': value
    });
  },

  onSfxVolumeChange(e) {
    const value = (e.detail.value || 0) / 100;
    audioManager.setSfxVolume(value);
    this.setData({
      sfxSlider: e.detail.value,
      'settings.sfxVolume': value
    });
  },

  onTrackChange(e) {
    const trackId = e.detail.value;
    audioManager.switchTrack(trackId);
    this.setData({
      'settings.bgmTrack': trackId
    });
  }
});

