export function isTextColumn(column: string): boolean {
  return /(^database_id|name|abbreviation)$/i.test(column);
}
