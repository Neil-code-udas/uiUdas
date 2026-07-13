<template>
  <div class="ledger-container">
    <h2 class="table-title">各俱乐部收支台账（{{ year }}年）</h2>
    <el-table
      :data="tableFlatData"
      border
      size="mini"
      height="680"
      :span-method="cellSpanMethod"
      :cell-style="getRowBgStyle"
      style="width:100%;"
    >
      <!-- 固定左列：俱乐部名称 -->
      <el-table-column label="俱乐部名称" width="130" fixed="left" align="center" prop="clubName"/>

      <!-- 收入大分组 -->
      <el-table-column label="收入" align="center">
        <el-table-column label="会/经费" width="80" align="center" prop="groupType"/>
        <el-table-column label="时间" width="110" align="center" prop="incTime"/>
        <el-table-column label="科目" width="120" align="center" prop="incSubject"/>
        <el-table-column label="金额" width="110" align="right" prop="incAmount">
          <template slot-scope="{row}">
            {{ formatMoney(row.incAmount) }}
          </template>
        </el-table-column>
        <el-table-column label="小计" width="120" align="right" prop="incSubTotal">
          <template slot-scope="{row}">
            {{ formatMoney(row.incSubTotal) }}
          </template>
        </el-table-column>
      </el-table-column>

      <!-- 支出大分组 -->
      <el-table-column label="支出" align="center">
        <el-table-column label="时间" width="110" align="center" prop="outTime"/>
        <el-table-column label="会/经费" width="80" align="center" prop="outGroupType"/>
        <el-table-column label="科目" width="120" align="center" prop="outSubject"/>
        <el-table-column label="金额" width="110" align="right" prop="outAmount">
          <template slot-scope="{row}">
            {{ formatMoney(row.outAmount) }}
          </template>
        </el-table-column>
        <el-table-column label="具体内容(黄标不计入额度)" width="180" align="left" prop="outRemark"/>
        <el-table-column label="小计" width="120" align="right" prop="outSubTotal">
          <template slot-scope="{row}">
            {{ formatMoney(row.outSubTotal) }}
          </template>
        </el-table-column>
      </el-table-column>

      <!-- 结余大分组 -->
      <el-table-column label="结余" align="center">
        <el-table-column label="分项小计" width="130" align="right" prop="groupBalance">
          <template slot-scope="{row}">
            {{ formatMoney(row.groupBalance) }}
          </template>
        </el-table-column>
        <el-table-column label="年度总计" width="130" align="right" prop="yearSurplus">
          <template slot-scope="{row}">
            {{ formatMoney(row.yearSurplus) }}
          </template>
        </el-table-column>
      </el-table-column>
    </el-table>

    <!-- 底部全局汇总行 -->
    <div class="total-footer" style="margin-top:10px;padding:12px;background:#f5f7fa;border:1px solid #e4e7ed;">
      <span>全年总收入：<b>{{ formatMoney(allIncomeTotal) }}</b>　　</span>
      <span>全年总支出：<b>{{ formatMoney(allOutTotal) }}</b>　　</span>
      <span>全年场地费合计：<b>{{ formatMoney(allSiteFeeTotal) }}</b>　　</span>
      <span>全年总结余：<b style="color:#f56c6c">{{ formatMoney(allSurplusTotal) }}</b></span>
    </div>
  </div>
</template>

