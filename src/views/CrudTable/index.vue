<template>
  <div class="crud-container">
    <!-- 查询区域 -->
    <el-card style="margin-bottom: 20px">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="名称">
          <el-input v-model="searchForm.name" placeholder="请输入名称"></el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" @click="getTableData">查询</el-button>
          <el-button icon="el-icon-refresh" @click="resetSearch">重置</el-button>
        </el-form-item>
        <el-form-item style="float: right">
          <el-button type="success" icon="el-icon-plus" @click="openAddDialog">新增数据</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 数据表格 -->
    <el-card>
      <el-table
        :data="tableData"
        border
        stripe
        style="width: 100%"
        v-loading="loading"
      >
        <el-table-column prop="id" label="ID" width="80" align="center" />
        <el-table-column prop="name" label="名称" align="center" />
        <el-table-column prop="desc" label="描述" align="center" />
        <el-table-column label="操作" width="180" align="center">
          <template slot-scope="scope">
            <el-button
              type="primary"
              size="mini"
              icon="el-icon-edit"
              @click="openEditDialog(scope.row)"
            >编辑</el-button>
            <el-button
              type="danger"
              size="mini"
              icon="el-icon-delete"
              @click="deleteRow(scope.row)"
            >删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="pageNum"
        :page-sizes="[10, 20, 50]"
        :page-size="pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
        style="margin-top: 20px; text-align: right"
      />
    </el-card>

    <!-- 新增/编辑弹窗 -->
    <el-dialog title="数据编辑" :visible.sync="dialogVisible" width="400px">
      <el-form :model="formData" :rules="formRules" ref="formRef" label-width="80px">
        <el-form-item prop="name" label="名称">
          <el-input v-model="formData.name" placeholder="请输入名称"></el-input>
        </el-form-item>
        <el-form-item prop="desc" label="描述">
          <el-input v-model="formData.desc" type="textarea"></el-input>
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm">确定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: "CrudTable",
  data() {
    return {
      loading: false,
      tableData: [],
      pageNum: 1,
      pageSize: 10,
      total: 0,
      searchForm: {
        name: ""
      },
      dialogVisible: false,
      formData: {
        id: null,
        name: "",
        desc: ""
      },
      formRules: {
        name: [{ required: true, message: "名称不能为空", trigger: "blur" }]
      },
      isEdit: false
    };
  },
  created() {
    this.getTableData();
  },
  methods: {
    // 1. 查询列表
    async getTableData() {
      this.loading = true;
      try {
        const res = await this.$axios.get("/api/list", {
          params: {
            pageNum: this.pageNum,
            pageSize: this.pageSize,
            name: this.searchForm.name
          }
        });
        if (res.data.code === 200) {
          this.tableData = res.data.data.records;
          this.total = res.data.data.total;
        }
      } catch (err) {
        this.$message.error("数据请求失败");
        console.error(err);
      } finally {
        this.loading = false;
      }
    },
    // 重置查询
    resetSearch() {
      this.searchForm.name = "";
      this.pageNum = 1;
      this.getTableData();
    },
    // 分页切换
    handleSizeChange(val) {
      this.pageSize = val;
      this.getTableData();
    },
    handleCurrentChange(val) {
      this.pageNum = val;
      this.getTableData();
    },
    // 打开新增弹窗
    openAddDialog() {
      this.isEdit = false;
      this.dialogVisible = true;
      this.formData = { id: null, name: "", desc: "" };
      this.$nextTick(() => {
        this.$refs.formRef.clearValidate();
      });
    },
    // 打开编辑弹窗
    openEditDialog(row) {
      this.isEdit = true;
      this.dialogVisible = true;
      this.formData = { ...row };
      this.$nextTick(() => {
        this.$refs.formRef.clearValidate();
      });
    },
    // 提交表单
    submitForm() {
      this.$refs.formRef.validate(async (valid) => {
        if (!valid) return;
        try {
          let res;
          if (this.isEdit) {
            res = await this.$axios.put("/api/update", this.formData);
          } else {
            res = await this.$axios.post("/api/add", this.formData);
          }
          if (res.data.code === 200) {
            this.$message.success(this.isEdit ? "编辑成功" : "新增成功");
            this.dialogVisible = false;
            this.getTableData();
          }
        } catch (err) {
          this.$message.error("操作失败");
        }
      });
    },
    // 删除数据
    deleteRow(row) {
      this.$confirm("确定删除该数据吗？", "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(async () => {
        const res = await this.$axios.delete(`/api/delete?id=${row.id}`);
        if (res.data.code === 200) {
          this.$message.success("删除成功");
          this.getTableData();
        }
      }).catch(() => {
        this.$message.info("已取消删除");
      });
    }
  }
};
</script>

<style scoped>
.crud-container {
  padding: 20px;
}
</style>