<template>
  <!-- 页面最外层容器 -->
  <div class="page-container">
    <!-- ========== 顶部查询表单区域 ========== -->
    <div class="search-card">
      <!-- 查询表单 -->
      <el-form
        ref="searchFormRef"
        :model="searchForm"
        inline
        size="middle"
      >
        <!-- 经营单位下拉筛选 -->
        <el-form-item label="经营单位" label-width="80px">
          <el-select
            v-model="searchForm.orgCode"
            clearable
            filterable
            placeholder="全部经营单位"
          >
            <el-option
              v-for="item in orgList"
              :key="item.code"
              :label="item.name"
              :value="item.code"
            />
          </el-select>
        </el-form-item>

        <!-- 工号/姓名远程搜索下拉 -->
        <el-form-item label="工号/姓名">
          <el-select
            v-model="searchForm.account"
            clearable
            filterable
            remote
            placeholder="输入姓名/工号搜索"
            @change="handleSearchUserSelect"
          >
            <el-option
              v-for="item in userList"
              :key="item.userCode"
              :label="item.userName"
              :value="item.userCode"
            />
          </el-select>
        </el-form-item>

        <!-- 涉密岗位程度筛选 -->
        <el-form-item label="涉密岗位程度">
          <el-select v-model="searchForm.secretLevel" clearable placeholder="全部">
            <el-option label="核心" value="核心" />
            <el-option label="重要" value="重要" />
            <el-option label="一般" value="一般" />
          </el-select>
        </el-form-item>

        <!-- 人员工作状态筛选 -->
        <el-form-item label="工作状态">
          <el-select v-model="searchForm.workStatus" clearable placeholder="全部">
            <el-option label="在岗" value="在岗" />
            <el-option label="离岗" value="离岗" />
            <el-option label="离职" value="离职" />
          </el-select>
        </el-form-item>

        <!-- 提交进度筛选 -->
        <el-form-item label="提交进度">
          <el-select v-model="searchForm.submitProgress" clearable placeholder="全部">
            <el-option label="已提交" value="已提交" />
            <el-option label="未提交" value="未提交" />
          </el-select>
        </el-form-item>

        <!-- 查询、重置按钮 -->
        <el-form-item>
          <el-button type="primary" @click="queryTableData">查询</el-button>
          <el-button @click="resetSearchForm">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- ========== 表格操作栏 + 主表格区域 ========== -->
    <div class="table-card">
      <!-- 顶部功能按钮组：新增、导入导出、批量操作、权限控制按钮 -->
      <div class="table-btn-group">
        <el-button type="primary" icon="el-icon-plus" @click="openAddDialog">新增</el-button>
        <!-- 权限按钮：发送邮件 -->
        <el-button v-if="hasPermission('邮件')" type="primary" @click="sendBatchEmail">发送邮件</el-button>
        <!-- 权限按钮：一键下载全部附件 -->
        <el-button v-if="hasPermission('下载')" type="primary" @click="downloadAllZip">一键下载</el-button>
        <!-- 权限按钮：批量导入弹窗 -->
        <el-button v-if="hasPermission('导入')" type="primary" @click="importDialogVisible = true">导入</el-button>
        <!-- 导出Excel -->
        <el-button type="primary" @click="exportTableExcel">导出</el-button>
        <!-- 权限按钮：一键批量提交数据 -->
        <el-button v-if="hasPermission('一键提交')" type="primary" @click="batchSubmitAllData">一键提交</el-button>
      </div>

      <!-- 封装通用表格组件 md-table 自带分页 -->
      <md-table
        ref="tableRef"
        :data="tableData"
        :pagination="pageConfig"
        v-loading="tableLoading"
        tableHeight="680"
        width="100%"
        @currentChange="pageNumChange"
        @sizeChange="pageSizeChange"
        @select="handleTableRowSelect"
      >
        <el-table-column label="经营单位" prop="orgName" show-overflow-tooltip />
        <el-table-column label="姓名" prop="name" show-overflow-tooltip />
        <el-table-column label="岗位" prop="post" show-overflow-tooltip />
        <el-table-column label="职务" prop="duty" show-overflow-tooltip />
        <!-- 涉密岗位类别：数字转中文文本展示 -->
        <el-table-column label="涉密岗位类别" min-width="180">
          <template slot-scope="scope">
            {{ formatSecretPostType(scope.row.secretPostType) }}
          </template>
        </el-table-column>
        <el-table-column label="涉密程度" prop="secretLevel" />
        <el-table-column label="工作状态" prop="workStatus" />
        <el-table-column label="提交进度" prop="submitProgress" />
        <!-- 操作列固定右侧 -->
        <el-table-column label="操作" width="200" fixed="right" align="center">
          <template slot-scope="scope">
            <el-button size="mini" type="primary" @click="openEditDialog(scope.row)">编辑</el-button>
            <el-button
              v-if="hasPermission('删除')"
              size="mini"
              type="danger"
              @click="handleDeleteRow(scope.row)"
            >删除</el-button>
          </template>
        </el-table-column>
      </md-table>
    </div>

    <!-- ========== 新增/编辑弹窗 ========== -->
    <md-dialog
      width="780px"
      :visible.sync="dialogVisible"
      :title="dialogType === 'add' ? '新增涉密人员' : '编辑涉密人员'"
      @close="clearDialogForm"
    >
      <el-form
        ref="dialogFormRef"
        :model="dialogForm"
        :rules="dialogFormRules"
        label-width="120px"
        inline
      >
        <el-form-item label="经营单位" prop="orgCode">
          <el-select
            v-model="dialogForm.orgCode"
            clearable
            filterable
            @change="selectOrgChange"
          >
            <el-option
              v-for="item in orgList"
              :key="item.code"
              :label="item.name"
              :value="item.code"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="姓名/工号" prop="account">
          <el-select
            v-model="dialogForm.account"
            clearable
            filterable
            remote
            @change="dialogUserSelect"
          >
            <el-option
              v-for="item in userList"
              :key="item.userCode"
              :label="item.userName"
              :value="item.userCode"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="岗位" prop="post">
          <el-input v-model="dialogForm.post" />
        </el-form-item>
        <el-form-item label="职务" prop="duty">
          <el-input v-model="dialogForm.duty" />
        </el-form-item>
        <el-form-item label="涉密岗位类别" prop="secretPostType">
          <el-select v-model="dialogForm.secretPostType">
            <el-option label="载体制作保管岗" value="1" />
            <el-option label="信息系统运维岗" value="2" />
            <el-option label="涉密项目研究岗" value="3" />
            <el-option label="定密责任人岗" value="4" />
            <el-option label="其他涉密岗" value="5" />
          </el-select>
        </el-form-item>
        <el-form-item label="涉密岗位程度" prop="secretLevel">
          <el-select v-model="dialogForm.secretLevel">
            <el-option label="核心" value="核心" />
            <el-option label="重要" value="重要" />
            <el-option label="一般" value="一般" />
          </el-select>
        </el-form-item>
        <el-form-item label="工作状态" prop="workStatus">
          <el-select v-model="dialogForm.workStatus">
            <el-option label="在岗" value="在岗" />
            <el-option label="离岗" value="离岗" />
            <el-option label="离职" value="离职" />
          </el-select>
        </el-form-item>
        <!-- 文件上传组件：保密承诺书 -->
        <el-form-item label="保密承诺书">
          <el-upload
            ref="uploadRef"
            action="fileManage/upload"
            :file-list="uploadFileList"
            :limit="5"
            :auto-upload="false"
            :on-change="handleUploadFileChange"
          >
            <el-button size="mini" type="primary">上传文件</el-button>
          </el-upload>
          <!-- 已存在的历史附件列表 -->
          <div class="old-file-list" v-if="oldFileList.length > 0">
            <div v-for="file in oldFileList" :key="file.id" class="file-item">
              <span>{{ file.originalFileName }}</span>
              <span
                class="download-text"
                @click="downloadSingleFile(file.id)"
              >下载</span>
            </div>
          </div>
          <!-- 离岗/离职提示文字 -->
          <div class="tip-text" v-if="dialogType === 'edit'">
            备注：离岗/离职人员需上传工作交接记录
          </div>
        </el-form-item>
        <!-- 底部提交按钮 -->
        <el-form-item style="width:100%;text-align:right;">
          <el-button type="primary" @click="submitDialogForm">提交</el-button>
        </el-form-item>
      </el-form>
    </md-dialog>

    <!-- ========== 批量导入弹窗 ========== -->
    <md-dialog
      width="900px"
      v-if="importDialogVisible"
      :visible.sync="importDialogVisible"
      title="涉密人员批量导入"
      @close="importDialogVisible = false"
    >
      <div class="import-tip">提示：仅支持Excel，先下载模板填写后上传</div>
      <el-button type="primary" icon="el-icon-download" @click="downloadImportTemplate">下载模板</el-button>
      <!-- 封装通用上传组件 -->
      <upload
        :apiUrl="'/secretPersonnel/import'"
        api="classifySecretManImport"
        @refresh="importSuccessRefresh"
        @close="importDialogVisible = false"
      />
    </md-dialog>
  </div>
