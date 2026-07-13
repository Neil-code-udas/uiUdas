<template>
  <div style="padding:30px">
    <!-- 【你原版的结对基础信息布局 完全不变】 -->
    <el-card v-if="pairInfo" header="结对基础信息" style="margin-bottom:20px">
      <div style="display:flex;gap:60px">
        <div>
          <p><b>结对编号：</b>{{ pairInfo.id }}</p>
          <p><b>师父：</b>{{ pairInfo.teacherName }}（{{ pairInfo.teacherAccount }}）</p>
          <p><b>徒弟：</b>{{ pairInfo.studentName }}（{{ pairInfo.studentAccount }}）</p>
        </div>
        <div>
          <p><b>生效日期：</b>{{ pairInfo.startDate }}</p>
          <p><b>到期日期：</b>{{ pairInfo.endDate }}</p>
          <p style="color:red;font-size:16px"><b>剩余带教天数：{{ pairInfo.remainDay }}天</b></p>
        </div>
      </div>
    </el-card>

    <!-- 角色操作按钮区域 -->
    <div class="btn-group" style="margin:15px 0;">
      <el-button v-if="userRole === 'STUDENT'" type="primary" icon="el-icon-edit-outline" @click="openSubmitDialog">
        提交工作材料
      </el-button>
      <el-button v-if="userRole === 'TEACHER'" type="warning" icon="el-icon-message" @click="openReviewDialog">
        填写审阅评语
      </el-button>
      <el-button v-if="userRole === 'ADMIN'" type="success" icon="el-icon-document" @click="openExamDialog">
        录入考核记录
      </el-button>
    </div>

    <!-- 彩色气泡时间轴 -->
    <el-card header="学习时间轴记录">
      <el-timeline v-if="timeLineList.length > 0">
        <el-timeline-item
          v-for="item in timeLineList"
          :key="item.id"
          :color="getLineColor(item.operateType)"
        >
          <div class="time-header">
            <span class="operate-time">{{ item.operateTime }}</span>
            <span class="operate-name">{{ item.operateUserName }}</span>
            <el-tag size="mini" :type="getTagType(item.operateType)">{{ getTypeName(item.operateType) }}</el-tag>
          </div>
          <div class="msg-bubble" :class="getBubbleClass(item.operateType)">
            <div class="msg-content">{{ item.content || '无文字描述' }}</div>
            <div v-if="item.score !== null && item.score !== ''" class="score-text">
              得分：{{ item.score }} 分
            </div>
            <div v-if="item.fileUrls && item.fileUrls.length > 0" class="file-list">
              <div class="file-title">附件：</div>
              <div class="file-item" v-for="(file, fIdx) in item.fileUrls" :key="fIdx">
                <el-link type="primary" @click="previewFile(file)">{{ file.fileName }}</el-link>
              </div>
            </div>
          </div>
        </el-timeline-item>
      </el-timeline>
      <div v-if="timeLineList.length === 0" style="text-align:center;color:#999;padding:40px 0">
        暂无结对记录，提交第一条材料开启带教记录
      </div>
    </el-card>

    <!-- 弹窗1：徒弟提交材料弹窗 -->
    <el-dialog title="提交工作材料" :visible.sync="submitDialogVisible" width="600px">
      <el-form ref="submitFormRef" :model="submitForm" label-width="100px">
        <el-form-item label="材料类型" prop="materialType" required>
          <el-select v-model="submitForm.materialType" placeholder="请选择">
            <el-option label="周工作复盘" value="WEEK"></el-option>
            <el-option label="问题清单" value="QUESTION"></el-option>
            <el-option label="月度操作月报" value="MONTH"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="内容描述" prop="content" required>
          <el-input v-model="submitForm.content" type="textarea" rows="5" placeholder="填写本周/本月工作内容、遇到的问题"></el-input>
        </el-form-item>
        <el-form-item label="上传附件">
          <el-upload
            action=""
            :file-list="submitFileList"
            list-type="text"
            :on-change="handleSubmitFileChange"
          >
            <el-button size="small" type="primary">点击上传</el-button>
          </el-upload>
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-button @click="submitDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitMaterial">提交</el-button>
      </div>
    </el-dialog>

    <!-- 弹窗2：师父审阅弹窗 -->
    <el-dialog title="填写审阅评语" :visible.sync="reviewDialogVisible" width="600px">
      <el-form ref="reviewFormRef" :model="reviewForm" label-width="100px">
        <el-form-item label="审阅评语" prop="content" required>
          <el-input v-model="reviewForm.content" type="textarea" rows="5" placeholder="对徒弟工作内容进行点评、指导建议"></el-input>
        </el-form-item>
        <el-form-item label="过程打分" prop="score" required>
          <el-input-number v-model="reviewForm.score" :min="0" :max="100" step="0.5"></el-input-number>
        </el-form-item>
        <el-form-item label="审阅附件">
          <el-upload
            action=""
            :file-list="reviewFileList"
            list-type="text"
            :on-change="handleReviewFileChange"
          >
            <el-button size="small" type="warning">上传评分表</el-button>
          </el-upload>
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-button @click="reviewDialogVisible = false">取消</el-button>
        <el-button type="warning" @click="submitReview">确认审阅</el-button>
      </div>
    </el-dialog>

    <!-- 弹窗3：管理员考核录入弹窗 -->
    <el-dialog title="录入考核记录" :visible.sync="examDialogVisible" width="600px">
      <el-form ref="examFormRef" :model="examForm" label-width="100px">
        <el-form-item label="考核类型" prop="examType" required>
          <el-select v-model="examForm.examType" placeholder="选择考核类型">
            <el-option label="半年笔试" value="HALF_YEAR_EXAM"></el-option>
            <el-option label="出师综合考核" value="GRADUATE_EXAM"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="考核说明" prop="content" required>
          <el-input v-model="examForm.content" type="textarea" rows="4"></el-input>
        </el-form-item>
        <el-form-item label="考核得分" prop="score" required>
          <el-input-number v-model="examForm.score" :min="0" :max="100" step="0.5"></el-input-number>
        </el-form-item>
        <el-form-item label="试卷/评分附件">
          <el-upload
            action=""
            :file-list="examFileList"
            list-type="text"
            :on-change="handleExamFileChange"
          >
            <el-button size="small" type="success">上传文件</el-button>
          </el-upload>
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-button @click="examDialogVisible = false">取消</el-button>
        <el-button type="success" @click="submitExam">保存考核记录</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import pairApi from '@/api/pair'
