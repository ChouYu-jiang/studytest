const BASE_URL = 'http://localhost:8080/api/ai';

Page({
  data: {
    sessionToken: '',
    messages: [],
    inputValue: '',
    loading: false,
    scrollTop: 0
  },

  onLoad() {
    this.initSession();
  },

  initSession() {
    const token = wx.getStorageSync('user_token');
    if (!token) {
      wx.showToast({ title: '请先登录', icon: 'none' });
      setTimeout(() => wx.reLaunch({ url: '/pages/login/login' }), 1200);
      return;
    }
    wx.showLoading({ title: '载入中' });
    wx.request({
      url: BASE_URL + '/session',
      method: 'GET',
      header: { Authorization: token },
      success: (res) => {
        if (res.statusCode === 200 && res.data.code === 200) {
          const { sessionToken, history } = res.data.data;
          this.setData({ sessionToken });
          this.applyHistory(history || []);
        } else {
          wx.showToast({ title: res.data.msg || '加载失败', icon: 'none' });
        }
      },
      fail: () => wx.showToast({ title: '网络错误', icon: 'none' }),
      complete: () => wx.hideLoading()
    });
  },

  applyHistory(history) {
    const list = (history || []).map((item, index) => ({
      id: `msg-${index}-${Date.now()}`,
      role: item.role,
      content: item.content
    }));
    this.setData({ messages: list }, () => this.scrollToBottom());
  },

  onInput(e) {
    this.setData({ inputValue: e.detail.value });
  },

  sendMessage() {
    if (this.data.loading) return;
    const question = (this.data.inputValue || '').trim();
    if (!question) {
      wx.showToast({ title: '请输入问题', icon: 'none' });
      return;
    }
    const token = wx.getStorageSync('user_token');
    if (!token) {
      wx.showToast({ title: '请先登录', icon: 'none' });
      return;
    }

    const localMessages = this.data.messages.concat({
      id: `local-${Date.now()}`,
      role: 'user',
      content: question
    });
    this.setData({
      messages: localMessages,
      inputValue: '',
      loading: true
    }, () => this.scrollToBottom());

    wx.request({
      url: BASE_URL + '/ask',
      method: 'POST',
      header: {
        Authorization: token,
        'Content-Type': 'application/json'
      },
      data: {
        sessionToken: this.data.sessionToken,
        question
      },
      success: (res) => {
        if (res.statusCode === 200 && res.data.code === 200) {
          const { sessionToken, history } = res.data.data;
          this.setData({ sessionToken });
          this.applyHistory(history || []);
        } else {
          wx.showToast({ title: res.data.msg || 'AI 暂不可用', icon: 'none' });
        }
      },
      fail: () => {
        wx.showToast({ title: '网络错误', icon: 'none' });
      },
      complete: () => {
        this.setData({ loading: false });
      }
    });
  },

  scrollToBottom() {
    this.setData({ scrollTop: this.data.scrollTop + 200 });
  }
});


