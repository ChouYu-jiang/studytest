// pages/quiz/quiz.js

const BASE_URL = 'http://localhost:8080/api';
const CORRECT_AUDIO = '/music/click_music/correct_answer.mp3';
const MISTAKE_AUDIO = '/music/click_music/mistake_answer.mp3';
const audioManager = require('../../utils/audioManager');

Page({
  data: {
    // 难度选择页面状态
    showDifficultySelect: true,
    // 答题页面状态
    difficulty: '', // '简单', '一般', '困难', '地狱'
    questions: [],
    currentQuestionIndex: 0,
    score: 0,
    userAnswers: [],
    correctCount: 0,
    userRole: 'student', // 用户角色
    progressPercent: 0,
    progressFillWidth: '0%',
    quizStartAt: 0
  },

  onLoad() {
    this.initAnswerAudio();
    this.checkLogin();
    this.loadUserRole();
  },

  onUnload() {
    this.destroyAnswerAudio();
  },

  onShow() {
    // 每次显示时重置状态
    this.setData({
      showDifficultySelect: true,
      questions: [],
      currentQuestionIndex: 0,
      score: 0,
      userAnswers: [],
      correctCount: 0,
      progressPercent: 0,
      progressFillWidth: '0%'
    });
  },

  // 检查登录状态
  checkLogin() {
    const token = wx.getStorageSync('user_token');
    if (!token) {
      wx.showModal({
        title: '未登录',
        content: '请先登录以开始答题。',
        showCancel: false,
        success: () => {
          wx.reLaunch({ url: '/pages/login/login' });
        }
      });
    }
  },
  
  // 加载用户角色
  loadUserRole() {
    const userInfo = wx.getStorageSync('user_info');
    if (userInfo && userInfo.role) {
      this.setData({
        userRole: userInfo.role
      });
    }
  },

  // 选择难度
  selectDifficulty(e) {
    const difficulty = e.currentTarget.dataset.difficulty;
    this.setData({
      difficulty: difficulty,
      showDifficultySelect: false
    });
    this.fetchQuizData(difficulty);
  },

  // 返回难度选择
  backToDifficultySelect() {
    this.setData({
      showDifficultySelect: true,
      questions: [],
      currentQuestionIndex: 0,
      score: 0,
      userAnswers: [],
      correctCount: 0,
      progressPercent: 0,
      difficulty: '',
      quizStartAt: 0,
      progressFillWidth: '0%'
    });
  },

  // 获取题目
  fetchQuizData(difficulty) {
    const token = wx.getStorageSync('user_token'); 
    
    if (!token) {
        wx.showModal({
          title: '未登录',
          content: '请先登录以开始答题。',
          showCancel: false,
          success: () => {
             wx.reLaunch({ url: '/pages/login/login' });
          }
        });
        return; 
    }

    wx.showLoading({ title: '加载题目中...' });
    
    wx.request({
      url: BASE_URL + '/quiz/start',
      method: 'GET',
      header: {
          'Authorization': token 
      },
      data: {
        difficulty: difficulty
      },
      success: (res) => {
        wx.hideLoading();
        if (res.statusCode === 200) {
            let questionList = res.data;
          if (res.data && res.data.data && Array.isArray(res.data.data)) {
                questionList = res.data.data;
            }
            
            if (Array.isArray(questionList) && questionList.length > 0) {
                const percent = this.calcProgressPercent(0, questionList.length);
                this.setData({
              questions: questionList,
              currentQuestionIndex: 0,
              score: 0,
              userAnswers: [],
              progressPercent: percent,
              progressFillWidth: `${percent}%`,
              quizStartAt: Date.now()
                });
            } else {
            wx.showToast({ title: '该难度暂无题目，请联系管理员添加', icon: 'none' });
            this.backToDifficultySelect();
            }
        } else {
            wx.showToast({ title: `获取题目失败: ${res.statusCode}`, icon: 'none' });
          this.backToDifficultySelect();
        }
      },
      fail: (err) => {
        wx.hideLoading();
        console.error("请求题目失败:", err);
        wx.showToast({ title: '连接服务器失败，请检查后端', icon: 'none', duration: 3000 });
        this.backToDifficultySelect();
      }
    });
  },

  // 选择答案
  selectOption(e) {
    const selectedAnswer = e.currentTarget.dataset.option;
    const { questions, currentQuestionIndex, userAnswers, score } = this.data;
    const currentQuestion = questions[currentQuestionIndex];
    
    if (!currentQuestion || userAnswers.length > currentQuestionIndex) {
        return;
    }

    let isCorrect = false;
    let newScore = score;
    let toastTitle = '';

    if (selectedAnswer === currentQuestion.answer) {
      isCorrect = true;
      newScore += 10;
      toastTitle = '回答正确！';
    } else {
      toastTitle = `错误！正确答案是 ${currentQuestion.answer}`;
    }

    const newUserAnswers = [...userAnswers, {
      questionId: currentQuestion.id,
      selectedOption: selectedAnswer,
      isCorrect: isCorrect,
    }];
    
    const correctCount = newUserAnswers.filter(item => item.isCorrect).length;
    
    this.setData({
        userAnswers: newUserAnswers,
        score: newScore,
        correctCount: correctCount
    });

    wx.showToast({
      title: toastTitle,
      icon: isCorrect ? 'success' : 'none',
      duration: isCorrect ? 1000 : 2000
    });
    this.playAnswerAudio(isCorrect);

    setTimeout(() => {
      const nextIndex = currentQuestionIndex + 1;
      
      if (nextIndex < questions.length) {
        const percent = this.calcProgressPercent(nextIndex, questions.length);
        this.setData({
          currentQuestionIndex: nextIndex,
          progressPercent: percent,
          progressFillWidth: `${percent}%`
        });
      } else {
        this.showResult();
      }
    }, 1200);
  },
  
  // 显示结果
  showResult(manualStop = false) {
    const { score, questions, userAnswers } = this.data;
    const answeredCount = userAnswers.length;
    const totalQuestions = manualStop ? answeredCount : questions.length;
    const correctCount = userAnswers.filter(item => item.isCorrect).length;

    if (totalQuestions === 0) {
      wx.showToast({ title: '还没有作答任何题目', icon: 'none' });
      return;
    }

    const handleResultModal = (extraMsg = '') => {
      const baseText = manualStop
        ? `本次共作答 ${answeredCount} 题，正确 ${correctCount} 题。`
        : `本次得分：${score} 分，总共 ${totalQuestions} 题。${score >= totalQuestions * 10 ? '\n恭喜全对！' : ''}`;

      wx.showModal({
        title: '答题结束',
        content: `${baseText}${extraMsg}`,
        showCancel: false,
        confirmText: '返回',
        success: () => {
          this.backToDifficultySelect();
        }
      });
    };
    
    this.setData({ progressPercent: 100, progressFillWidth: '100%' });
    const duration = this.calcDuration();
    this.syncStudyTime(duration);
    this.setData({ quizStartAt: 0 });

    const hardCompleted = !manualStop && (this.data.difficulty === '困难' || this.data.difficulty === '地狱');
    const rewardPromise = this.recordQuizProgress(totalQuestions, correctCount, hardCompleted);

    rewardPromise.then((rewardData) => {
      let extraMsg = '';
      if (rewardData && rewardData.rewardPoints > 0) {
        extraMsg = `\n累计答题奖励：+${rewardData.rewardPoints} 积分`;
        wx.showToast({
          title: `奖励 +${rewardData.rewardPoints} 积分`,
          icon: 'success'
        });
      }
      if (rewardData && rewardData.newAchievements && rewardData.newAchievements.length) {
        this.showAchievementModal(rewardData.newAchievements);
      }
      handleResultModal(extraMsg);
    }).catch(() => {
      handleResultModal();
    });

  },

  // 教师：跳转到更新题库页面
  goToManageQuestions() {
    wx.navigateTo({
      url: '/pages/manageQuestions/manageQuestions'
    });
  },

  // 记录答题进度
  recordQuizProgress(completedCount, correctCount, hardCompleted = false) {
    return new Promise((resolve, reject) => {
      if (!completedCount || completedCount <= 0) {
        resolve(null);
        return;
      }

      const token = wx.getStorageSync('user_token');
      if (!token) {
        resolve(null);
        return;
      }

      wx.request({
        url: BASE_URL + '/quiz/progress',
        method: 'POST',
        header: {
          'Authorization': token,
          'Content-Type': 'application/json'
        },
        data: {
          completedQuestions: completedCount,
          correctQuestions: correctCount || 0,
          difficulty: this.data.difficulty,
          hardCompleted: hardCompleted
        },
        success: (res) => {
          if (res.statusCode === 200 && res.data.code === 200) {
            resolve({
              rewardPoints: res.data.data.rewardPoints || 0,
              totalAnswered: res.data.data.totalAnswered,
              newAchievements: res.data.newAchievements || []
            });
          } else {
            resolve(null);
          }
        },
        fail: (err) => {
          console.error('记录答题进度失败', err);
          reject(err);
        }
      });
    });
  },

  // 终止答题
  stopQuiz() {
    const answered = this.data.userAnswers.length;
    if (answered === 0) {
      wx.showModal({
        title: '提示',
        content: '当前尚未作答任何题目，是否确认返回？',
        success: (res) => {
          if (res.confirm) {
            this.backToDifficultySelect();
          }
        }
      });
      return;
    }

    wx.showModal({
      title: '终止答题',
      content: '确定要终止本次答题吗？已完成的题目将被记录。',
      success: (res) => {
        if (res.confirm) {
          this.showResult(true);
        }
      }
    });
  },

  // 计算进度百分比
  calcProgressPercent(currentIndex, total) {
    if (!total || total <= 0) {
      return 0;
    }
    const currentDisplay = Math.min(currentIndex + 1, total);
    const percent = Math.min((currentDisplay / total) * 100, 100);
    return Math.round(percent);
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
