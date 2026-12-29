type CsvValue = string | number | boolean | null | undefined;

/**
 * Quote a value for CSV. Text that a spreadsheet would run as a formula gets a
 * leading apostrophe, because these values are typed by the public.
 */
export const csvCell = (value: CsvValue): string => {
  let text = value === null || value === undefined ? '' : String(value);
  if (/^\s*[=+\-@]/.test(text) || /^[\t\r\n]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
};

export const toCsv = (headers: string[], rows: CsvValue[][]): string =>
  [headers, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n');

export const downloadCsv = (content: string, filename: string): void => {
  // The byte-order mark makes Excel read names and the rupee sign correctly.
  const url = URL.createObjectURL(new Blob(['\uFEFF', content], { type: 'text/csv;charset=utf-8;' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
