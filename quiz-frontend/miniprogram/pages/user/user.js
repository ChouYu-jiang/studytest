// pages/user/user.js

// 假设后端接口地址
const BASE_URL = 'http://localhost:8080/api/user';
const STATS_URL = 'http://localhost:8080/api/stats';
const audioManager = require('../../utils/audioManager');

Page({
    data: {
        userInfo: {
            username: '',
            nickName: '',
            avatarUrl: '',
            role: 'student', // 默认学生
            totalPoints: 0,
            // 更多信息如 age, gender, phone, address, profession 可以在编辑页面展示
        },
        hasUserInfo: false,
        userStats: null,
        statsLoaded: false,
        studySecondsRaw: 0,
        studyUnitIndex: 0,
        studyDisplay: {
          value: 0,
          unit: '秒'
        }
    },

    onShow() {
        this.loadUserInfo();
    },

    // 核心方法：从后端加载用户信息（包含积分）
    loadUserInfo() {
        const token = wx.getStorageSync('user_token');
        if (!token) {
            this.setData({
                hasUserInfo: false
            });
            console.log("用户未登录或Token不存在");
            return;
        }

        wx.request({
            url: BASE_URL + '/info',
            method: 'GET',
            header: {
                // 将 token 作为身份凭证发送给后端
                'Authorization': token 
            },
            success: (res) => {
                // 假设后端返回的数据结构包含 code: 200 和 data
                if (res.statusCode === 200 && res.data.code === 200) {
                    this.setData({ 
                        userInfo: res.data.data,
                        hasUserInfo: true
                    });
                    this.loadUserStats();
                } else {
                    wx.showToast({ title: res.data.msg || '获取信息失败', icon: 'none' });
                    this.setData({ hasUserInfo: false });
                }
            },
            fail: (err) => {
                console.error("请求失败:", err);
                wx.showToast({ title: '网络错误，请检查服务器连接', icon: 'none' });
            }
        });
    },

    loadUserStats() {
        const token = wx.getStorageSync('user_token');
        if (!token) {
            this.setData({ statsLoaded: false });
            return;
        }
        wx.request({
            url: STATS_URL + '/overview',
            method: 'GET',
            header: { 'Authorization': token },
            success: (res) => {
                if (res.statusCode === 200 && res.data.code === 200) {
                    const stats = res.data.data || {};
                    this.setData({
                        userStats: stats,
                        statsLoaded: true,
                        studySecondsRaw: stats.studySeconds || 0
                    });
                    this.updateStudyDisplay();
                }
            }
        });
    },

    updateStudyDisplay() {
        const seconds = this.data.studySecondsRaw || 0;
        const units = ['秒', '分钟', '小时'];
        const unit = units[this.data.studyUnitIndex % units.length];
        let value = seconds;
        if (unit === '分钟') {
            value = seconds / 60;
        } else if (unit === '小时') {
            value = seconds / 3600;
        }
        let displayValue = value;
        if (unit === '秒') {
            displayValue = Math.round(value);
        } else if (value >= 10) {
            displayValue = value.toFixed(1);
        } else {
            displayValue = value.toFixed(2);
        }
        this.setData({
            studyDisplay: {
                value: displayValue,
                unit
            }
        });
    },

    toggleStudyUnit() {
        this.setData({
            studyUnitIndex: (this.data.studyUnitIndex + 1) % 3
        }, () => {
            this.updateStudyDisplay();
        });
    },

    openCheckinCalendar() {
        wx.navigateTo({
            url: '/pages/checkinCalendar/checkinCalendar'
        });
    },

    // ⭐️ 修正：确保跳转路径正确，并移除不必要的参数拼接（除非 editProfile 页面确实需要）
    goToEditProfile() {
      // 假设你创建了一个新的编辑页面
      wx.navigateTo({
          url: '/pages/editProfile/editProfile?username=' + this.data.userInfo.username
      });
    },

    // 跳转到积分明细
    goToPointsDetail() {
      wx.navigateTo({
        url: '/pages/pointsDetail/pointsDetail'
      });
    },

    goToAiChat() {
      wx.navigateTo({
        url: '/pages/chat/chat'
      });
    },

    // 跳转到成就展示
    goToAchievements() {
      wx.navigateTo({
        url: '/pages/achievements/achievements'
      });
    },

    // 教师跳转到成就管理
    goToManageAchievements() {
      wx.navigateTo({
        url: '/pages/manageAchievements/manageAchievements'
      });
    },

    goToManageProducts() {
      wx.navigateTo({
        url: '/pages/manageProducts/manageProducts'
      });
    },

    // 跳转到积分商城
    goToPointsMall() {
      wx.navigateTo({
        url: '/pages/pointsMall/pointsMall'
      });
    },

    goToAudioSettings() {
      wx.navigateTo({
        url: '/pages/audioSettings/audioSettings'
      });
    },

    // 退出登录
    handleLogout() {
      wx.showModal({
          title: '提示',
          content: '确定要退出登录吗？',
          confirmColor: '#e64340',
          success: (res) => {
              if (res.confirm) {
                  // 1. 清除本地存储的身份信息
                  wx.removeStorageSync('user_token');
                  wx.removeStorageSync('user_info');
                  audioManager.stopBackgroundMusic();
                  
                  this.setData({
                      // 清空页面数据
                      userInfo: null,
                      hasUserInfo: false
                  });
                  
                  wx.showToast({ title: '已退出登录', icon: 'success' });
                  
                  // 2. 核心修改：跳转到登录页
                  wx.reLaunch({ 
                      url: '/pages/login/login' 
                  });
              }
          }
      });
    },

    goToDeleteAccount() {
      wx.navigateTo({
        url: '/pages/deleteAccount/deleteAccount'
      });
    }
});