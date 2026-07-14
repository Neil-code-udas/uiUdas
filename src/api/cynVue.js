import request from '@/utils/request'

// 用户分页查询
// export function getUserList(params) {
//   return request({
//     url: '/student/getListByPage',
//     method: 'post',
//     params
//   })
// }
export function getStudentPage(data) {
  return request({
    url: '/student/getListByPage',
    method: 'post',
    data
  })
}

// 新增用户
export function addUser(data) {
  return request({
    url: '/student/add',
    method: 'post',
    data
  })
}

// 编辑用户
export function updateUser(data) {
  return request({
    url: '/student/update',
    method: 'post',
    data
  })
}

// 删除用户
// export function deleteUser(id) {
//   return request({
//     url: `/student/deleteById/${id}`,
//     method: 'post'
//   })
// }

export function deleteUser(id) {
  return request({
    url: `/student/deleteById/?id=${id}`,
    method: 'post'
  })
}

// Excel批量导入
export function importUser(dataList) {
  return request({
    url: '/student/import',
    method: 'post',
    data: dataList
  })
}
