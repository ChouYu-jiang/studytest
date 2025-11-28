const BASE_URL = 'http://localhost:8080/api/points';

Page({
  data: {
    products: [],
    iconInputs: {}
  },

  onShow() {
    this.fetchProducts();
  },

  fetchProducts() {
    const token = wx.getStorageSync('user_token');
    if (!token) {
      wx.showToast({ title: '请先登录', icon: 'none' });
      setTimeout(() => wx.reLaunch({ url: '/pages/login/login' }), 1200);
      return;
    }
    wx.showLoading({ title: '加载中' });
    wx.request({
      url: BASE_URL + '/products/manage',
      method: 'GET',
      header: { Authorization: token },
      success: (res) => {
        if (res.statusCode === 200 && res.data.code === 200) {
          const raw = res.data.data || [];
          const list = raw.map(item => this.decorateProduct(item));
          const iconInputs = {};
          list.forEach(item => { iconInputs[item.id] = ''; });
          this.setData({ products: list, iconInputs, focusIndex: null });
        } else {
          wx.showToast({ title: res.data.msg || '加载失败', icon: 'none' });
        }
      },
      fail: () => wx.showToast({ title: '网络错误', icon: 'none' }),
      complete: () => wx.hideLoading()
    });
  },

  toggleStockStatus(e) {
    const token = wx.getStorageSync('user_token');
    if (!token) {
      wx.showToast({ title: '请先登录', icon: 'none' });
      return;
    }
    const id = e.currentTarget.dataset.id;
    const checked = e.detail.value;
    const stockStatus = checked ? 'ENOUGH' : 'SHORTAGE';
    wx.request({
      url: `${BASE_URL}/products/${id}/stock`,
      method: 'PUT',
      header: {
        Authorization: token,
        'Content-Type': 'application/json'
      },
      data: { stockStatus },
      success: (res) => {
        if (res.statusCode === 200 && res.data.code === 200) {
          wx.showToast({ title: '已更新', icon: 'success', duration: 800 });
          this.updateLocalStatus(id, stockStatus);
        } else {
          wx.showToast({ title: res.data.msg || '更新失败', icon: 'none' });
          this.fetchProducts();
        }
      },
      fail: () => {
        wx.showToast({ title: '网络错误', icon: 'none' });
        this.fetchProducts();
      }
    });
  },

  updateLocalStatus(id, stockStatus) {
    const list = this.data.products.map(item => {
      if (item.id === id) {
        return { ...item, stockStatus };
      }
      return item;
    });
    this.setData({ products: list });
  },

  handleIconInput(e) {
    const id = e.currentTarget.dataset.id;
    const value = e.detail.value;
    this.setData({
      iconInputs: {
        ...this.data.iconInputs,
        [id]: value
      }
    });
  },

  decorateProduct(item) {
    const iconType = item.imageUrl && /^https?:\/\//i.test(item.imageUrl) ? 'image' : 'text';
    return { ...item, iconType };
  },

  applyInput(e) {
    const token = wx.getStorageSync('user_token');
    if (!token) {
      wx.showToast({ title: '请先登录', icon: 'none' });
      return;
    }
    const id = e.currentTarget.dataset.id;
    const icon = (this.data.iconInputs[id] || '').trim();
    if (!icon) {
      wx.showToast({ title: '请输入图标内容', icon: 'none' });
      return;
    }
    wx.request({
      url: `${BASE_URL}/products/${id}/icon`,
      method: 'PUT',
      header: {
        Authorization: token,
        'Content-Type': 'application/json'
      },
      data: { icon },
      success: (res) => {
        if (res.statusCode === 200 && res.data.code === 200) {
          wx.showToast({ title: '图标已更新', icon: 'success', duration: 800 });
          this.updateLocalIcon(id, icon);
        } else {
          wx.showToast({ title: res.data.msg || '更新失败', icon: 'none' });
        }
      },
      fail: () => wx.showToast({ title: '网络错误', icon: 'none' })
    });
  },

  uploadIcon(e) {
    const token = wx.getStorageSync('user_token');
    if (!token) {
      wx.showToast({ title: '请先登录', icon: 'none' });
      return;
    }
    const id = e.currentTarget.dataset.id;
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (chooseRes) => {
        const filePath = chooseRes.tempFilePaths[0];
        wx.uploadFile({
          url: `${BASE_URL}/products/${id}/icon/upload`,
          filePath,
          name: 'file',
          header: { Authorization: token },
          success: (uploadRes) => {
            try {
              const data = JSON.parse(uploadRes.data);
              if (uploadRes.statusCode === 200 && data.code === 200) {
                const url = data.data ? data.data.url : '';
                this.updateLocalIcon(id, url || '');
                wx.showToast({ title: '图标已更新', icon: 'success', duration: 800 });
              } else {
                wx.showToast({ title: data.msg || '上传失败', icon: 'none' });
              }
            } catch (err) {
              wx.showToast({ title: '上传失败', icon: 'none' });
            }
          },
          fail: () => wx.showToast({ title: '上传失败', icon: 'none' })
        });
      }
    });
  },

  updateLocalIcon(id, icon) {
    const list = this.data.products.map(item => {
      if (item.id === id) {
        return this.decorateProduct({ ...item, imageUrl: icon });
      }
      return item;
    });
    this.setData({
      products: list,
      iconInputs: {
        ...this.data.iconInputs,
        [id]: ''
      }
    });
  }
});