</template>

<script>
// 接口导入
import { downloadTemplate } from "@/api/basics/common";
import MdTable from "@/components/Table";
import * as SecretApi from "@/api/basics/cnrv";
import MdDialog from "@/components/Dialog";
import { downloadXSL } from "@/libs/util";
import upload from "../components/upload1";
// 公共接口：机构、人员、权限、文件
import {
  getOrgListByType,
  getACCNameCode,
  getFileName,
  getPermission,
  fileTransferDownload
} from "@/api/basics/common";
import { fileManageDownloadZip } from "@/api/basics/internation";

export default {
  name: "SecretPersonnelManage", // 页面组件命名，便于调试
  components: {
    MdTable,
    MdDialog,
    upload
  },
  data() {
    return {
      // ===================== 查询表单数据 =====================
      searchForm: {
        orgCode: "", // 经营单位编码
        account: "", // 人员工号
        secretLevel: "", // 涉密程度
        workStatus: "", // 工作状态
        submitProgress: "" // 提交进度
      },

      // ===================== 表格相关配置 =====================
      tableData: [], // 表格数据源
      tableLoading: false, // 表格加载遮罩
      pageConfig: {
        currentPage: 1, // 当前页码
        pageSize: 20, // 每页条数
        total: 0 // 数据总条数
      },
      selectedRows: [], // 表格勾选选中行数组

      // ===================== 下拉数据源 =====================
      orgList: [], // 经营单位下拉列表
      userList: [], // 人员工号姓名下拉列表

      // ===================== 权限控制 =====================
      permissionList: [], // 当前页面拥有的权限标识数组

      // ===================== 弹窗相关：新增/编辑 =====================
      dialogVisible: false, // 弹窗显示控制
      dialogType: "", // 弹窗类型 add新增 / edit编辑
      dialogForm: {}, // 弹窗表单绑定对象
      dialogFormRules: { // 弹窗表单校验规则
        orgCode: [{ required: true, message: "请选择经营单位", trigger: "change" }],
        account: [{ required: true, message: "请选择人员", trigger: "change" }],
        post: [{ required: true, message: "请输入岗位", trigger: "blur" }],
        duty: [{ required: true, message: "请输入职务", trigger: "blur" }],
        secretPostType: [{ required: true, message: "请选择涉密岗位类别", trigger: "change" }],
        secretLevel: [{ required: true, message: "请选择涉密岗位程度", trigger: "change" }],
        workStatus: [{ required: true, message: "请选择工作状态", trigger: "change" }]
      },
      uploadFileList: [], // 当前弹窗新上传文件列表
      oldFileList: [], // 编辑时回显的历史附件

      // ===================== 批量导入弹窗 =====================
      importDialogVisible: false
    };
  },
  created() {
    // 页面初始化执行方法
    this.initPageData();
  },
  methods: {
    /**
     * 页面初始化统一入口
     */
    initPageData() {
      this.getUserOptionList(); // 获取人员下拉
      this.getOrgOptionList(); // 获取经营单位下拉
      this.getPagePermission(); // 获取页面按钮权限
      this.queryTableData(); // 查询表格第一页数据
    },

    /**
     * 查询表格数据（分页+筛选）
     */
    queryTableData() {
      this.tableLoading = true;
      const params = {
        current: this.pageConfig.currentPage,
        pageSize: this.pageConfig.pageSize,
        query: this.searchForm
      };
      SecretApi.classifySecretManQuery(params)
        .then(res => {
          if (res.code === 0) {
            this.tableData = res.data.data;
            this.pageConfig.total = res.data.total;
          }
        })
        .catch(err => {
          console.error("表格查询失败", err);
        })
        .finally(() => {
          this.tableLoading = false;
        });
    },

    /**
     * 重置查询表单
     */
    resetSearchForm() {
      this.$refs.searchFormRef.resetFields();
      // 重置页码，重新查询
      this.pageConfig.currentPage = 1;
      this.queryTableData();
    },

    /**
     * 页码切换
     * @param {Number} page 当前页
     */
    pageNumChange(page) {
      this.pageConfig.currentPage = page;
      this.queryTableData();
    },

    /**
     * 每页条数切换
     * @param {Number} size 每页条数
     */
    pageSizeChange(size) {
      this.pageConfig.pageSize = size;
      this.pageConfig.currentPage = 1;
      this.queryTableData();
    },

    /**
     * 表格勾选事件
     * @param {Array} rows 选中行集合
     */
    handleTableRowSelect(rows) {
      this.selectedRows = rows;
    },

    /**
     * 权限判断工具方法
     * @param {String} permName 权限标识
     * @returns {Boolean} 是否拥有权限
     */
    hasPermission(permName) {
      return this.permissionList.includes(permName);
    },

    /**
     * 获取当前页面按钮权限列表
     */
    getPagePermission() {
      getPermission({ path: "/classify/secretMan" })
        .then(res => {
          this.permissionList = res.data || [];
        })
        .catch(err => console.error("权限获取失败", err));
    },

    /**
     * 获取经营单位下拉选项
     */
    getOrgOptionList() {
      getOrgListByType("1")
        .then(res => {
          this.orgList = res.data || [];
        })
        .catch(err => console.error("机构下拉加载失败", err));
    },

    /**
     * 获取人员姓名工号下拉选项
     */
    getUserOptionList() {
      getACCNameCode({ query: { name: "" } })
        .then(res => {
          if (res.code === 0) {
            // 过滤admin账号
            this.userList = res.data.filter(item => item.userCode !== "admin");
          }
        })
        .catch(err => console.error("人员下拉加载失败", err));
    },

    /**
     * 格式化涉密岗位类别数字为中文说明
     * @param {String/Number} val 后端数字编码
     * @returns {String} 中文描述
     */
    formatSecretPostType(val) {
      const map = {
        1: "制作、复制、收发、保管涉密载体岗位",
        2: "涉密信息系统建设运维岗位",
        3: "涉密项目研究管理岗位",
        4: "定密责任人岗位",
        5: "其他处理涉密信息岗位"
      };
      return map[val] || "未知类型";
    },

    // ===================== 查询表单下拉选中事件 =====================
    /**
     * 查询区域人员下拉选中赋值姓名、工号
     * @param {String} userCode 选中工号
     */
    handleSearchUserSelect(userCode) {
      const target = this.userList.find(item => item.userCode === userCode);
      if (!target) return;
      this.searchForm.account = target.userCode;
      // 拆分用户名
      this.searchForm.name = target.userName.split("/")[1];
    },

    // ===================== 弹窗新增/编辑逻辑 =====================
    /**
     * 打开新增弹窗
     */
    openAddDialog() {
      this.dialogType = "add";
      // 初始化默认值
      this.dialogForm = {
        workStatus: "在岗",
        submitProgress: "已提交"
      };
      this.uploadFileList = [];
      this.oldFileList = [];
      this.dialogVisible = true;
      // 清除表单校验提示
      this.$nextTick(() => {
        this.$refs.dialogFormRef?.clearValidate();
      });
    },

    /**
     * 打开编辑弹窗，回显详情数据
     * @param {Object} row 当前编辑行数据
     */
    openEditDialog(row) {
      this.dialogType = "edit";
      this.uploadFileList = [];
      // 请求详情接口
      SecretApi.classifySecretManDetail(row.id)
        .then(res => {
          this.dialogForm = res.data;
          // 回显历史附件
          this.oldFileList = res.data.fileInfo || [];
          this.dialogVisible = true;
        })
        .catch(err => console.error("获取详情失败", err));
    },

    /**
     * 关闭弹窗清空表单
     */
    clearDialogForm() {
      this.dialogForm = {};
      this.uploadFileList = [];
      this.oldFileList = [];
      this.$refs.dialogFormRef?.clearValidate();
    },

    /**
     * 弹窗经营单位下拉切换赋值名称
     * @param {String} code 机构编码
     */
    selectOrgChange(code) {
      const org = this.orgList.find(item => item.code === code);
      if (org) this.dialogForm.orgName = org.name;
    },

    /**
     * 弹窗人员下拉选中赋值姓名、工号
     * @param {String} userCode 工号
     */
    dialogUserSelect(userCode) {
      const target = this.userList.find(item => item.userCode === userCode);
      if (!target) return;
      this.dialogForm.account = target.userCode;
      this.dialogForm.name = target.userName.split("/")[1];
    },

    /**
     * 上传文件变更监听
     * @param {Object} file 当前文件
     * @param {Array} list 文件列表
     */
    handleUploadFileChange(file, list) {
      this.uploadFileList = list;
    },

    /**
     * 弹窗表单提交（新增/编辑统一入口）
     */
    submitDialogForm() {
      // 表单校验
      this.$refs.dialogFormRef.validate(async valid => {
        if (!valid) {
          this.$message.error("请完善必填项信息");
          return;
        }
        // 新增逻辑
        if (this.dialogType === "add") {
          if (this.uploadFileList.length === 0) {
            return this.$message.error("请上传保密承诺书文件");
          }
          // 文件上传FormData
          const formData = new FormData();
          this.uploadFileList.forEach(file => {
            formData.append("files", file.raw);
          });
          formData.append("menuCode", "P00002");
          formData.append("groupLine", "OFFICE");
          // 先上传文件获取文件ID
          const fileRes = await getFileName(formData);
          if (fileRes.code !== 0) return;
          // 提交新增接口
          SecretApi.classifySecretManAdd({
            ...this.dialogForm,
            fileIds: fileRes.data,
            submitProgress: "已提交"
          }).then(() => {
            this.dialogVisible = false;
            this.$message.success("新增成功");
            this.queryTableData();
          });
        } else {
          // 编辑逻辑
          // 存在新上传文件
          if (this.uploadFileList.length > 0) {
            const formData = new FormData();
            this.uploadFileList.forEach(file => {
              formData.append("files", file.raw);
            });
            formData.append("menuCode", "P00002");
            formData.append("groupLine", "OFFICE");
            const fileRes = await getFileName(formData);
            if (fileRes.code !== 0) return;
            // 新文件ID + 原有文件ID合并
            const allFileIds = [...fileRes.data, ...this.oldFileList.map(f => f.id)];
            SecretApi.classifySecretManUpdate({
              ...this.dialogForm,
              fileIds: allFileIds,
              submitProgress: "已提交"
            }).then(() => {
              this.dialogVisible = false;
              this.$message.success("编辑成功");
              this.queryTableData();
            });
          } else {
            // 无新文件，仅传历史文件
            SecretApi.classifySecretManUpdate({
              ...this.dialogForm,
              fileIds: this.oldFileList.map(f => f.id),
              submitProgress: "已提交"
            }).then(() => {
              this.dialogVisible = false;
              this.$message.success("编辑成功");
              this.queryTableData();
            });
          }
        }
      });
    },

    /**
     * 删除单条数据
     * @param {Object} row 删除行
     */
    handleDeleteRow(row) {
      this.$confirm("确认删除该条数据？删除后无法恢复", "删除提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消"
      }).then(() => {
        const formData = new FormData();
        formData.append("id", row.id);
        SecretApi.classifySecretManDel(formData).then(() => {
          this.$message.success("删除成功");
          this.queryTableData();
        });
      }).catch(() => {});
    },

    // ===================== 批量操作、导出导入、下载 =====================
    /**
     * 一键批量提交全部数据
     */
    batchSubmitAllData() {
      this.$confirm("确认一键提交全部人员数据？", "提交提示")
        .then(() => {
          SecretApi.batchSubmit({}).then(() => {
            this.$message.success("批量提交完成");
            this.queryTableData();
          });
        }).catch(() => {});
    },

    /**
     * 批量发送邮件
     */
    sendBatchEmail() {
      SecretApi.classifySecretManSendEmail({}).then(() => {
        this.$message.success("邮件发送成功");
      });
    },

    /**
     * 一键打包下载全部附件zip
     */
    downloadAllZip() {
      SecretApi.classifySecretManOnceDownload({}).then(res => {
        const param = { idList: res.data, query: {} };
        this.downloadFileCommon(fileManageDownloadZip, param);
      });
    },

    /**
     * 表格导出Excel
     */
    exportTableExcel() {
      this.$confirm("确认导出当前筛选条件全部数据？", "导出提示")
        .then(() => {
          this.downloadFileCommon(SecretApi.classifySecretManExport, this.searchForm);
        }).catch(() => {});
    },

    /**
     * 下载导入模板
     */
    downloadImportTemplate() {
      this.$confirm("确认下载导入模板？", "模板下载")
        .then(() => {
          this.downloadFileCommon(downloadTemplate, { templateName: "SecretPersonnelImport" });
        }).catch(() => {});
    },

    /**
     * 单文件下载（弹窗历史附件）
     * @param {Number} fileId 文件ID
     */
    downloadSingleFile(fileId) {
      this.$confirm("确认下载该文件？", "下载提示")
        .then(() => {
          this.downloadFileCommon(fileTransferDownload, { id: Number(fileId) });
        }).catch(() => {});
    },

    /**
     * 文件下载通用封装方法（消除重复loading、文件名解析逻辑）
     * @param {Function} api 下载接口函数
     * @param {Object} params 接口参数
     */
    async downloadFileCommon(api, params) {
      const loading = this.$loading({
        lock: true,
        text: "文件正在生成，请稍等...",
        spinner: "el-icon-loading",
        background: "rgba(0,0,0,0.7)"
      });
      try {
        const res = await api(params);
        // 解析后端返回文件名
        const disposition = res.headers["content-disposition"];
        const fileName = window.decodeURI(disposition.split("=")[1]);
        // 调用工具下载文件
        downloadXSL({
          data: res.data,
          headers: { "content-type": "content-disposition" }
        }, fileName);
      } catch (err) {
        console.error("文件下载失败", err);
        this.$message.error("下载失败，请重试");
      } finally {
        loading.close();
      }
    },

    /**
     * 批量导入成功回调，刷新表格
     */
    importSuccessRefresh() {
      this.importDialogVisible = false;
      this.pageConfig.currentPage = 1;
      this.queryTableData();
    }
  }
};
</script>

<style lang="less" scoped>
/* 页面全局间距样式 */
.page-container {
  padding: 10px;
}
/* 查询表单卡片 */
.search-card {
  background: #fff;
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 10px;
  /deep/ .el-select, /deep/ .el-input {
    width: 180px;
  }
}
/* 表格卡片容器 */
.table-card {
  background: #fff;
  border-radius: 8px;
  padding: 0 12px 12px;
}
/* 表格顶部按钮组 */
.table-btn-group {
  padding: 10px 0;
  display: flex;
  gap: 8px;
}
/* 文件列表样式 */
.old-file-list {
  margin-top: 8px;
  .file-item {
    display: flex;
    align-items: center;
    gap: 12px;
    line-height: 26px;
  }
  .download-text {
    color: #409eff;
    cursor: pointer;
  }
}
/* 离岗离职提示文字 */
.tip-text {
  color: #f56c6c;
  margin-top: 6px;
  font-size: 12px;
}
/* 导入弹窗提示 */
.import-tip {
  color: #666;
  margin-bottom: 10px;
}
</style>