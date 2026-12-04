export function statusLabel(statusName: string | null | undefined, statusCode: string): string {
  if (statusName === null || statusName === undefined || statusName === '') return statusCode;
  return statusName;
}
