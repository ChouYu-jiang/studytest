// pages/pointsDetail/pointsDetail.js

const BASE_URL = 'http://localhost:8080/api';

Page({
  data: {
    pointsList: [],
    totalEarn: 0,
    totalConsume: 0,
    hasEarnRecords: false,
    hasConsumeRecords: false
  },

  onLoad() {
    this.loadPointsDetail();
  },

  onShow() {
    this.loadPointsDetail();
  },

  // 加载积分明细
  loadPointsDetail() {
    const token = wx.getStorageSync('user_token');
    if (!token) {
      wx.showToast({ title: '未登录', icon: 'none' });
      setTimeout(() => {
        wx.reLaunch({ url: '/pages/login/login' });
      }, 1500);
      return;
    }

    wx.showLoading({ title: '加载中...' });

    wx.request({
      url: BASE_URL + '/points/detail',
      method: 'GET',
      header: {
        'Authorization': token
      },
      success: (res) => {
        wx.hideLoading();
        if (res.statusCode === 200 && res.data.code === 200) {
          const list = res.data.data || [];
          let totalEarn = 0;
          let totalConsume = 0;

          list.forEach(item => {
            if (item.type === 'EARN') {
              totalEarn += item.points;
            } else if (item.type === 'CONSUME') {
              totalConsume += Math.abs(item.points);
            }
            // 格式化时间
            if (item.createdAt) {
              item.createdAt = item.createdAt.replace('T', ' ').substring(0, 16);
            }
          });

          const hasEarnRecords = list.some(item => item.type === 'EARN');
          const hasConsumeRecords = list.some(item => item.type === 'CONSUME');

          this.setData({
            pointsList: list,
            totalEarn: totalEarn,
            totalConsume: totalConsume,
            hasEarnRecords,
            hasConsumeRecords
          });
        } else {
          wx.showToast({ title: res.data.msg || '加载失败', icon: 'none' });
        }
      },
      fail: () => {
        wx.hideLoading();
        wx.showToast({ title: '网络错误', icon: 'none' });
      }
    });
  },

  // 格式化时间（在wxml中使用）
  formatTime(dateStr) {
    if (!dateStr) return '';
    // 处理LocalDateTime格式：2025-11-23T22:15:50
    const dateStrFormatted = dateStr.replace('T', ' ').substring(0, 16);
    return dateStrFormatted;
  }
});

// 在wxml中使用的格式化函数
function formatDateTime(dateStr) {
  if (!dateStr) return '';
  const dateStrFormatted = dateStr.replace('T', ' ').substring(0, 16);
  return dateStrFormatted;
}
