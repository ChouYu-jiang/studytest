// pages/pointsMall/pointsMall.js

const BASE_URL = 'http://localhost:8080/api';

Page({
  data: {
    products: [],
    displayProducts: [],
    filterTabs: [
      { label: '全部好礼', value: 'ALL' },
      { label: '热兑推荐', value: 'HOT' },
      { label: '学习装备', value: 'STUDY' },
      { label: '生活好物', value: 'LIFE' }
    ],
    activeFilter: 'ALL',
    userInfo: {
      totalPoints: 0,
      address: ''
    },
    showPurchaseModal: false,
    selectedProduct: null
  },

  onLoad() {
    this.loadUserInfo();
    this.loadProducts();
  },

  onShow() {
    this.loadUserInfo();
  },

  // 加载用户信息
  loadUserInfo(forceRefresh = false) {
    const token = wx.getStorageSync('user_token');
    if (!token) {
      wx.showToast({ title: '未登录', icon: 'none' });
      setTimeout(() => {
        wx.reLaunch({ url: '/pages/login/login' });
      }, 1500);
      return;
    }

    // 如果强制刷新，清除本地缓存
    if (forceRefresh) {
      wx.removeStorageSync('user_info');
    }

    const userInfo = wx.getStorageSync('user_info');
    if (userInfo && !forceRefresh) {
      this.setData({ userInfo });
    }

    // 永远向后端请求一次，确保积分为最新值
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

  // 加载商品列表
  loadProducts() {
    wx.showLoading({ title: '加载中...' });

    wx.request({
      url: BASE_URL + '/points/products',
      method: 'GET',
      success: (res) => {
        wx.hideLoading();
        if (res.statusCode === 200 && res.data.code === 200) {
          const decorated = this.decorateProducts(res.data.data || []);
          this.setData({
            products: decorated,
            displayProducts: this.filterProducts(decorated, this.data.activeFilter)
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

  // 购买商品
  purchaseProduct(e) {
    const product = e.currentTarget.dataset.product;
    const token = wx.getStorageSync('user_token');
    
    if (!token) {
      wx.showToast({ title: '请先登录', icon: 'none' });
      return;
    }

    const userInfo = this.data.userInfo;
    if (!userInfo) {
      wx.showToast({ title: '用户信息加载中，请稍候', icon: 'none' });
      return;
    }

    // 检查积分是否足够
    if (userInfo.totalPoints < product.points) {
      wx.showToast({ title: '积分不足', icon: 'none' });
      return;
    }

    // 检查是否有默认地址
    if (!userInfo.address || userInfo.address.trim() === '') {
      wx.showModal({
        title: '提示',
        content: '请先在个人资料中设置收货地址',
        showCancel: false
      });
      return;
    }

    this.setData({
      selectedProduct: product,
      showPurchaseModal: true
    });
  },

  changeFilter(e) {
    const value = e.currentTarget.dataset.value;
    if (!value || value === this.data.activeFilter) {
      return;
    }
    this.setData({
      activeFilter: value,
      displayProducts: this.filterProducts(this.data.products, value)
    });
  },

  decorateProducts(list = []) {
    const tagLabels = {
      HOT: '热兑',
      STUDY: '学习',
      LIFE: '生活'
    };
    return list.map((item, index) => {
      const stockStatus = (item.stockStatus || 'ENOUGH').toUpperCase();
      const badge = item.badge || item.tag || (stockStatus === 'SHORTAGE' ? '补货中' : '热兑');
      const delivery = item.delivery || '48h内发货';
      const category = (item.category || item.tag || (index % 2 === 0 ? 'HOT' : 'STUDY')).toUpperCase();
      const categoryLabel = tagLabels[category] || '精选';
      const description = item.description && item.description.trim()
        ? item.description.trim()
        : (item.productType === 'MAKEUP_CARD' ? '补签缺失签到记录的专用道具' : '精选好礼，兑换即享');
      const rawIcon = (item.imageUrl || item.icon || '').trim();
      let iconType = 'text';
      let displayIcon = rawIcon || '🎁';
      if (rawIcon && /^https?:\/\//i.test(rawIcon)) {
        iconType = 'image';
      }
      return {
        ...item,
        displayStock: stockStatus === 'SHORTAGE' ? '不足' : '充足',
        badge,
        delivery,
        category,
        categoryLabel,
        stockStatus,
        stockStatusLabel: stockStatus === 'SHORTAGE' ? '不足' : '充足',
        displayDesc: description,
        displayIcon,
        iconType
      };
    });
  },

  filterProducts(list = [], filterValue = 'ALL') {
    if (filterValue === 'ALL') {
      return list;
    }
    return list.filter(item => (item.category || '').toUpperCase() === filterValue);
  },

  // 确认购买
  confirmPurchase() {
    const { selectedProduct, userInfo } = this.data;
    const token = wx.getStorageSync('user_token');

    if (!selectedProduct || !userInfo) {
      return;
    }

    wx.showLoading({ title: '购买中...' });

    wx.request({
      url: BASE_URL + '/points/purchase',
      method: 'POST',
      header: {
        'Authorization': token,
        'Content-Type': 'application/json'
      },
      data: {
        productId: selectedProduct.id
      },
      success: (res) => {
        wx.hideLoading();
        if (res.statusCode === 200 && res.data.code === 200) {
          const achievements = res.data.newAchievements || [];
          wx.showModal({
            title: '购买成功',
            content: `商品将寄往您的默认地址：${userInfo.address}`,
            showCancel: false,
            success: () => {
              this.setData({
                showPurchaseModal: false,
                selectedProduct: null
              });
              // 强制刷新用户信息（清除缓存，从后端获取最新积分）
              this.loadUserInfo(true);
              this.loadProducts();
              if (achievements.length) {
                this.showAchievementModal(achievements);
              }
            }
          });
        } else {
          wx.showToast({ title: res.data.msg || '购买失败', icon: 'none' });
        }
      },
      fail: () => {
        wx.hideLoading();
        wx.showToast({ title: '网络错误', icon: 'none' });
      }
    });
  },

  // 取消购买
  cancelPurchase() {
    this.setData({
      showPurchaseModal: false,
      selectedProduct: null
    });
  },

  // 阻止事件冒泡
  stopPropagation() {
    // 空函数，用于阻止事件冒泡
  },

  showAchievementModal(list = []) {
    const names = list.map(item => item.title).join('、');
    wx.showModal({
      title: '成就达成',
      content: `恭喜解锁：${names}`,
      showCancel: false
    });
  }
});
