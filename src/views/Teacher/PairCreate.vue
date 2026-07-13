<template>
  <div class="container" style="width:700px;margin:40px auto;">
    <el-card header="新建师徒结对签约">
      <el-form ref="form" :model="form" label-width="110px">
        <el-form-item label="所属机构ID">
          <el-input v-model="form.orgId" disabled></el-input>
        </el-form-item>

        <el-form-item label="选择师父" required>
          <el-select v-model="form.teacherAccount" placeholder="下拉选择师父" style="width:100%">
            <el-option
              v-for="item in teacherList"
              :key="item.account"
              :label="`${item.name} | 工号:${item.account} | 职等${item.level}`"
              :value="item.account"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="选择徒弟" required>
          <el-select v-model="form.studentAccount" placeholder="下拉选择徒弟" style="width:100%">
            <el-option
              v-for="item in studentList"
              :key="item.account"
              :label="`${item.name} | 工号:${item.account} | 职等${item.level}`"
              :value="item.account"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="结对生效日期" required>
          <el-date-picker
            v-model="form.startDate"
            type="date"
            value-format="yyyy-MM-dd"
            placeholder="请选择生效日期"
            style="width:100%"
          />
        </el-form-item>

        <el-form-item label="承诺书文件地址">
          <el-input v-model="form.signFileUrl" placeholder="上传后回填文件链接"></el-input>
        </el-form-item>

        <el-form-item label="操作人工号">
          <el-input v-model="form.createAccount" placeholder="当前登录操作人"></el-input>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="submitCreate">提交签约</el-button>
          <el-button @click="resetForm">重置表单</el-button>
          <el-button @click="$router.push('/pairList')">返回台账列表</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script>
import pairApi from '@/api/pair'
export default {
  name: 'PairCreate',
  data() {
    return {
      orgId: 'ORG_HZ001',
      teacherList: [],
      studentList: [],
      form: {
        orgId: 'ORG_HZ001',
        teacherAccount: '',
        studentAccount: '',
        startDate: '',
        signFileUrl: '/upload/file/sign-default.pdf',
        createAccount: 'ADMIN01'
      }
    }
  },
  mounted() {
    this.loadTeacherData()
    this.loadStudentData()
  },
  methods: {
    // 加载师父下拉数据
    async loadTeacherData() {
      try {
        const res = await pairApi.getTeacherList(this.orgId)
        this.teacherList = res
      } catch (err) {
        this.$message.error('加载师父列表失败')
      }
    },
    // 加载徒弟下拉数据
    async loadStudentData() {
      try {
        const res = await pairApi.getStudentList(this.orgId)
        this.studentList = res
      } catch (err) {
        this.$message.error('加载徒弟列表失败')
      }
    },
    // 提交创建结对
    async submitCreate() {
      // 基础校验
      if (!this.form.teacherAccount) return this.$message.warning('请选择师父')
      if (!this.form.studentAccount) return this.$message.warning('请选择徒弟')
      if (!this.form.startDate) return this.$message.warning('请选择生效日期')

      try {
        const pairId = await pairApi.createPair(this.form)
        this.$message.success(`签约成功！结对编号：${pairId}`)
        // 签约成功跳转到工作台，携带结对ID
        this.$router.push({ path: '/pairWorkbench', query: { pairId } })
      } catch (err) {
        console.error('签约失败', err)
      }
    },
    // 重置表单
    resetForm() {
      this.form = {
        orgId: 'ORG_HZ001',
        teacherAccount: '',
        studentAccount: '',
        startDate: '',
        signFileUrl: '/upload/file/sign-default.pdf',
        createAccount: 'ADMIN01'
      }
    }
  }
}
</script>