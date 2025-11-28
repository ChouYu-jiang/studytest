// pages/manageQuestions/manageQuestions.js

const BASE_URL = 'http://localhost:8080/api';

Page({
  data: {
    questions: [],
    filteredQuestions: [],
    currentDifficulty: '简单',
    difficulties: ['简单', '一般', '困难', '地狱'],
    showAddModal: false,
    editingQuestion: null,
    answerIndex: 0,
    difficultyIndex: 0,
    formData: {
      title: '',
      optionA: '',
      optionB: '',
      optionC: '',
      optionD: '',
      answer: '',
      difficulty: '简单'
    }
  },

  onLoad() {
    this.checkTeacherRole();
    this.loadQuestions();
  },

  // 检查教师权限
  checkTeacherRole() {
    const userInfo = wx.getStorageSync('user_info');
    if (!userInfo || userInfo.role !== 'teacher') {
      wx.showModal({
        title: '权限不足',
        content: '仅教师可以管理题库',
        showCancel: false,
        success: () => {
          wx.navigateBack();
        }
      });
    }
  },

  // 加载题目列表
  loadQuestions() {
    const token = wx.getStorageSync('user_token');
    if (!token) {
      wx.showToast({ title: '未登录', icon: 'none' });
      return;
    }

    wx.showLoading({ title: '加载中...' });

    wx.request({
      url: BASE_URL + '/question/list',
      method: 'GET',
      header: {
        'Authorization': token
      },
      success: (res) => {
        wx.hideLoading();
        if (res.statusCode === 200) {
          this.setData({
            questions: res.data || []
          });
          this.filterByDifficulty();
        } else {
          wx.showToast({ title: '加载失败', icon: 'none' });
        }
      },
      fail: () => {
        wx.hideLoading();
        wx.showToast({ title: '网络错误', icon: 'none' });
      }
    });
  },

  // 按难度筛选
  filterByDifficulty() {
    const { questions, currentDifficulty } = this.data;
    const filtered = questions.filter(q => q.difficulty === currentDifficulty);
    this.setData({
      filteredQuestions: filtered
    });
  },

  // 切换难度
  switchDifficulty(e) {
    const difficulty = e.currentTarget.dataset.difficulty;
    this.setData({
      currentDifficulty: difficulty
    });
    this.filterByDifficulty();
  },

  // 显示添加题目弹窗
  showAddQuestion() {
    const difficultyIndex = this.data.difficulties.indexOf(this.data.currentDifficulty);
    this.setData({
      showAddModal: true,
      editingQuestion: null,
      answerIndex: 0,
      difficultyIndex: difficultyIndex >= 0 ? difficultyIndex : 0,
      formData: {
        title: '',
        optionA: '',
        optionB: '',
        optionC: '',
        optionD: '',
        answer: '',
        difficulty: this.data.currentDifficulty
      }
    });
  },

  // 显示编辑题目弹窗
  showEditQuestion(e) {
    const question = e.currentTarget.dataset.question;
    const answers = ['A', 'B', 'C', 'D'];
    const answerIndex = answers.indexOf(question.answer.toUpperCase());
    const difficultyIndex = this.data.difficulties.indexOf(question.difficulty);
    this.setData({
      showAddModal: true,
      editingQuestion: question,
      answerIndex: answerIndex >= 0 ? answerIndex : 0,
      difficultyIndex: difficultyIndex >= 0 ? difficultyIndex : 0,
      formData: {
        title: question.title,
        optionA: question.optionA,
        optionB: question.optionB,
        optionC: question.optionC,
        optionD: question.optionD,
        answer: question.answer,
        difficulty: question.difficulty
      }
    });
  },

  // 关闭弹窗
  closeModal() {
    this.setData({
      showAddModal: false,
      editingQuestion: null
    });
  },

  // 阻止事件冒泡
  stopPropagation() {
    // 空函数，用于阻止事件冒泡
  },

  // 输入框绑定
  onInput(e) {
    const field = e.currentTarget.dataset.field;
    const value = e.detail.value;
    this.setData({
      [`formData.${field}`]: value
    });
  },

  // 选择答案
  onAnswerChange(e) {
    const answers = ['A', 'B', 'C', 'D'];
    const index = parseInt(e.detail.value);
    this.setData({
      'formData.answer': answers[index],
      answerIndex: index
    });
  },

  // 选择难度
  onDifficultyChange(e) {
    const index = parseInt(e.detail.value);
    this.setData({
      'formData.difficulty': this.data.difficulties[index],
      difficultyIndex: index
    });
  },

  // 保存题目
  saveQuestion() {
    const { formData, editingQuestion } = this.data;
    
    // 验证
    if (!formData.title || !formData.optionA || !formData.optionB || 
        !formData.optionC || !formData.optionD || !formData.answer) {
      wx.showToast({ title: '请填写完整信息', icon: 'none' });
      return;
    }

    if (!['A', 'B', 'C', 'D'].includes(formData.answer.toUpperCase())) {
      wx.showToast({ title: '答案必须是A、B、C或D', icon: 'none' });
      return;
    }

    const token = wx.getStorageSync('user_token');
    wx.showLoading({ title: '保存中...' });

    const url = editingQuestion 
      ? BASE_URL + '/question/update'
      : BASE_URL + '/question/add';
    
    const data = editingQuestion
      ? { ...formData, id: editingQuestion.id, answer: formData.answer.toUpperCase() }
      : { ...formData, answer: formData.answer.toUpperCase() };

    wx.request({
      url: url,
      method: editingQuestion ? 'POST' : 'POST',
      header: {
        'Authorization': token,
        'Content-Type': 'application/json'
      },
      data: data,
      success: (res) => {
        wx.hideLoading();
        if (res.statusCode === 200 && res.data.code === 200) {
          wx.showToast({ title: res.data.msg || '保存成功', icon: 'success' });
          this.closeModal();
          this.loadQuestions();
        } else {
          wx.showToast({ title: res.data.msg || '保存失败', icon: 'none' });
        }
      },
      fail: () => {
        wx.hideLoading();
        wx.showToast({ title: '网络错误', icon: 'none' });
      }
    });
  },

  // 删除题目
  deleteQuestion(e) {
    const questionId = e.currentTarget.dataset.id;
    
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这道题目吗？',
      success: (res) => {
        if (res.confirm) {
          const token = wx.getStorageSync('user_token');
          wx.showLoading({ title: '删除中...' });

          wx.request({
            url: BASE_URL + '/question/delete/' + questionId,
            method: 'DELETE',
            header: {
              'Authorization': token
            },
            success: (res) => {
              wx.hideLoading();
              if (res.statusCode === 200 && res.data.code === 200) {
                wx.showToast({ title: '删除成功', icon: 'success' });
                this.loadQuestions();
              } else {
                wx.showToast({ title: res.data.msg || '删除失败', icon: 'none' });
              }
            },
            fail: () => {
              wx.hideLoading();
              wx.showToast({ title: '网络错误', icon: 'none' });
            }
          });
        }
      }
    });
  }
});

