// logs.js
// 注意：这里使用 require 替代 import
const { formatTime } = require('../../utils/util.js');

Component({
  data: {
    logs: [],
  },
  lifetimes: {
    attached() {
      this.setData({
        // 移除了 (log: string) 类型标注
        logs: (wx.getStorageSync('logs') || []).map((log) => {
          return {
            date: formatTime(new Date(log)),
            timeStamp: log
          }
        }),
      })
    }
  },
});