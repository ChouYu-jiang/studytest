// pages/login/login.js
const audioManager = require('../../utils/audioManager');

Page({
  data: {
    role: 'student', // 默认身份
    username: '',
    password: ''
  },

  // 切换身份
  switchRole(e) {
    this.setData({
      role: e.currentTarget.dataset.role
    });
  },

  // 输入框绑定
  onInput(e) {
    const field = e.currentTarget.dataset.field;
    this.setData({
      [field]: e.detail.value
    });
  },

  // 校验输入
  validate() {
    if (!this.data.username || !this.data.password) {
      wx.showToast({ title: '账号和密码不能为空', icon: 'none' });
      return false;
    }
    return true;
  },

  // 处理登录
  handleLogin() {
    if (!this.validate()) return;

    wx.showLoading({ title: '登录中...' });

    wx.request({
      url: 'http://localhost:8080/api/user/login', // 替换你的IP
      method: 'POST',
      data: {
        username: this.data.username,
        password: this.data.password,
        role: this.data.role
      },
      success: (res) => {
        wx.hideLoading();
        if (res.data.code === 200) {
          // 保存信息
          wx.setStorageSync('user_token', res.data.token);
          wx.setStorageSync('user_info', res.data.user);
          
          wx.showToast({ title: '登录成功', icon: 'success' });
          audioManager.playBackgroundMusic();
          
          // 跳转到活动页
          setTimeout(() => {
            wx.switchTab({ url: '/pages/active/active' });
          }, 1000);
        } else {
          wx.showModal({ title: '登录失败', content: res.data.msg, showCancel: false });
        }
      },
      fail: () => {
        wx.hideLoading();
        wx.showToast({ title: '网络连接失败', icon: 'none' });
      }
    });
  },

  // 跳转到注册页面
  handleRegister() {
    wx.navigateTo({
      url: '/pages/register/register'
    });
  },

  // 页面加载时，如果有传递的username参数，自动填充
  onLoad(options) {
    if (options.username) {
      this.setData({
        username: decodeURIComponent(options.username)
      });
    }
  }
});