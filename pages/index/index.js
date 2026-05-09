var mock = require('../../utils/mock.js')

var PAGE_SIZE = 10

// 城市数据按省份分组
var CITY_MAP = {
  '广西': ['南宁', '柳州', '桂林'],
  '广东': ['广州', '深圳', '珠海']
}

Page({
  data: {
    keyword: '',
    showFilter: false,
    filters: {
      province: '',
      city: '',
      type: '',
      education: '',
      dateRange: ''
    },
    cities: [],
    hasFilter: false,

    // 列表数据
    allJobs: [],
    jobList: [],
    page: 1,
    totalCount: 0,
    loading: false,
    hasMore: true
  },

  onLoad: function () {
    var jobs = mock.getJobs()
    // 按发布时间倒序
    jobs.sort(function (a, b) {
      return b.publishDate.localeCompare(a.publishDate)
    })
    this.setData({ allJobs: jobs })
    this.loadPage(1)
  },

  // ---- 搜索 ----
  onSearchInput: function (e) {
    this.setData({ keyword: e.detail.value })
  },

  onSearchConfirm: function () {
    this.refresh()
  },

  onClearSearch: function () {
    this.setData({ keyword: '' })
    this.refresh()
  },

  // ---- 筛选 ----
  onToggleFilter: function () {
    var show = !this.data.showFilter
    if (show) {
      // 根据已选省份更新可选城市
      this.updateCities(this.data.filters.province)
    }
    this.setData({ showFilter: show })
  },

  onFilterTap: function (e) {
    var key = e.currentTarget.dataset.key
    var value = e.currentTarget.dataset.value
    var filters = this.data.filters
    filters[key] = value

    // 切换省份时清空城市筛选
    if (key === 'province') {
      filters.city = ''
      this.updateCities(value)
    }

    this.setData({ filters: filters })
  },

  updateCities: function (province) {
    var cities = province ? (CITY_MAP[province] || []) : ['南宁', '柳州', '桂林', '广州', '深圳', '珠海']
    this.setData({ cities: cities })
  },

  onResetFilter: function () {
    this.setData({
      filters: {
        province: '',
        city: '',
        type: '',
        education: '',
        dateRange: ''
      },
      cities: []
    })
  },

  onConfirmFilter: function () {
    this.setData({ showFilter: false })
    this.updateHasFilter()
    this.refresh()
  },

  updateHasFilter: function () {
    var f = this.data.filters
    var has = !!(f.province || f.city || f.type || f.education || f.dateRange)
    this.setData({ hasFilter: has })
  },

  // ---- 数据过滤 ----
  applyFilters: function () {
    var self = this
    var keyword = this.data.keyword.trim().toLowerCase()
    var f = this.data.filters

    var filtered = this.data.allJobs.filter(function (job) {
      // 关键词搜索
      if (keyword) {
        var matchTitle = job.title.toLowerCase().indexOf(keyword) !== -1
        var matchCompany = job.company.toLowerCase().indexOf(keyword) !== -1
        if (!matchTitle && !matchCompany) return false
      }
      // 省份
      if (f.province && job.province !== f.province) return false
      // 城市
      if (f.city && job.city !== f.city) return false
      // 企业类型
      if (f.type && job.type !== f.type) return false
      // 学历
      if (f.education && job.education !== f.education) return false
      // 发布时间区间
      if (f.dateRange) {
        var now = new Date()
        var pubDate = new Date(job.publishDate)
        var diffDays = Math.floor((now - pubDate) / (1000 * 60 * 60 * 24))
        if (f.dateRange === 'week' && diffDays > 7) return false
        if (f.dateRange === 'month' && diffDays > 30) return false
        if (f.dateRange === '3month' && diffDays > 90) return false
      }
      return true
    })

    this.setData({ totalCount: filtered.length })
    return filtered
  },

  // ---- 分页 ----
  loadPage: function (page) {
    var self = this
    var filtered = this.applyFilters()
    var start = (page - 1) * PAGE_SIZE
    var pageData = filtered.slice(start, start + PAGE_SIZE)

    if (page === 1) {
      self.setData({
        jobList: pageData,
        page: 1,
        hasMore: pageData.length < filtered.length
      })
    } else {
      self.setData({
        jobList: self.data.jobList.concat(pageData),
        page: page,
        hasMore: start + PAGE_SIZE < filtered.length
      })
    }
  },

  refresh: function () {
    this.loadPage(1)
  },

  // ---- 触底加载 ----
  onReachBottom: function () {
    if (this.data.loading || !this.data.hasMore) return
    this.setData({ loading: true })

    var self = this
    // 模拟网络延迟
    setTimeout(function () {
      self.loadPage(self.data.page + 1)
      self.setData({ loading: false })
    }, 300)
  },

  // ---- 跳转详情 ----
  onJobTap: function (e) {
    var id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: '/pages/detail/detail?id=' + id
    })
  }
})
