// miniprogram/utils/auth.js

// 假设 auth.js 应该导出一个对象，其中包含 checkLoginStatus 方法
const auth = {
  // 检查用户是否已登录
  checkLoginStatus: function() {
      const token = wx.getStorageSync('user_token');
      const userInfo = wx.getStorageSync('user_info');
      
      // 简单检查 token 和 userInfo 是否都存在
      return !!token && !!userInfo; 
  },
  
  // 清除所有登录相关缓存
  logout: function() {
      wx.removeStorageSync('user_token');
      wx.removeStorageSync('user_info');
  }
};

// 确保模块被正确导出
module.exports = auth;
// 或者如果你的项目使用的是 ES Modules (import/export) 风格:
// export default auth;