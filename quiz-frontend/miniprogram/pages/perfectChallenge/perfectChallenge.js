// pages/perfectChallenge/perfectChallenge.js

const BASE_URL = 'http://localhost:8080/api';
const CORRECT_AUDIO = '/music/click_music/correct_answer.mp3';
const MISTAKE_AUDIO = '/music/click_music/mistake_answer.mp3';
const audioManager = require('../../utils/audioManager');

Page({
  data: {
    questions: [],
    currentQuestionIndex: 0,
    userAnswers: [],
    showResult: false,
    allCorrect: false,
    correctCount: 0,
    totalCount: 0,
    quizStartAt: 0
  },

  onLoad() {
    this.initAnswerAudio();
    this.checkLogin();
    this.loadQuestions();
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

  // 加载3道随机题目
  loadQuestions() {
    const token = wx.getStorageSync('user_token');
    wx.showLoading({ title: '加载题目中...' });

    wx.request({
      url: BASE_URL + '/quiz/random?count=3',
      method: 'GET',
      header: {
        'Authorization': token
      },
      success: (res) => {
        wx.hideLoading();
        if (res.statusCode === 200) {
          let questions = res.data;
          // 处理返回数据
          if (res.data && res.data.data && Array.isArray(res.data.data)) {
            questions = res.data.data;
          } else if (Array.isArray(res.data)) {
            questions = res.data;
          } else if (res.data && !Array.isArray(res.data) && res.data.id) {
            // 如果返回单个题目，转为数组
            questions = [res.data];
          }
          
          if (Array.isArray(questions) && questions.length > 0) {
            this.setData({
              questions: questions,
              currentQuestionIndex: 0,
              userAnswers: [],
              showResult: false,
              allCorrect: false,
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
    const { questions, currentQuestionIndex, userAnswers } = this.data;
    const currentQuestion = questions[currentQuestionIndex];
    
    const isCorrect = selectedAnswer === currentQuestion.answer;
    const newUserAnswers = [...userAnswers, {
      questionId: currentQuestion.id,
      selectedOption: selectedAnswer,
      isCorrect: isCorrect
    }];
    
    this.setData({
      userAnswers: newUserAnswers
    });

    wx.showToast({
      title: isCorrect ? '回答正确！' : `错误！正确答案是 ${currentQuestion.answer}`,
      icon: isCorrect ? 'success' : 'none',
      duration: 1500
    });
    this.playAnswerAudio(isCorrect);

    setTimeout(() => {
      const nextIndex = currentQuestionIndex + 1;
      if (nextIndex < questions.length) {
        this.setData({
          currentQuestionIndex: nextIndex
        });
      } else {
        this.checkResult();
      }
    }, 1500);
  },

  // 检查结果
  checkResult() {
    const { userAnswers, questions } = this.data;
    const allCorrect = userAnswers.length === questions.length && 
                       userAnswers.every(answer => answer.isCorrect);
    const correctCount = userAnswers.filter(answer => answer.isCorrect).length;
    
    this.setData({
      showResult: true,
      allCorrect: allCorrect,
      correctCount: correctCount,
      totalCount: questions.length
    });
    const duration = this.calcDuration();
    this.syncStudyTime(duration);
    this.setData({ quizStartAt: 0 });

    // 如果全对，获得积分
    if (allCorrect) {
      this.earnPoints();
    } else {
      wx.showModal({
        title: '挑战失败',
        content: `您答对了 ${userAnswers.filter(a => a.isCorrect).length} / ${questions.length} 题，继续加油！`,
        showCancel: false
      });
    }
  },

  // 获得积分
  earnPoints() {
    const token = wx.getStorageSync('user_token');
    
    wx.request({
      url: BASE_URL + '/points/earn',
      method: 'POST',
      header: {
        'Authorization': token,
        'Content-Type': 'application/json'
      },
      data: {
        activityType: 'PERFECT_SCORE',
        points: 10,
        description: '全对挑战'
      },
      success: (res) => {
        if (res.statusCode === 200 && res.data.code === 200) {
          const achievements = res.data.newAchievements || [];
          if (achievements.length) {
            this.showAchievementModal(achievements);
          }
          wx.showModal({
            title: '挑战成功！',
            content: '恭喜全对！获得10积分！',
            showCancel: false,
            success: () => {
              this.goBack();
            }
          });
        }
      }
    });
  },

  // 再挑战一次
  retry() {
    this.loadQuestions();
  },

  // 返回
  goBack() {
    wx.navigateBack();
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


