// pages/editProfile/editProfile.js

const BASE_URL = 'http://localhost:8080/api/user';

Page({
  data: {
    userInfo: {
      username: '',
      nickName: '',
      avatarUrl: '',
      gender: '',
      age: '',
      profession: '',
      phone: '',
      address: ''
    },
    genderOptions: ['男', '女', '其他'],
    genderIndex: 0,
    professionOptions: ['医生', '教师', '工程师', '律师', '护士', '会计师', '顾问', '建筑师', '心理咨询师', '学生', '公务员', '其他工作'],
    professionIndex: 0
  },

  onLoad(options) {
    // 从个人中心页面传递过来的用户名（可选）
    this.loadUserInfo();
  },

  // 加载用户信息
  loadUserInfo() {
    const token = wx.getStorageSync('user_token');
    if (!token) {
      wx.showToast({ title: '未登录', icon: 'none' });
      setTimeout(() => {
        wx.reLaunch({ url: '/pages/login/login' });
      }, 1500);
      return;
    }

    wx.showLoading({ title: '加载中...' });

    wx.request({
      url: BASE_URL + '/info',
      method: 'GET',
      header: {
        'Authorization': token
      },
      success: (res) => {
        wx.hideLoading();
        if (res.statusCode === 200 && res.data.code === 200) {
          const userData = res.data.data;
          const gender = userData.gender || '';
          const genderIndex = this.data.genderOptions.indexOf(gender);
          const profession = userData.profession || '';
          const professionIndex = this.data.professionOptions.indexOf(profession);
          this.setData({
            userInfo: {
              username: userData.username || '',
              nickName: userData.nickName || '',
              avatarUrl: userData.avatarUrl || '',
              gender: gender,
              age: userData.age ? String(userData.age) : '',
              profession: profession,
              phone: userData.phone || '',
              address: userData.address || ''
            },
            genderIndex: genderIndex >= 0 ? genderIndex : 0,
            professionIndex: professionIndex >= 0 ? professionIndex : 0
          });
        } else {
          wx.showToast({ title: res.data.msg || '获取信息失败', icon: 'none' });
        }
      },
      fail: () => {
        wx.hideLoading();
        wx.showToast({ title: '网络错误', icon: 'none' });
      }
    });
  },

  // 输入框绑定
  onInput(e) {
    const field = e.currentTarget.dataset.field;
    let value = e.detail.value;
    
    // 年龄输入限制：只能输入0-120的数字
    if (field === 'age') {
      // 只允许数字
      value = value.replace(/[^0-9]/g, '');
      // 限制最大值为120
      if (value && parseInt(value) > 120) {
        value = '120';
        wx.showToast({ title: '年龄最大为120', icon: 'none', duration: 1500 });
      }
    }
    
    // 手机号输入限制：只能输入11位数字
    if (field === 'phone') {
      // 只允许数字
      value = value.replace(/[^0-9]/g, '');
      // 限制最大长度为11位
      if (value.length > 11) {
        value = value.substring(0, 11);
        wx.showToast({ title: '手机号只能输入11位', icon: 'none', duration: 1500 });
      }
    }
    
    this.setData({
      [`userInfo.${field}`]: value
    });
  },

  // 选择性别
  onGenderChange(e) {
    const index = parseInt(e.detail.value);
    const gender = this.data.genderOptions[index];
    this.setData({
      'userInfo.gender': gender,
      genderIndex: index
    });
  },

  // 选择职业
  onProfessionChange(e) {
    const index = parseInt(e.detail.value);
    const profession = this.data.professionOptions[index];
    this.setData({
      'userInfo.profession': profession,
      professionIndex: index
    });
  },

  // 选择头像
  chooseAvatar() {
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const tempFilePath = res.tempFilePaths[0];
        // 这里可以上传到服务器获取URL，暂时使用本地路径
        // 实际项目中应该上传到云存储或服务器
        this.setData({
          'userInfo.avatarUrl': tempFilePath
        });
        wx.showToast({ title: '头像已选择（需上传服务器）', icon: 'none' });
      },
      fail: () => {
        wx.showToast({ title: '选择头像失败', icon: 'none' });
      }
    });
  },

  // 保存信息
  saveProfile() {
    const token = wx.getStorageSync('user_token');
    if (!token) {
      wx.showToast({ title: '未登录', icon: 'none' });
      return;
    }

    // 数据验证
    const { nickName, age } = this.data.userInfo;
    if (!nickName || nickName.trim() === '') {
      wx.showToast({ title: '昵称不能为空', icon: 'none' });
      return;
    }

    // 年龄验证：必须是数字，范围0-120
    if (age) {
      const ageNum = Number(age);
      if (isNaN(ageNum)) {
        wx.showToast({ title: '年龄必须是数字', icon: 'none' });
        return;
      }
      if (ageNum < 0) {
        wx.showToast({ title: '年龄不能为负数', icon: 'none' });
        return;
      }
      if (ageNum > 120) {
        wx.showToast({ title: '年龄不能超过120', icon: 'none' });
        return;
      }
    }

    // 手机号验证：如果填写，必须是11位数字
    const { phone } = this.data.userInfo;
    if (phone && phone.length !== 11) {
      wx.showToast({ title: '手机号必须是11位数字', icon: 'none' });
      return;
    }

    wx.showLoading({ title: '保存中...' });

    // 准备提交的数据
    const submitData = {
      nickName: this.data.userInfo.nickName,
      avatarUrl: this.data.userInfo.avatarUrl,
      gender: this.data.userInfo.gender,
      profession: this.data.userInfo.profession,
      phone: this.data.userInfo.phone,
      address: this.data.userInfo.address
    };

    // 如果有年龄，转换为数字
    if (this.data.userInfo.age) {
      submitData.age = parseInt(this.data.userInfo.age);
    }

    wx.request({
      url: BASE_URL + '/edit',
      method: 'POST',
      header: {
        'Authorization': token,
        'Content-Type': 'application/json'
      },
      data: submitData,
      success: (res) => {
        wx.hideLoading();
        if (res.statusCode === 200 && res.data.code === 200) {
          wx.showToast({ title: '保存成功', icon: 'success' });
          // 更新本地存储的用户信息
          const userInfo = wx.getStorageSync('user_info');
          if (userInfo) {
            Object.assign(userInfo, submitData);
            wx.setStorageSync('user_info', userInfo);
          }
          // 返回上一页
          setTimeout(() => {
            wx.navigateBack();
          }, 1000);
        } else {
          wx.showToast({ title: res.data.msg || '保存失败', icon: 'none' });
        }
      },
      fail: () => {
        wx.hideLoading();
        wx.showToast({ title: '网络错误', icon: 'none' });
      }
    });
  }
});

