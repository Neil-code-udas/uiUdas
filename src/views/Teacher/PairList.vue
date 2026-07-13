<template>
  <div style="padding:20px">
    <el-card header="师徒结对台账">
      <!-- 查询条件区域 -->
      <el-form inline :model="query">
        <el-form-item label="关键词">
          <el-input v-model="query.keyword" placeholder="师父/徒弟姓名搜索" clearable></el-input>
        </el-form-item>
        <el-form-item label="机构ID">
          <el-input v-model="query.orgId" disabled></el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadList">查询</el-button>
          <el-button @click="resetQuery">清空</el-button>
          <el-button type="success" @click="$router.push('/pairCreate')">新建结对</el-button>
        </el-form-item>
      </el-form>

      <!-- 表格 -->
      <el-table :data="tableData" border style="width:100%;margin-top:20px">
        <el-table-column label="结对编号ID" prop="id"></el-table-column>
        <el-table-column label="师父信息">
          <template slot-scope="scope">
            <p>{{ scope.row.teacherName }}</p>
            <p style="color:#999">工号：{{ scope.row.teacherAccount }}</p>
          </template>
        </el-table-column>
        <el-table-column label="徒弟信息">
          <template slot-scope="scope">
            <p>{{ scope.row.studentName }}</p>
            <p style="color:#999">工号：{{ scope.row.studentAccount }}</p>
          </template>
        </el-table-column>
        <el-table-column label="生效日期" prop="startDate"></el-table-column>
        <el-table-column label="到期日期" prop="endDate"></el-table-column>
        <el-table-column label="剩余天数">
          <template slot-scope="scope">
            <span :style="{color: scope.row.remainDay <=30 ? 'red' : '#333'}">
              {{ scope.row.remainDay }}天
            </span>
          </template>
        </el-table-column>
        <el-table-column label="状态" prop="pairStatus">
          <template slot-scope="scope">
            <el-tag :type="scope.row.pairStatus === 'TRAINING' ? 'primary' : 'success'">
              {{ scope.row.statusText }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作">
          <template slot-scope="scope">
            <el-button size="mini" @click="goWorkbench(scope.row.id)">查看工作台</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script>
import pairApi from '@/api/pair'
export default {
  name: 'PairList',
  data() {
    return {
      query: {
        orgId: 'ORG_HZ001',
        keyword: ''
      },
      tableData: []
    }
  },
  mounted() {
    this.loadList()
  },
  methods: {
    // 查询台账列表
    async loadList() {
      try {
        const res = await pairApi.getPairList(this.query)
        this.tableData = res
      } catch (err) {
        this.$message.error('加载台账失败')
      }
    },
    // 清空查询条件
    resetQuery() {
      this.query.keyword = ''
      this.loadList()
    },
    // 跳转工作台详情
    goWorkbench(pairId) {
      this.$router.push({ path: '/pairWorkbench', query: { pairId } })
    }
  }
}
</script>