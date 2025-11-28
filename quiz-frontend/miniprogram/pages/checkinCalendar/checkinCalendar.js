const STATS_URL = 'http://localhost:8080/api/stats';

Page({
  data: {
    weekDays: ['日', '一', '二', '三', '四', '五', '六'],
    calendarDays: [],
    summary: {
      totalCheckinDays: 0,
      continuousCheckinDays: 0,
      studySeconds: 0
    },
    monthLabel: '',
    currentMonth: '',
    makeupCards: 0,
    hasMissed: false,
    selectedDate: '',
    selectedStatus: '',
    notice: '',
    ready: false,
    loading: false
  },

  onLoad(options) {
    const month = options && options.month ? options.month : '';
    this.fetchCalendar(month);
  },

  onShow() {
    if (this.data.currentMonth) {
      this.fetchCalendar(this.data.currentMonth, true);
    }
  },

  fetchCalendar(month = '', silent = false) {
    const token = wx.getStorageSync('user_token');
    if (!token) {
      wx.showToast({ title: '请先登录', icon: 'none' });
      setTimeout(() => wx.reLaunch({ url: '/pages/login/login' }), 1200);
      return;
    }
    if (!silent) {
      this.setData({ loading: true });
      wx.showLoading({ title: '加载中', mask: true });
    }
    wx.request({
      url: STATS_URL + '/checkins/calendar',
      method: 'GET',
      header: { Authorization: token },
      data: month ? { month } : {},
      success: (res) => {
        if (res.statusCode === 200 && res.data.code === 200) {
          const payload = res.data.data || {};
          const currentMonth = payload.month || this.getTodayMonth();
          const grid = this.buildCalendarGrid(payload.days || [], currentMonth);
          this.setData({
            calendarDays: grid,
            summary: {
              totalCheckinDays: payload.totalCheckinDays || 0,
              continuousCheckinDays: payload.continuousCheckinDays || 0,
              studySeconds: payload.studySeconds || 0
            },
            makeupCards: payload.makeupCards || 0,
            monthLabel: this.formatMonthLabel(currentMonth),
            currentMonth,
            hasMissed: !!payload.canMakeup,
            selectedDate: '',
            selectedStatus: '',
            notice: payload.canMakeup ? '发现未签到日期，可使用补签卡恢复记录' : '',
            ready: true
          });
        } else {
          wx.showToast({ title: res.data.msg || '加载失败', icon: 'none' });
          this.setData({ ready: false });
        }
      },
      fail: () => {
        wx.showToast({ title: '网络错误', icon: 'none' });
        this.setData({ ready: false });
      },
      complete: () => {
        if (!silent) {
          wx.hideLoading();
        }
        this.setData({ loading: false });
      }
    });
  },

  buildCalendarGrid(days, month) {
    if (!month) {
      return [];
    }
    const grid = [];
    const [yearStr, monthStr] = month.split('-');
    const year = parseInt(yearStr, 10);
    const monthIndex = parseInt(monthStr, 10) - 1;
    const firstDay = new Date(year, monthIndex, 1);
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
    const statusMap = {};
    days.forEach((item) => {
      statusMap[item.date] = (item.status || '').toUpperCase();
    });
    const leadingEmpty = firstDay.getDay();
    for (let i = 0; i < leadingEmpty; i++) {
      grid.push({ key: `lead-${i}`, empty: true });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${(monthIndex + 1).toString().padStart(2, '0')}-${day
        .toString()
        .padStart(2, '0')}`;
      const status = statusMap[dateStr] || 'FUTURE';
      grid.push({
        key: `day-${day}`,
        date: dateStr,
        display: day,
        status,
        statusClass: this.getStatusClass(status)
      });
    }
    while (grid.length % 7 !== 0) {
      grid.push({ key: `tail-${grid.length}`, empty: true });
    }
    return grid;
  },

  getStatusClass(status) {
    switch ((status || '').toUpperCase()) {
      case 'CHECKED':
        return 'checked';
      case 'MAKEUP':
        return 'makeup';
      case 'MISSED':
        return 'missed';
      case 'FUTURE':
        return 'future';
      default:
        return '';
    }
  },

  formatMonthLabel(month) {
    if (!month) return '';
    const [year, mon] = month.split('-');
    return `${year}年${parseInt(mon, 10)}月`;
  },

  getTodayMonth() {
    const now = new Date();
    return `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}`;
  },

  handleMonthChange(e) {
    const offset = parseInt(e.currentTarget.dataset.offset || 0, 10);
    const parts = (this.data.currentMonth || this.getTodayMonth()).split('-');
    if (parts.length !== 2) return;
    let year = parseInt(parts[0], 10);
    let month = parseInt(parts[1], 10);
    month += offset;
    if (month < 1) {
      month = 12;
      year -= 1;
    } else if (month > 12) {
      month = 1;
      year += 1;
    }
    const nextMonth = `${year}-${month.toString().padStart(2, '0')}`;
    this.fetchCalendar(nextMonth);
  },

  selectDay(e) {
    const item = e.currentTarget.dataset.item;
    if (!item || item.empty || item.status === 'FUTURE') {
      this.setData({ selectedDate: '', selectedStatus: '', notice: '' });
      return;
    }
    this.setData({
      selectedDate: item.date,
      selectedStatus: item.status,
      notice: this.getNotice(item.status, item.date)
    });
  },

  getNotice(status, date) {
    switch ((status || '').toUpperCase()) {
      case 'CHECKED':
        return `${date} 已正常签到`;
      case 'MAKEUP':
        return `${date} 已补签`;
      case 'MISSED':
        return `${date} 未签到，可使用补签卡补签`;
      default:
        return '';
    }
  },

  handleMakeup() {
    if (!this.data.selectedDate) {
      wx.showToast({ title: '请选择需要补签的日期', icon: 'none' });
      return;
    }
    if ((this.data.selectedStatus || '').toUpperCase() !== 'MISSED') {
      wx.showToast({ title: '该日期无需补签', icon: 'none' });
      return;
    }
    if (!this.data.makeupCards || this.data.makeupCards <= 0) {
      wx.showToast({ title: '补签卡不足，请前往商城兑换', icon: 'none' });
      return;
    }
    const token = wx.getStorageSync('user_token');
    wx.showLoading({ title: '补签中', mask: true });
    wx.request({
      url: STATS_URL + '/checkins/makeup',
      method: 'POST',
      header: {
        Authorization: token,
        'Content-Type': 'application/json'
      },
      data: { date: this.data.selectedDate },
      success: (res) => {
        if (res.statusCode === 200 && res.data.code === 200) {
          wx.showToast({ title: '补签成功', icon: 'success' });
          this.fetchCalendar(this.data.currentMonth);
        } else {
          wx.showToast({ title: res.data.msg || '补签失败', icon: 'none' });
        }
      },
      fail: () => {
        wx.showToast({ title: '网络错误', icon: 'none' });
      },
      complete: () => wx.hideLoading()
    });
  },

  reloadCalendar() {
    this.fetchCalendar(this.data.currentMonth || '');
  },

  goToMall() {
    wx.navigateTo({
      url: '/pages/pointsMall/pointsMall'
    });
  }
});