<script>
export default {
  name: "AccountLedger",
  data() {
    return {
      year: "",
      clubRawList: [],
      tableFlatData: [],
      allIncomeTotal: 0,
      allOutTotal: 0,
      allSiteFeeTotal: 0,
      allSurplusTotal: 0
    };
  },
  mounted() {
    // 页面加载直接请求接口
    this.fetchLedgerData('2025');
  },
  methods: {
    /**
     * POST请求 年度台账接口
     * @param {String/Number} year 查询年份
     */
 async fetchLedgerData(year) {
  try {
    const res = await this.$axios.post('/club/queryYearDetail', {
      year: year
    });
    // 关键：取 res.data 才是后端返回体
    const result = res.data;
    if (result.code === 0) {
      const data = result.data;
      this.year = data.year;
      this.clubRawList = data.clubList;
      this.allIncomeTotal = data.allIncomeTotal;
      this.allOutTotal = data.allOutTotal;
      this.allSiteFeeTotal = data.allSiteFeeTotal;
      this.allSurplusTotal = data.allSurplusTotal;
      this.flatTreeToTable();
    } else {
      this.$message.error(result.message || '台账数据查询失败');
    }
  } catch (err) {
    this.$message.error('接口请求异常，请检查网络或后端服务');
    console.error('台账请求报错：', err);
  }
},
    // 格式化金额
    formatMoney(val) {
      if (val === null || val === undefined) return "";
      return Number(val).toFixed(2);
    },
    // 行背景色区分会费/经费
    getRowBgStyle({ row }) {
      if (row.groupType === "会费") return { background: "#e8f5e8" };
      if (row.groupType === "经费") return { background: "#fffbdb" };
      return {};
    },
    // 树形数据扁平化处理
    flatTreeToTable() {
      const flatArr = [];
      this.clubRawList.forEach(club => {
        const feeRows = this.buildGroupRows(club, "会费", club.incomeFeeGroup, club.outFeeGroup, club.incomeFeeSum - club.outFeeSum);
        const fundRows = this.buildGroupRows(club, "经费", club.incomeFundGroup, club.outFundGroup, club.incomeFundSum - club.outFundSum);
        const clubAllRows = [...feeRows, ...fundRows];
        const totalClubRow = clubAllRows.length;

        clubAllRows.forEach((row, idx) => {
          row.spanClub = idx === 0 ? totalClubRow : 0;
          const groupRowCount = row.groupType === "会费" ? feeRows.length : fundRows.length;
          const groupStartIndex = row.groupType === "会费" ? 0 : feeRows.length;
          row.spanGroupType = idx === groupStartIndex ? groupRowCount : 0;
          row.spanIncSub = idx === groupStartIndex ? groupRowCount : 0;
          row.spanOutSub = idx === groupStartIndex ? groupRowCount : 0;
          row.spanGroupBalance = idx === groupStartIndex ? groupRowCount : 0;
          row.spanYearSurplus = idx === 0 ? totalClubRow : 0;
        });
        flatArr.push(...clubAllRows);
      });
      this.tableFlatData = flatArr;
    },
    // 构建会费/经费分组行
    buildGroupRows(club, groupType, incomeGroup, outGroup, groupBalance) {
      const rows = [];
      const incList = incomeGroup.detailList.length ? incomeGroup.detailList : [{ tradeTime: "", subject: "", amount: null, remark: "" }];
      const outList = outGroup.detailList.length ? outGroup.detailList : [{ tradeTime: "", subject: "", amount: null, remark: "" }];
      const maxLine = Math.max(incList.length, outList.length);
      for (let i = 0; i < maxLine; i++) {
        const incItem = incList[i] || { tradeTime: "", subject: "", amount: null, remark: "" };
        const outItem = outList[i] || { tradeTime: "", subject: "", amount: null, remark: "" };
        rows.push({
          clubName: club.clubName,
          groupType,
          incTime: incItem.tradeTime,
          incSubject: incItem.subject,
          incAmount: incItem.amount,
          incSubTotal: incomeGroup.subTotal,
          outTime: outItem.tradeTime,
          outGroupType: groupType,
          outSubject: outItem.subject,
          outAmount: outItem.amount,
          outRemark: outItem.remark,
          outSubTotal: outGroup.subTotal,
          groupBalance,
          yearSurplus: club.yearSurplus,
          spanClub: 0,
          spanGroupType: 0,
          spanIncSub: 0,
          spanOutSub: 0,
          spanGroupBalance: 0,
          spanYearSurplus: 0
        });
      }
      return rows;
    },
    // 单元格合并逻辑
    cellSpanMethod({ row, columnIndex }) {
      if (columnIndex === 0) {
        return { rowspan: row.spanClub, colspan: row.spanClub > 0 ? 1 : 0 };
      }
      if (columnIndex === 1) {
        return { rowspan: row.spanGroupType, colspan: row.spanGroupType > 0 ? 1 : 0 };
      }
      if (columnIndex === 5) {
        return { rowspan: row.spanIncSub, colspan: row.spanIncSub > 0 ? 1 : 0 };
      }
      if (columnIndex === 7) {
        return { rowspan: row.spanGroupType, colspan: row.spanGroupType > 0 ? 1 : 0 };
      }
      if (columnIndex === 11) {
        return { rowspan: row.spanOutSub, colspan: row.spanOutSub > 0 ? 1 : 0 };
      }
      if (columnIndex === 12) {
        return { rowspan: row.spanGroupBalance, colspan: row.spanGroupBalance > 0 ? 1 : 0 };
      }
      if (columnIndex === 13) {
        return { rowspan: row.spanYearSurplus, colspan: row.spanYearSurplus > 0 ? 1 : 0 };
      }
      return { rowspan: 1, colspan: 1 };
    }
  }
};
</script>

<style scoped>
.ledger-container {
  width: 100%;
}
.table-title {
  text-align: center;
  margin: 10px 0;
  font-size: 18px;
  font-weight: bold;
}
.total-footer {
  font-size: 14px;
}
::v-deep .el-table .el-table__cell.is-right {
  padding-right: 10px;
}
</style>