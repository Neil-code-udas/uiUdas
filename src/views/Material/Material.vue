<template>
  <div style="padding:20px;">
    <el-card header="办公用品出入库台账">
      <!-- 顶部操作按钮 -->
      <div style="margin-bottom:16px;">
        <el-button type="primary" @click="openMaterialDialog">新增物资</el-button>
        <el-button type="success" @click="openInDialog">物资入库</el-button>
        <el-button type="warning" @click="openOutDialog">物资出库</el-button>
        <el-button type="info" @click="exportExcel">导出流水Excel</el-button>
      </div>

      <!-- 物资库存查询 -->
      <el-form inline :model="materialQuery">
        <el-form-item label="物资名称">
          <el-input v-model="materialQuery.materialName" placeholder="搜索物资"></el-input>
        </el-form-item>
        <el-button type="primary" @click="loadMaterialList">查询库存</el-button>
      </el-form>

      <!-- 物资库存表格（带规格） -->
      <el-table :data="materialTable" border style="margin:10px 0 30px 0;">
        <el-table-column label="ID" prop="id" width="70"></el-table-column>
        <el-table-column label="物资名称" prop="materialName"></el-table-column>
        <el-table-column label="规格型号" prop="spec"></el-table-column>
        <el-table-column label="单位" prop="unit" width="80"></el-table-column>
        <el-table-column label="单价" prop="price"></el-table-column>
        <el-table-column label="当前库存" prop="stock"></el-table-column>
        <el-table-column label="存放位置" prop="location"></el-table-column>
        <el-table-column label="操作" width="140">
          <template slot-scope="scope">
            <el-button size="mini" @click="openMaterialDialog(scope.row)">编辑</el-button>
            <el-button size="mini" type="danger" @click="delMaterial(scope.row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 流水台账查询 -->
      <el-form inline :model="recordQuery">
        <el-form-item label="起止时间">
          <el-date-picker v-model="recordQuery.startTime" type="date"></el-date-picker>
          <span style="margin:0 8px">~</span>
          <el-date-picker v-model="recordQuery.endTime" type="date"></el-date-picker>
        </el-form-item>
        <el-form-item label="物资名称">
          <el-input v-model="recordQuery.materialName" placeholder="模糊查询"></el-input>
        </el-form-item>
        <el-form-item label="类型">
          <el-select v-model="recordQuery.changeType" clearable placeholder="全部">
            <el-option label="入库" value="IN"></el-option>
            <el-option label="出库" value="OUT"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="领用人">
          <el-input v-model="recordQuery.usePerson"></el-input>
        </el-form-item>
        <el-button type="primary" @click="loadRecordList">查询流水</el-button>
      </el-form>

      <!-- 出入库流水表格（展示规格） -->
      <el-table :data="recordTable" border style="margin-top:10px;">
        <el-table-column label="操作时间" prop="createTime"></el-table-column>
        <el-table-column label="物资名称" prop="materialName"></el-table-column>
        <el-table-column label="规格型号" prop="spec"></el-table-column>
        <el-table-column label="单位" prop="unit" width="80"></el-table-column>
        <el-table-column label="操作类型">
          <template slot-scope="scope">
            <span :style="scope.row.changeType === 'IN' ? 'color:green' : 'color:red'">
              {{ scope.row.changeType === 'IN' ? '入库' : '出库' }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="变动数量" prop="changeNum"></el-table-column>
        <el-table-column label="变动前库存" prop="beforeStock"></el-table-column>
        <el-table-column label="变动后库存" prop="afterStock"></el-table-column>
        <el-table-column label="领用人" prop="usePerson"></el-table-column>
        <el-table-column label="备注" prop="remark"></el-table-column>
      </el-table>
    </el-card>

    <!-- 弹窗1：新增/编辑物资（录入规格） -->
    <el-dialog title="物资信息" :visible.sync="materialDialogVisible" width="520">
      <el-form :model="materialForm" label-width="100px">
        <el-form-item label="物资名称" required>
          <el-input v-model="materialForm.materialName"></el-input>
        </el-form-item>
        <el-form-item label="规格型号">
          <el-input v-model="materialForm.spec" placeholder="无规格可留空"></el-input>
        </el-form-item>
        <el-form-item label="单位" required>
          <el-input v-model="materialForm.unit" placeholder="支/盒/本"></el-input>
        </el-form-item>
        <el-form-item label="采购单价">
          <el-input v-model="materialForm.price" type="number"></el-input>
        </el-form-item>
        <el-form-item label="存放位置">
          <el-input v-model="materialForm.location"></el-input>
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-button @click="materialDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveMaterial">保存</el-button>
      </div>
    </el-dialog>

    <!-- 弹窗2：入库弹窗（只输入名称，规格不输入） -->
    <el-dialog title="物资入库" :visible.sync="inDialogVisible" width="460">
      <el-form :model="inForm" label-width="100px">
        <el-form-item label="物资名称" required>
          <el-input v-model="inForm.materialName" placeholder="输入已建档物资名称"></el-input>
        </el-form-item>
        <el-form-item label="入库数量" required>
          <el-input v-model="inForm.num" type="number" min="0.01"></el-input>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="inForm.remark" type="textarea"></el-input>
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-button @click="inDialogVisible = false">取消</el-button>
        <el-button type="success" @click="submitIn">确认入库</el-button>
      </div>
    </el-dialog>

    <!-- 弹窗3：出库弹窗（只输入名称） -->
    <el-dialog title="物资出库" :visible.sync="outDialogVisible" width="460">
      <el-form :model="outForm" label-width="100px">
        <el-form-item label="物资名称" required>
          <el-input v-model="outForm.materialName"></el-input>
        </el-form-item>
        <el-form-item label="出库数量" required>
          <el-input v-model="outForm.num" type="number" min="0.01"></el-input>
        </el-form-item>
        <el-form-item label="领用人员" required>
          <el-input v-model="outForm.usePerson"></el-input>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="outForm.remark" type="textarea"></el-input>
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-button @click="outDialogVisible = false">取消</el-button>
        <el-button type="warning" @click="submitOut">确认出库</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import request from '@/utils/request'
import { downloadExcel } from '@/utils/excel'
export default {
  data() {
    return {
      // 物资列表
      materialTable: [],
      materialQuery: { materialName: '' },
      materialDialogVisible: false,
      materialForm: {
        id: null,
        materialName: '',
        spec: '',
        unit: '',
        price: '',
        location: ''
      },

      // 入库弹窗
      inDialogVisible: false,
      inForm: { materialName: '', num: '', remark: '' },

      // 出库弹窗
      outDialogVisible: false,
      outForm: { materialName: '', num: '', usePerson: '', remark: '' },

      // 流水台账
      recordTable: [],
      recordQuery: {
        startTime: '',
        endTime: '',
        materialName: '',
        changeType: '',
        usePerson: ''
      }
    }
  },
  mounted() {
    // this.loadMaterialList()
    // this.loadRecordList()
  },
  methods: {
    // 加载物资库存列表
    async loadMaterialList() {
      const res = await request.get('/api/material/list', { params: this.materialQuery })
      this.materialTable = res.data
    },
    // 打开新增/编辑物资弹窗
    openMaterialDialog(row) {
      this.materialDialogVisible = true
      if (row) {
        this.materialForm = { ...row }
      } else {
        this.materialForm = { id: null, materialName: '', spec: '', unit: '', price: '', location: '' }
      }
    },
    // 保存物资
    async saveMaterial() {
      if (!this.materialForm.materialName) return this.$message.warning('请输入物资名称')
      if (!this.materialForm.unit) return this.$message.warning('请输入单位')
      if (this.materialForm.id) {
        await request.post('/api/material/update', this.materialForm)
      } else {
        await request.post('/api/material/add', this.materialForm)
      }
      this.$message.success('保存成功')
      this.materialDialogVisible = false
      this.loadMaterialList()
    },
    // 删除物资
    async delMaterial(id) {
      await this.$confirm('确定删除该物资？')
      await request.get('/api/material/delete', { params: { id } })
      this.$message.success('删除成功')
      this.loadMaterialList()
    },

    // 打开入库弹窗
    openInDialog() {
      this.inDialogVisible = true
      this.inForm = { materialName: '', num: '', remark: '' }
    },
    // 提交入库
    async submitIn() {
      if (!this.inForm.materialName) return this.$message.warning('请输入物资名称')
      if (!this.inForm.num || Number(this.inForm.num) <= 0) return this.$message.warning('入库数量必须大于0')
      await request.post('/api/stock/inByName', this.inForm)
      this.$message.success('入库完成')
      this.inDialogVisible = false
      this.loadMaterialList()
      this.loadRecordList()
    },

    // 打开出库弹窗
    openOutDialog() {
      this.outDialogVisible = true
      this.outForm = { materialName: '', num: '', usePerson: '', remark: '' }
    },
    // 提交出库
    async submitOut() {
      if (!this.outForm.materialName) return this.$message.warning('请输入物资名称')
      if (!this.outForm.num || Number(this.outForm.num) <= 0) return this.$message.warning('出库数量必须大于0')
      if (!this.outForm.usePerson) return this.$message.warning('请填写领用人员')
      await request.post('/api/stock/outByName', this.outForm)
      this.$message.success('出库完成')
      this.outDialogVisible = false
      this.loadMaterialList()
      this.loadRecordList()
    },

    // 查询流水台账
    async loadRecordList() {
      const res = await request.get('/api/stock/record', { params: this.recordQuery })
      this.recordTable = res.data
    },
    // 导出Excel（包含规格型号列）
    exportExcel() {
      const arr = this.recordTable.map(item => ({
        操作时间: item.createTime,
        物资名称: item.materialName,
        规格型号: item.spec || '',
        单位: item.unit,
        类型: item.changeType === 'IN' ? '入库' : '出库',
        变动数量: item.changeNum,
        变动前库存: item.beforeStock,
        变动后库存: item.afterStock,
        领用人: item.usePerson || '',
        备注: item.remark || ''
      }))
      downloadExcel(arr, '办公用品出入库台账')
      this.$message.success('导出成功')
    }
  }
}
</script>