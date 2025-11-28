// pages/continuousQuiz/continuousQuiz.js

const BASE_URL = 'http://localhost:8080/api';
const CORRECT_AUDIO = '/music/click_music/correct_answer.mp3';
const MISTAKE_AUDIO = '/music/click_music/mistake_answer.mp3';
const audioManager = require('../../utils/audioManager');

Page({
  data: {
    question: null,
    selectedAnswer: '',
    showResult: false,
    isCorrect: false,
    quizStartAt: 0
  },

  onLoad() {
    this.initAnswerAudio();
    this.checkLogin();
    this.loadQuestion();
  },

  onUnload() {
    this.destroyAnswerAudio();
  },

  checkLogin() {
    const token = wx.getStorageSync('user_token');
    if (!token) {
      wx.showModal({
        title: '未登录',
        content: '请先登录',
        showCancel: false,
        success: () => {
          wx.reLaunch({ url: '/pages/login/login' });
        }
      });
    }
  },

  // 加载随机题目（从任一难度）
  loadQuestion() {
    const token = wx.getStorageSync('user_token');
    wx.showLoading({ title: '加载题目中...' });

    wx.request({
      url: BASE_URL + '/quiz/random',
      method: 'GET',
      header: {
        'Authorization': token
      },
      success: (res) => {
        wx.hideLoading();
        if (res.statusCode === 200) {
          let question = res.data;
          // 如果返回的是数组，取第一个
          if (Array.isArray(res.data) && res.data.length > 0) {
            question = res.data[0];
          } else if (res.data && res.data.data) {
            question = res.data.data;
            if (Array.isArray(question) && question.length > 0) {
              question = question[0];
            }
          }
          
          if (question && question.id) {
            this.setData({
              question: question,
              selectedAnswer: '',
              showResult: false,
              isCorrect: false,
              quizStartAt: Date.now()
            });
          } else {
            wx.showToast({ title: '暂无题目', icon: 'none' });
            setTimeout(() => {
              wx.navigateBack();
            }, 1500);
          }
        } else {
          wx.showToast({ title: '获取题目失败', icon: 'none' });
          setTimeout(() => {
            wx.navigateBack();
          }, 1500);
        }
      },
      fail: () => {
        wx.hideLoading();
        wx.showToast({ title: '网络错误', icon: 'none' });
        setTimeout(() => {
          wx.navigateBack();
        }, 1500);
      }
    });
  },

  // 选择答案
  selectOption(e) {
    if (this.data.showResult) return;

    const selectedAnswer = e.currentTarget.dataset.option;
    const { question } = this.data;
    
    const isCorrect = selectedAnswer === question.answer;
    
    this.setData({
      selectedAnswer: selectedAnswer,
      showResult: true,
      isCorrect: isCorrect
    });
    this.playAnswerAudio(isCorrect);

    // 记录答题结果（无论对错）
    this.recordQuizResult(isCorrect);
  },

  // 记录答题结果
  recordQuizResult(isCorrect) {
    const token = wx.getStorageSync('user_token');
    
    wx.request({
      url: BASE_URL + '/points/continuous-quiz/complete',
      method: 'POST',
      header: {
        'Authorization': token,
        'Content-Type': 'application/json'
      },
      data: {
        isCorrect: isCorrect
      },
      success: (res) => {
        if (res.statusCode === 200 && res.data.code === 200) {
          const data = res.data.data;
          let message = isCorrect ? '回答正确！' : `错误！正确答案是 ${this.data.question.answer}`;
          
          // 如果连续7天，显示额外奖励
          if (res.data.reward) {
            message += `\n连续答题7天，额外获得${res.data.rewardPoints}积分！`;
          } else {
            message += `\n连续答题${data.consecutiveDays}天，继续加油！`;
          }
          
          const achievements = res.data.newAchievements || [];
          if (achievements.length) {
            this.showAchievementModal(achievements);
          }

          const duration = this.calcDuration();
          this.syncStudyTime(duration);
          wx.showModal({
            title: isCorrect ? '回答正确' : '回答错误',
            content: message,
            showCancel: false
          });
        } else {
          wx.showToast({
            title: res.data.msg || '请明天再来吧~',
            icon: 'none'
          });
        }
      },
      fail: () => {
        wx.showToast({
          title: '网络错误',
          icon: 'none'
        });
      }
    });
  },

  calcDuration() {
    if (!this.data.quizStartAt) return 0;
    const diff = Math.max(0, Date.now() - this.data.quizStartAt);
    return Math.max(1, Math.round(diff / 1000));
  },

  syncStudyTime(seconds) {
    if (!seconds || seconds <= 0) return;
    const token = wx.getStorageSync('user_token');
    if (!token) return;
    wx.request({
      url: 'http://localhost:8080/api/stats/study-time',
      method: 'POST',
      header: {
        Authorization: token,
        'Content-Type': 'application/json'
      },
      data: { seconds }
    });
  },

  // 再答一题
  nextQuestion() {
    this.loadQuestion();
  },

  // 返回
  goBack() {
    wx.navigateBack();
  },

  showAchievementModal(list) {
    const names = list.map(item => item.title).join('、');
    wx.showModal({
      title: '成就达成',
      content: `恭喜解锁：${names}`,
      showCancel: false
    });
  },

  initAnswerAudio() {
    if (this.correctAudio && this.mistakeAudio) return;
    this.correctAudio = wx.createInnerAudioContext();
    this.correctAudio.src = CORRECT_AUDIO;
    this.correctAudio.obeyMuteSwitch = false;
    this.correctAudio.volume = audioManager.getSfxVolume();

    this.mistakeAudio = wx.createInnerAudioContext();
    this.mistakeAudio.src = MISTAKE_AUDIO;
    this.mistakeAudio.obeyMuteSwitch = false;
    this.mistakeAudio.volume = audioManager.getSfxVolume();
  },

  playAnswerAudio(isCorrect) {
    const ctx = isCorrect ? this.correctAudio : this.mistakeAudio;
    if (!ctx) return;
    try {
      ctx.stop();
      ctx.volume = audioManager.getSfxVolume();
      ctx.play();
    } catch (e) {
      console.warn('播放音效失败', e);
    }
  },

  destroyAnswerAudio() {
    if (this.correctAudio) {
      this.correctAudio.stop();
      this.correctAudio.destroy();
      this.correctAudio = null;
    }
    if (this.mistakeAudio) {
      this.mistakeAudio.stop();
      this.mistakeAudio.destroy();
      this.mistakeAudio = null;
    }
  }
});

