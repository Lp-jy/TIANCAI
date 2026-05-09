var mock = require('../../utils/mock.js')

Page({
  data: {
    job: null
  },

  onLoad: function (options) {
    var id = parseInt(options.id)
    var jobs = mock.getJobs()
    var job = null
    for (var i = 0; i < jobs.length; i++) {
      if (jobs[i].id === id) {
        job = jobs[i]
        break
      }
    }
    if (job) {
      wx.setNavigationBarTitle({ title: job.title })
    }
    this.setData({ job: job })
  },

  onCopyLink: function () {
    if (!this.data.job) return
    wx.setClipboardData({
      data: this.data.job.link,
      success: function () {
        wx.showToast({
          title: '链接已复制',
          icon: 'success',
          duration: 2000
        })
      }
    })
  }
})
