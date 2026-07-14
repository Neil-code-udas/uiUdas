<template>
  <div class="crud-container">
    <!-- 顶部搜索操作栏 -->
    <div class="search-bar">
      <el-form :model="searchForm" inline label-width="80px">
        <el-form-item label="用户名">
          <el-input v-model="searchForm.username" placeholder="请输入用户名" clearable></el-input>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部" clearable>
            <el-option label="启用" value="1"></el-option>
            <el-option label="禁用" value="0"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadData">查询</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
      <div class="btn-group">
        <el-button type="success" @click="openAddDialog">新增</el-button>
        <el-button @click="handleExport">导出全部</el-button>
        <el-upload :before-upload="handleImport" action="" :show-file-list="false" accept=".xlsx,.xls">
          <el-button>导入Excel</el-button>
        </el-upload>
      </div>
    </div>

    <!-- 数据表格 -->
    <el-table :data="tableData" border stripe style="width: 100%; margin: 10px 0" v-loading="loading">
      <el-table-column label="序号" type="index" width="60"></el-table-column>
      <el-table-column label="用户ID" prop="id" width="100"></el-table-column>
      <el-table-column label="用户名" prop="username"></el-table-column>
      <el-table-column label="手机号" prop="phone"></el-table-column>
      <el-table-column label="状态" prop="status">
        <template slot-scope="scope">
          <el-tag :type="scope.row.status === '1' ? 'success' : 'danger'">
            {{ scope.row.status === '1' ? '启用' : '禁用' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="创建时间" prop="createTime"></el-table-column>
      <el-table-column label="操作" width="180" fixed="right">
        <template slot-scope="scope">
          <el-button size="mini" type="primary" @click="openEditDialog(scope.row)">编辑</el-button>
          <el-button size="mini" type="danger" @click="handleDelete(scope.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页组件 -->
    <el-pagination
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
      :current-page="pageNum"
      :page-sizes="[10, 20, 50, 100]"
      :page-size="pageSize"
      layout="total, sizes, prev, pager, next, jumper"
      :total="total"
    ></el-pagination>

    <!-- 新增/编辑弹窗 -->
    <el-dialog :title="dialogTitle" :visible.sync="dialogVisible" width="600px" :append-to-body="true">
      <el-form :model="formData" ref="form" :rules="formRules" label-width="100px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="formData.username"></el-input>
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="formData.phone"></el-input>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="formData.status">
            <el-radio label="1">启用</el-radio>
            <el-radio label="0">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm">确认保存</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { getStudentPage, addUser, updateUser, deleteUser, importUser } from '@/api/cynVue'
import { exportExcel, importExcel } from '@/utils/excel'

export default {
  name: 'CynBasic',
  data() {
    return {
      // 搜索条件
      searchForm: {
        username: '',
        status: null
      },
      // 分页
      pageNum: 1,
      pageSize: 10,
      total: 0,
      loading: false,
      tableData: [],
      // 弹窗控制
      dialogVisible: false,
      dialogTitle: '新增用户',
      // 表单数据
      formData: {
        id: null,
        username: '',
        phone: '',
        status: '1'
      },
      // 表单校验规则
      formRules: {
        username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
        phone: [{ required: true, message: '请输入手机号', trigger: 'blur' }]
      },
      // Excel导出表头映射
      excelHeader: [
        { label: '用户ID', prop: 'id' },
        { label: '用户名', prop: 'username' },
        { label: '手机号', prop: 'phone' },
        { label: '状态', prop: 'status' },
        { label: '创建时间', prop: 'createTime' }
      ]
    }
  },
  mounted() {
    this.loadData()
  },
  methods: {
    /**
     * 加载分页列表
     */
    async loadData() {
      this.loading = true
      try {
        const param = { current: this.pageNum, pageSize: this.pageSize, query: this.searchForm }
        console.log('查询异常1', param)
        const pageRes = await getStudentPage(param)
        console.log('查询异常2', pageRes)
        this.tableData = pageRes.data
        this.total = pageRes.total
      } catch (err) {
        console.log('查询异常', err)
      } finally {
        this.loading = false
      }
    },

    /**
     * 重置搜索条件，回到第一页刷新
     */
    resetSearch() {
      this.searchForm = { username: '', status: null }
      this.pageNum = 1
      this.loadData()
    },

    /**
     * 每页条数切换
     */
    handleSizeChange(val) {
      this.pageSize = val
      this.loadData()
    },

    /**
     * 页码切换
     */
    handleCurrentChange(val) {
      this.pageNum = val
      this.loadData()
    },

    /**
     * 打开新增弹窗
     */
    openAddDialog() {
      console.log('【点击新增按钮，方法执行了】') // 新增打印

      this.dialogTitle = '新增用户'
      this.dialogVisible = true
      // 重置表单默认值
      this.formData = { id: null, username: '', phone: '', status: '1' }
      this.$nextTick(() => {
        // 先判断表单实例存在再清除校验，杜绝undefined报错
        if (this.$refs.form) {
          this.$refs.form.clearValidate()
        }
      })
    },

    /**
     * 打开编辑弹窗
     * @param {Object} row 表格当前行数据
     */
    openEditDialog(row) {
      this.dialogTitle = '编辑用户'
      this.dialogVisible = true
      // 标准深拷贝，隔离表单与表格原始数据，支持嵌套对象
      this.formData = JSON.parse(JSON.stringify(row))
      this.$nextTick(() => {
        if (this.$refs.form) {
          this.$refs.form.clearValidate()
        }
      })
    },

    /**
     * 提交表单（新增/编辑复用）
     */
    submitForm() {
      this.$refs.form.validate(async valid => {
        if (!valid) return
        try {
          if (this.formData.id) {
            await updateUser(this.formData)
            this.$message.success('编辑成功')
          } else {
            await addUser(this.formData)
            this.$message.success('新增成功')
          }
          this.dialogVisible = false
          this.loadData()
        } catch (err) {
          this.$message.error('保存失败')
          console.error('保存接口报错：', err)
        }
      })
    },

    /**
     * 删除单行数据
     * @param {Object} row 行对象
     */
    handleDelete(row) {
      this.$confirm('确定删除该用户？删除后数据无法恢复', '操作提示', {
        type: 'warning'
      })
        .then(async () => {
          await deleteUser(row.id)
          this.$message.success('删除成功')
          this.loadData()
        })
        .catch(() => {
          // 用户取消删除，无需处理
        })
    },

    /**
     * 导出Excel
     */
    handleExport() {
      exportExcel(this.tableData, this.excelHeader, '用户数据列表')
    },

    /**
     * 导入Excel文件
     * @param {File} file 上传文件对象
     */
    async handleImport(file) {
      try {
        const parseList = await importExcel(file)
        await importUser(parseList)
        this.$message.success('导入成功，已刷新数据')
        this.loadData()
      } catch (err) {
        this.$message.error('导入失败，请检查文件格式或后端服务')
        console.error('导入报错：', err)
      }
      // 阻止自动上传
      return false
    }
  }
}
</script>

<style scoped>
.crud-container {
  padding: 20px;
  max-width: 1600px;
  margin: 0 auto;
}
.search-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}
.btn-group {
  display: flex;
  gap: 10px;
}
.dialog-footer {
  text-align: right;
}
</style>
