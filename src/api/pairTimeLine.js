import request from './request'

export default {
  // 新增提交/审阅记录
  saveTimeLine(data) {
    return request({
      url: '/pairTimeLine/save',
      method: 'post',
      data
    })
  },
  // 查询该结对全部时间轴
  getTimeLineList(pairId) {
    return request({
      url: '/pairTimeLine/list',
      method: 'get',
      params: { pairId }
    })
  }
}