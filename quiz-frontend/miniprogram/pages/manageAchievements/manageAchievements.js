const BASE_URL = 'http://localhost:8080/api';

Page({
  data: {
    achievements: [],
    templates: [],
    showTemplateModal: false,
    templateMode: 'create', // create | replace
    targetId: null,
    targetTitle: '',
    showOffModal: false
  },

  onShow() {
    this.loadAchievements();
    this.loadTemplates();
  },

  loadAchievements() {
    const token = wx.getStorageSync('user_token');
    if (!token) {
      wx.showToast({ title: '未登录', icon: 'none' });
      return;
    }

    wx.request({
      url: BASE_URL + '/achievements',
      method: 'GET',
      header: { 'Authorization': token },
      success: (res) => {
        if (res.statusCode === 200 && res.data.code === 200) {
          this.setData({ achievements: res.data.data || [] });
        } else {
          wx.showToast({ title: res.data.msg || '加载失败', icon: 'none' });
        }
      },
      fail: () => wx.showToast({ title: '网络错误', icon: 'none' })
    });
  },

  loadTemplates() {
    const token = wx.getStorageSync('user_token');
    if (!token) return;
    wx.request({
      url: BASE_URL + '/achievements/templates',
      method: 'GET',
      header: { 'Authorization': token },
      success: (res) => {
        if (res.statusCode === 200 && res.data.code === 200) {
          this.setData({ templates: res.data.data || [] });
        }
      }
    });
  },

  openTemplateModal(e) {
    const mode = e.currentTarget.dataset.mode || 'create';
    const id = e.currentTarget.dataset.id || null;
    const title = e.currentTarget.dataset.title || '';
    this.setData({
      showTemplateModal: true,
      templateMode: mode,
      targetId: id,
      targetTitle: title
    });
  },

  closeTemplateModal() {
    this.setData({
      showTemplateModal: false,
      targetId: null,
      targetTitle: ''
    });
  },

  openOffModal() {
    if (!this.data.achievements.length) {
      wx.showToast({ title: '暂无成就可下架', icon: 'none' });
      return;
    }
    this.setData({ showOffModal: true });
  },

  closeOffModal() {
    this.setData({ showOffModal: false });
  },

  confirmOffline(e) {
    const { id, title } = e.currentTarget.dataset;
    const token = wx.getStorageSync('user_token');
    if (!id) return;

    wx.showModal({
      title: '提示',
      content: `确认下架「${title || ''}」吗？`,
      success: (result) => {
        if (!result.confirm) return;
        wx.request({
          url: `${BASE_URL}/achievements/${id}`,
          method: 'DELETE',
          header: { 'Authorization': token },
          success: (res) => {
            if (res.statusCode === 200 && res.data.code === 200) {
              wx.showToast({ title: '已下架', icon: 'success' });
              this.setData({ showOffModal: false });
              this.loadAchievements();
            } else {
              wx.showToast({ title: res.data.msg || '操作失败', icon: 'none' });
            }
          },
          fail: () => wx.showToast({ title: '网络错误', icon: 'none' })
        });
      }
    });
  },

  selectTemplate(e) {
    const code = e.currentTarget.dataset.code;
    const template = (this.data.templates || []).find(t => t.code === code);
    if (!template) return;
    const token = wx.getStorageSync('user_token');
    const mode = this.data.templateMode;
    const targetId = this.data.targetId;

    const url = mode === 'replace'
      ? `${BASE_URL}/achievements/${targetId}`
      : `${BASE_URL}/achievements`;
    const method = mode === 'replace' ? 'PUT' : 'POST';

    wx.showLoading({ title: '提交中...' });
    wx.request({
      url,
      method,
      header: {
        'Authorization': token,
        'Content-Type': 'application/json'
      },
      data: { code: template.code },
      success: (res) => {
        wx.hideLoading();
        if (res.statusCode === 200 && res.data.code === 200) {
          wx.showToast({ title: mode === 'replace' ? '已替换' : '添加成功', icon: 'success' });
          this.setData({ showTemplateModal: false, targetId: null, targetTitle: '' });
          this.loadAchievements();
        } else {
          wx.showToast({ title: res.data.msg || '操作失败', icon: 'none' });
        }
      },
      fail: () => {
        wx.hideLoading();
        wx.showToast({ title: '网络错误', icon: 'none' });
      }
    });
  },

  stopPropagation() {}
});

