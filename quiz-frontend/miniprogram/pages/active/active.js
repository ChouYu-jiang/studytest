// pages/active/active.js

const BASE_URL = 'http://localhost:8080/api';

Page({
  data: {
    activities: [
      {
        id: 1,
        title: '每日签到',
        desc: '每天登录即可获得积分奖励',
        icon: '📅',
        status: '❌',
        points: 5,
        type: 'DAILY_CHECKIN',
        hasCompleted: false
      },
      {
        id: 2,
        title: '连续答题',
        desc: '连续答题7天可获得额外奖励',
        icon: '🔥',
        status: '进行中',
        points: 20,
        type: 'CONTINUOUS_QUIZ',
        hasCompleted: false,
        consecutiveDays: 0
      },
      {
        id: 3,
        title: '全对挑战',
        desc: '答题全对可获得双倍积分',
        icon: '⭐',
        status: '进行中',
        points: 10,
        type: 'PERFECT_SCORE',
        hasCompleted: false
      }
    ],
    userInfo: null,
    checkinStats: {
      continuousCheckinDays: 0,
      totalCheckinDays: 0
    }
  },

  onLoad() {
    this.loadUserInfo();
    this.loadActivityStatus();
  },

  onShow() {
    this.loadUserInfo();
    this.loadActivityStatus();
  },

  loadUserInfo() {
    const token = wx.getStorageSync('user_token');
    if (token) {
      const userInfo = wx.getStorageSync('user_info');
      this.setData({
        userInfo: userInfo
      });
      // 从后端获取最新积分
      this.refreshUserPoints();
    }
  },

  // 刷新用户积分
  refreshUserPoints() {
    const token = wx.getStorageSync('user_token');
    if (!token) return;

    wx.request({
      url: BASE_URL + '/user/info',
      method: 'GET',
      header: { 'Authorization': token },
      success: (res) => {
        if (res.statusCode === 200 && res.data.code === 200) {
          this.setData({ userInfo: res.data.data });
          wx.setStorageSync('user_info', res.data.data);
        }
      }
    });
  },

  // 加载活动状态
  loadActivityStatus() {
    const token = wx.getStorageSync('user_token');
    if (!token) return;

    wx.request({
      url: BASE_URL + '/points/activity/status',
      method: 'GET',
      header: { 'Authorization': token },
      success: (res) => {
        if (res.statusCode === 200 && res.data.code === 200) {
          const status = res.data.data;
          const activities = this.data.activities.map(activity => {
            if (activity.type === 'DAILY_CHECKIN') {
              return {
                ...activity,
                status: status.hasCheckedIn ? '✅' : '❌',
                hasCompleted: status.hasCheckedIn
              };
            } else if (activity.type === 'CONTINUOUS_QUIZ') {
              return {
                ...activity,
                status: status.hasQuizzed ? '今日已答题' : '进行中',
                hasCompleted: status.hasQuizzed,
                consecutiveDays: status.consecutiveDays || 0,
                desc: `连续答题${status.consecutiveDays || 0}天，连续7天可获得20积分`
              };
            }
            return activity;
          });
          this.setData({ 
            activities,
            checkinStats: {
              continuousCheckinDays: status.continuousCheckinDays || 0,
              totalCheckinDays: status.totalCheckinDays || 0
            }
          });
        }
      }
    });
  },

  // 跳转到登录页
  goToLogin() {
    wx.navigateTo({
      url: '/pages/login/login'
    });
  },

  // 参与活动
  joinActivity(e) {
    const activity = e.currentTarget.dataset.activity;
    const token = wx.getStorageSync('user_token');
    
    if (!token) {
      wx.showToast({ title: '请先登录', icon: 'none' });
      setTimeout(() => {
        this.goToLogin();
      }, 1500);
      return;
    }

    // 根据活动类型跳转到不同页面
    if (activity.type === 'DAILY_CHECKIN') {
      // 检查是否已签到
      if (activity.hasCompleted) {
        wx.showToast({ title: '今天已经签到过了', icon: 'none' });
        return;
      }
      // 每日签到直接获得积分
      this.earnPoints(activity);
    } else if (activity.type === 'CONTINUOUS_QUIZ') {
      // 检查是否已答题
      if (activity.hasCompleted) {
        wx.showToast({ title: '今天已经答过题了', icon: 'none' });
        return;
      }
      // 连续答题：跳转到答题页面
      wx.navigateTo({
        url: '/pages/continuousQuiz/continuousQuiz'
      });
    } else if (activity.type === 'PERFECT_SCORE') {
      // 全对挑战：跳转到挑战页面
      wx.navigateTo({
        url: '/pages/perfectChallenge/perfectChallenge'
      });
    }
  },

  // 获得积分（用于每日签到）
  earnPoints(activity) {
    const token = wx.getStorageSync('user_token');
    wx.showLoading({ title: '参与中...' });

    wx.request({
      url: BASE_URL + '/points/earn',
      method: 'POST',
      header: {
        'Authorization': token,
        'Content-Type': 'application/json'
      },
      data: {
        activityType: activity.type,
        points: activity.points,
        description: activity.title
      },
      success: (res) => {
        wx.hideLoading();
        if (res.statusCode === 200 && res.data.code === 200) {
          wx.showToast({ 
            title: `获得${activity.points}积分！`, 
            icon: 'success',
            duration: 2000
          });
          const achievements = res.data.newAchievements || [];
          if (achievements.length) {
            this.showAchievementModal(achievements);
          }
          // 刷新用户积分和活动状态
          this.refreshUserPoints();
          this.loadActivityStatus();
        } else {
          wx.showToast({ 
            title: res.data.msg || '请明天再来吧~', 
            icon: 'none' 
          });
        }
      },
      fail: () => {
        wx.hideLoading();
        wx.showToast({ title: '网络错误', icon: 'none' });
      }
    });
  },

  showAchievementModal(list) {
    const names = list.map(item => item.title).join('、');
    wx.showModal({
      title: '成就达成',
      content: `恭喜解锁：${names}`,
      showCancel: false
    });
  }
});

