<template>
  <div class="container" style="padding:30px;width:820px;margin:0 auto;">
    <h2>俱乐部台账邮件提醒配置</h2>

    <el-form :model="form" label-width="140px" ref="ruleForm">
      <!-- 总开关 -->
      <el-form-item label="开启定时提醒">
        <el-switch v-model="form.enableRemind" active-value="1" inactive-value="0" @change="handleSwitch"></el-switch>
      </el-form-item>

      <template v-if="form.enableRemind === 1">
        <!-- 发送时间 -->
        <el-form-item label="每日发送时间">
          <el-time-picker v-model="form.sendTime" value-format="HH:mm" format="HH:mm"></el-time-picker>
        </el-form-item>

        <!-- 周期类型下拉 -->
        <el-form-item label="提醒周期">
          <el-select v-model="form.periodType" placeholder="请选择周期">
            <el-option label="每天" value="DAY"></el-option>
            <el-option label="每周固定星期" value="WEEK"></el-option>
            <el-option label="每月固定日期" value="MONTH"></el-option>
          </el-select>
        </el-form-item>

        <!-- 每周：选择星期 -->
        <el-form-item label="每周星期几" v-if="form.periodType === 'WEEK'">
          <el-select v-model="form.weekDay">
            <el-option label="周一" value="1"></el-option>
            <el-option label="周二" value="2"></el-option>
            <el-option label="周三" value="3"></el-option>
            <el-option label="周四" value="4"></el-option>
            <el-option label="周五" value="5"></el-option>
            <el-option label="周六" value="6"></el-option>
            <el-option label="周日" value="7"></el-option>
          </el-select>
        </el-form-item>

        <!-- 每月：几号 -->
        <el-form-item label="每月几号发送" v-if="form.periodType === 'MONTH'">
          <el-input-number v-model="form.monthDay" min="1" max="31"></el-input-number>
          <span style="color:#999;margin-left:10px">填写31号自动适配当月最后一天</span>
        </el-form-item>

        <!-- 实时预览中文规则，小白一眼看懂 -->
        <el-form-item label="当前生效规则">
          <span style="color:#409EFF;font-size:14px">{{ ruleDesc }}</span>
        </el-form-item>
      </template>

      <el-form-item>
        <el-button type="primary" @click="submitSave">保存配置</el-button>
        <el-button @click="resetForm">重置</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
/**
 * 根据页面选择自动生成cron表达式 + 中文描述
 */
function buildCronAndDesc(params) {
  const { sendTime, periodType, weekDay, monthDay } = params;
  if (!sendTime) return { cron: "", desc: "" };
  const [hour, minute] = sendTime.split(":");
  let cron = "";
  let desc = "";
  const weekEnMap = {1:"MON",2:"TUE",3:"WED",4:"THU",5:"FRI",6:"SAT",7:"SUN"};
  const weekCnMap = {1:"一",2:"二",3:"三",4:"四",5:"五",6:"六",7:"日"};

  if (periodType === "DAY") {
    cron = `0 ${minute} ${hour} * * ?`;
    desc = `每天 ${sendTime} 自动发送台账提醒邮件`;
  } else if (periodType === "WEEK") {
    cron = `0 ${minute} ${hour} ? * ${weekEnMap[weekDay]}`;
    desc = `每周周${weekCnMap[weekDay]} ${sendTime} 自动发送台账提醒邮件`;
  } else if (periodType === "MONTH") {
    if (monthDay === 31) {
      cron = `0 ${minute} ${hour} L * ?`;
      desc = `每月最后一天 ${sendTime} 自动发送台账提醒邮件`;
    } else {
      cron = `0 ${minute} ${hour} ${monthDay} * ?`;
      desc = `每月${monthDay}日 ${sendTime} 自动发送台账提醒邮件`;
    }
  }
  return { cron, desc };
}

export default {
  data() {
    return {
      ruleDesc: "",
      form: {
        enableRemind: 1,
        sendTime: "09:00",
        periodType: "DAY",
        weekDay: 3,
        monthDay: 15,
        // 提交后端字段
        remindCron: "",
        remindDesc: "",
        remindParamJson: ""
      }
    };
  },
  watch: {
    form: {
      deep: true,
      handler() {
        this.refreshPreview();
      }
    }
  },
  mounted() {
    this.refreshPreview();
  },
  methods: {
    // 实时刷新预览文案
    refreshPreview() {
      if (this.form.enableRemind !== 1) {
        this.ruleDesc = "";
        return;
      }
      const res = buildCronAndDesc(this.form);
      this.ruleDesc = res.desc;
    },
    handleSwitch() {
      this.refreshPreview();
    },
    // 重置表单
    resetForm() {
      this.form = {
        enableRemind: 1,
        sendTime: "09:00",
        periodType: "DAY",
        weekDay: 3,
        monthDay: 15,
        remindCron: "",
        remindDesc: "",
        remindParamJson: ""
      };
    },
    // 提交保存
    submitSave() {
      if (this.form.enableRemind === 0) {
        // 关闭提醒，全部定时字段置空
        this.form.remindCron = "";
        this.form.remindDesc = "不提醒";
        this.form.remindParamJson = "";
      } else {
        const { cron, desc } = buildCronAndDesc(this.form);
        this.form.remindCron = cron;
        this.form.remindDesc = desc;
        // 原始配置JSON存入数据库，编辑回显专用
        this.form.remindParamJson = JSON.stringify({
          sendTime: this.form.sendTime,
          periodType: this.form.periodType,
          weekDay: this.form.weekDay,
          monthDay: this.form.monthDay
        });
      }
      // 请求后端接口
      console.log("提交后端参数：", this.form);
      this.$message.success("提醒配置保存成功！");
    }
  }
}
</script>