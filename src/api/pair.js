import request from './request'

export default {
  // 下拉师父列表
  getTeacherList(orgId) {
    return request({
      url: '/pair/teacher/list',
      method: 'get',
      params: { orgId }
    })
  },
  // 下拉徒弟列表
  getStudentList(orgId) {
    return request({
      url: '/pair/student/list',
      method: 'get',
      params: { orgId }
    })
  },
  // 台账列表
  getPairList(query) {
    return request({
      url: '/pair/list',
      method: 'get',
      params: query
    })
  },
  // 创建结对签约
  createPair(data) {
    return request({
      url: '/pair/create',
      method: 'post',
      data
    })
  },
  // 结对详情（工作台卡片）
  getPairDetail(pairId) {
    return request({
      url: '/pair/detail',
      method: 'get',
      params: { pairId }
    })
  }
}