import timeLineApi from '@/api/pairTimeLine'
export default {
  name: 'PairWorkbench',
  data() {
    return {
      pairId: '',
      pairInfo: null,
      timeLineList: [],
      userRole: "STUDENT",
      // 徒弟提交弹窗
      submitDialogVisible: false,
      submitForm: { materialType: "", content: "" },
      submitFileList: [],
      submitFileUrls: [],
      // 师父审阅弹窗
      reviewDialogVisible: false,
      reviewForm: { content: "", score: 80 },
      reviewFileList: [],
      reviewFileUrls: [],
      // 管理员考核弹窗
      examDialogVisible: false,
      examForm: { examType: "", content: "", score: 80 },
      examFileList: [],
      examFileUrls: []
    }
  },
  mounted() {
    this.pairId = this.$route.query.pairId
    if (!this.pairId) {
      this.$message.error('缺少结对编号')
      this.$router.push('/pairList')
      return
    }
    this.loadDetail()
    this.loadTimeLine()
  },
  methods: {
    // 加载结对详情（沿用你原来单参数调用，不会出现400编码问题）
    async loadDetail() {
      try {
        const data = await pairApi.getPairDetail(this.pairId)
        this.pairInfo = data
      } catch (err) {
        this.$message.error('查询结对详情失败')
      }
    },
    // 加载时间轴
    async loadTimeLine() {
      try {
        const list = await timeLineApi.getTimeLineList(this.pairId)
        this.timeLineList = list
      } catch (err) {
        this.$message.error('加载时间轴失败')
      }
    },
    // 时间轴圆点颜色
    getLineColor(type) {
      const map = {
        SIGN: "#409EFF",
        STUDENT_SUBMIT: "#67C23A",
        TEACHER_REVIEW: "#E6A23C",
        EXAM_RECORD: "#909399"
      }
      return map[type] || "#ccc"
    },
    // 类型中文名称
    getTypeName(type) {
      const map = {
        SIGN: "系统签约",
        STUDENT_SUBMIT: "徒弟提交",
        TEACHER_REVIEW: "师父审阅",
        EXAM_RECORD: "考核记录"
      }
      return map[type] || "未知"
    },
    // el-tag 标签样式
    getTagType(type) {
      const map = {
        SIGN: "primary",
        STUDENT_SUBMIT: "success",
        TEACHER_REVIEW: "warning",
        EXAM_RECORD: "info"
      }
      return map[type] || "info"
    },
    // 气泡区分左/右/居中
    getBubbleClass(type) {
      if (type === "STUDENT_SUBMIT") return "bubble-left"
      if (type === "TEACHER_REVIEW") return "bubble-right"
      return "bubble-center"
    },
    // 文件预览
    previewFile(fileItem) {
      window.open(fileItem.fileUrl);
    },
    // 徒弟提交
    openSubmitDialog() {
      this.submitForm = { materialType: "", content: "" };
      this.submitFileList = [];
      this.submitFileUrls = [];
      this.submitDialogVisible = true;
    },
    handleSubmitFileChange(file, fileList) {
      this.submitFileList = fileList;
      this.submitFileUrls = fileList.map(f => ({ fileName: f.name, fileUrl: f.response.url }));
    },
    async submitMaterial() {
      await this.$refs.submitFormRef.validate();
      const params = {
        pairId: this.pairId,
        operateType: "STUDENT_SUBMIT",
        content: this.submitForm.content,
        fileUrls: this.submitFileUrls
      };
      await timeLineApi.saveLineRecord(params);
      this.$message.success("提交成功");
      this.submitDialogVisible = false;
      this.loadTimeLine();
    },
    // 师父审阅
    openReviewDialog() {
      this.reviewForm = { content: "", score: 80 };
      this.reviewFileList = [];
      this.reviewFileUrls = [];
      this.reviewDialogVisible = true;
    },
    handleReviewFileChange(file, fileList) {
      this.reviewFileList = fileList;
      this.reviewFileUrls = fileList.map(f => ({ fileName: f.name, fileUrl: f.response.url }));
    },
    async submitReview() {
      await this.$refs.reviewFormRef.validate();
      const params = {
        pairId: this.pairId,
        operateType: "TEACHER_REVIEW",
        content: this.reviewForm.content,
        score: this.reviewForm.score,
        fileUrls: this.reviewFileUrls
      };
      await timeLineApi.saveLineRecord(params);
      this.$message.success("审阅记录已保存");
      this.reviewDialogVisible = false;
      this.loadTimeLine();
    },
    // 管理员考核录入
    openExamDialog() {
      this.examForm = { examType: "", content: "", score: 80 };
      this.examFileList = [];
      this.examFileUrls = [];
      this.examDialogVisible = true;
    },
    handleExamFileChange(file, fileList) {
      this.examFileList = fileList;
      this.examFileUrls = fileList.map(f => ({ fileName: f.name, fileUrl: f.response.url }));
    },
    async submitExam() {
      await this.$refs.examFormRef.validate();
      const params = {
        pairId: this.pairId,
        operateType: "EXAM_RECORD",
        content: `${this.examForm.examType}:${this.examForm.content}`,
        score: this.examForm.score,
        fileUrls: this.examFileUrls
      };
      await timeLineApi.saveLineRecord(params);
      this.$message.success("考核记录录入成功");
      this.examDialogVisible = false;
      this.loadTimeLine();
    }
  }
}
</script>

<style scoped>
.time-header {
  margin-bottom: 8px;
}
.operate-time {
  color: #999;
  font-size: 12px;
  margin-right: 10px;
}
.operate-name {
  font-size: 13px;
  margin-right: 10px;
}
.msg-bubble {
  padding: 12px 16px;
  border-radius: 8px;
  max-width: 80%;
}
/* 徒弟 左侧绿色气泡 */
.bubble-left {
  background: #f0f9eb;
  margin-right: auto;
}
/* 师父 右侧浅橙气泡 */
.bubble-right {
  background: #fff7e6;
  margin-left: auto;
}
/* 签约、考核 居中灰色气泡 */
.bubble-center {
  background: #f5f7fa;
  margin: 0 auto;
}
.msg-content {
  font-size: 14px;
  line-height: 1.6;
}
.score-text {
  margin-top: 6px;
  color: #e6a23c;
  font-weight: 500;
}
.file-list {
  margin-top: 8px;
}
.file-title {
  font-size: 12px;
  color: #666;
}
.file-item {
  margin-top: 4px;
}
</style>