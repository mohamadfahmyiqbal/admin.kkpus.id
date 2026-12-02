import * as XLSX from "xlsx";

/**
 * Escape formula injection characters in string values
 * Prefix with single quote if value starts with =, +, -, @
 */
const sanitizeCell = (value) => {
  if (typeof value === "string" && /^[=+\-@]/.test(value)) {
    return `'${value}`;
  }
  return value;
};

/**
 * Export data to Excel with formula injection prevention
 * @param {Array} data - Array of objects to export
 * @param {string} filename - Output filename (without extension)
 */
export const exportToExcel = (data, filename = "report") => {
  if (!data || !data.length) return;

  // Sanitize all string values before export
  const sanitizedData = data.map((row) =>
    Object.fromEntries(
      Object.entries(row).map(([key, value]) => [key, sanitizeCell(value)])
    )
  );

  const worksheet = XLSX.utils.json_to_sheet(sanitizedData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Report");
  XLSX.writeFile(workbook, `${filename}.xlsx`);
};

export default exportToExcel;
export { exportToExcel as t };