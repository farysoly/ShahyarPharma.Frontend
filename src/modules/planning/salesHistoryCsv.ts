/** Count data rows in a CSV/TSV paste (header excluded). */
export function countCsvDataRows(text: string): number {
  const lines = text
    .replaceAll('\r\n', '\n')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '');
  return Math.max(0, lines.length - 1);
}

export function downloadTextFile(fileName: string, contents: string, mime: string): void {
  const blob = new Blob([contents], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}
