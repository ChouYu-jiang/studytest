const BASE_URL = 'http://localhost:8080/api/user';

Page({
  data: {
    password: '',
    countdown: 5,
    canConfirm: false,
    countdownStarted: false,
    loading: false
  },

  onLoad() {
    this.countdownTimer = null;
    this.readyPassword = '';
  },

  onUnload() {
    this.clearTimer();
  },

  clearTimer() {
    if (this.countdownTimer) {
      clearInterval(this.countdownTimer);
      this.countdownTimer = null;
    }
  },

  resetCountdownState() {
    this.clearTimer();
    this.readyPassword = '';
    this.setData({
      countdown: 5,
      canConfirm: false,
      countdownStarted: false
    });
  },

  startCountdown() {
    this.clearTimer();
    this.readyPassword = '';
    this.setData({
      countdown: 5,
      canConfirm: false,
      countdownStarted: true
    });

    this.countdownTimer = setInterval(() => {
      const next = this.data.countdown - 1;
      if (next <= 0) {
        this.clearTimer();
        this.readyPassword = this.data.password;
        this.setData({
          countdown: 0,
          canConfirm: true,
          countdownStarted: false
        });
      } else {
        this.setData({ countdown: next });
      }
    }, 1000);
  },

  onPasswordInput(e) {
    const value = e.detail.value;
    const previousReady = this.readyPassword;
    this.setData({ password: value });

    if (!value) {
      this.resetCountdownState();
      return;
    }

    if (!this.data.countdownStarted && !this.data.canConfirm) {
      this.startCountdown();
      return;
    }

    if (this.data.canConfirm && value !== previousReady) {
      this.startCountdown();
    }
  },

  confirmDelete() {
    if (this.data.loading || !this.data.canConfirm) {
      return;
    }
    if (!this.data.password) {
      wx.showToast({ title: '请输入密码', icon: 'none' });
      return;
    }

    wx.showModal({
      title: '确认注销',
      content: '注销后所有数据将被永久删除且不可恢复，是否继续？',
      confirmColor: '#e64340',
      success: (res) => {
        if (res.confirm) {
          this.performDelete();
        }
      }
    });
  },

  performDelete() {
    const token = wx.getStorageSync('user_token');
    if (!token) {
      wx.showToast({ title: '请先登录', icon: 'none' });
      return;
    }

    this.setData({ loading: true });

    wx.request({
      url: BASE_URL + '/deleteAccount',
      method: 'POST',
      header: {
        'Authorization': token,
        'Content-Type': 'application/json'
      },
      data: {
        password: this.data.password
      },
      success: (res) => {
        this.setData({ loading: false });
        if (res.statusCode === 200 && res.data.code === 200) {
          wx.showToast({ title: '账号已注销', icon: 'success' });
          wx.removeStorageSync('user_token');
          wx.removeStorageSync('user_info');
          setTimeout(() => {
            wx.reLaunch({ url: '/pages/login/login' });
          }, 1200);
        } else {
          wx.showToast({ title: res.data.msg || '注销失败', icon: 'none' });
          if (this.data.password) {
            this.startCountdown();
          } else {
            this.resetCountdownState();
          }
        }
      },
      fail: () => {
        this.setData({ loading: false });
        wx.showToast({ title: '网络错误', icon: 'none' });
      }
    });
  }
});

