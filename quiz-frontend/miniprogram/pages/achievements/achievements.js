const BASE_URL = 'http://localhost:8080/api';

Page({
  data: {
    achievements: []
  },

  onShow() {
    this.loadAchievements();
  },

  loadAchievements() {
    const token = wx.getStorageSync('user_token');
    if (!token) {
      wx.showToast({ title: '未登录', icon: 'none' });
      setTimeout(() => {
        wx.reLaunch({ url: '/pages/login/login' });
      }, 1500);
      return;
    }

    wx.request({
      url: BASE_URL + '/achievements/user',
      method: 'GET',
      header: { 'Authorization': token },
      success: (res) => {
        if (res.statusCode === 200 && res.data.code === 200) {
          this.setData({ achievements: res.data.data || [] });
        } else {
          wx.showToast({ title: res.data.msg || '加载失败', icon: 'none' });
        }
      },
      fail: () => {
        wx.showToast({ title: '网络错误', icon: 'none' });
      }
    });
  }
});

