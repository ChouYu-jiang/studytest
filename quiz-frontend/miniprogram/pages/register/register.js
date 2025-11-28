// pages/register/register.js
const BASE_URL = 'http://localhost:8080/api/user';

Page({
  data: {
    role: 'student', // 默认身份
    username: '',
    password: '',
    confirmPassword: '',
    passwordError: '',
    loading: false
  },

  // 切换身份
  switchRole(e) {
    this.setData({
      role: e.currentTarget.dataset.role
    });
  },

  // 账号输入
  onUsernameInput(e) {
    this.setData({
      username: e.detail.value
    });
  },

  // 密码输入
  onPasswordInput(e) {
    const password = e.detail.value;
    this.setData({
      password: password,
      passwordError: this.validatePasswords(password, this.data.confirmPassword)
    });
  },

  // 确认密码输入
  onConfirmPasswordInput(e) {
    const confirmPassword = e.detail.value;
    this.setData({
      confirmPassword: confirmPassword,
      passwordError: this.validatePasswords(this.data.password, confirmPassword)
    });
  },

  // 验证两次密码是否一致
  validatePasswords(password, confirmPassword) {
    if (!password && !confirmPassword) {
      return '';
    }
    if (password && confirmPassword && password !== confirmPassword) {
      return '两次输入的密码不一致';
    }
    return '';
  },

  // 校验输入
  validate() {
    if (!this.data.username || !this.data.username.trim()) {
      wx.showToast({ title: '请输入账号', icon: 'none' });
      return false;
    }
    if (!this.data.password || !this.data.password.trim()) {
      wx.showToast({ title: '请输入密码', icon: 'none' });
      return false;
    }
    if (!this.data.confirmPassword || !this.data.confirmPassword.trim()) {
      wx.showToast({ title: '请确认密码', icon: 'none' });
      return false;
    }
    if (this.data.password !== this.data.confirmPassword) {
      wx.showToast({ title: '两次输入的密码不一致', icon: 'none' });
      return false;
    }
    if (this.data.password.length < 6) {
      wx.showToast({ title: '密码长度至少6位', icon: 'none' });
      return false;
    }
    return true;
  },

  // 处理注册
  handleRegister() {
    if (!this.validate()) return;
    if (this.data.loading) return;

    this.setData({ loading: true });

    wx.request({
      url: BASE_URL + '/register',
      method: 'POST',
      data: {
        username: this.data.username.trim(),
        password: this.data.password,
        role: this.data.role
      },
      success: (res) => {
        this.setData({ loading: false });
        if (res.statusCode === 200 && res.data.code === 200) {
          // 注册成功，显示弹窗
          wx.showModal({
            title: '注册成功',
            content: '账号已创建成功，是否立即登录？',
            confirmText: '立即登录',
            cancelText: '稍后',
            success: (modalRes) => {
              if (modalRes.confirm) {
                // 跳转到登录页面，并传递账号信息
                wx.redirectTo({
                  url: `/pages/login/login?username=${encodeURIComponent(this.data.username)}`
                });
              } else {
                // 返回登录页面
                wx.redirectTo({
                  url: '/pages/login/login'
                });
              }
            }
          });
        } else {
          wx.showToast({ 
            title: res.data.msg || '注册失败', 
            icon: 'none',
            duration: 2000
          });
        }
      },
      fail: () => {
        this.setData({ loading: false });
        wx.showToast({ title: '网络连接失败', icon: 'none' });
      }
    });
  },

  // 跳转到登录页面
  goToLogin() {
    wx.navigateBack();
  }
});

