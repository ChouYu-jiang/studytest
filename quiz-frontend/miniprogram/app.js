// app.js
const audioManager = require('./utils/audioManager');

App({
  globalData: {},
  onLaunch() {
    // ⭐️ 登录逻辑不再放在这里，而是放在 login/login.js 页面
    
    // 检查是否有 token，如果没有，确保用户被重定向到 login 页面
    const token = wx.getStorageSync('user_token');
    
    if (!token) {
        // 确保启动时用户进入的是 login 页面
        // 如果 app.json 中 login 页面已经是第一页，这步可以省略，但加上更保险
        const pages = getCurrentPages();
        if (pages.length === 0 || pages[0].route !== 'pages/login/login') {
            // wx.reLaunch 可以强制跳转
            wx.reLaunch({
              url: '/pages/login/login'
            });
        }
    }
    
    // 其他日志初始化不变
    const logs = wx.getStorageSync('logs') || []
    logs.unshift(Date.now())
    wx.setStorageSync('logs', logs)

        if (token) {
          const settings = audioManager.getSettings();
          if (settings.bgmEnabled) {
            audioManager.playBackgroundMusic();
          }
        }
  },
})