// src/utils/excel.js
import XLSX from 'xlsx'

export function downloadExcel(jsonData, fileName) {
  const sheet = XLSX.utils.json_to_sheet(jsonData)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, sheet, '台账')
  XLSX.writeFile(wb, `${fileName}.xlsx`)
}