import { WORKFLOW_STATUS_COLORS } from './limits';

type StatusColorToken = (typeof WORKFLOW_STATUS_COLORS)[number];

const TOKEN_COLORS: Record<StatusColorToken, string> = {
  gray: '#9ca3af',
  slate: '#64748b',
  blue: '#3b82f6',
  green: '#22c55e',
  yellow: '#eab308',
  orange: '#f97316',
  red: '#ef4444',
  purple: '#a855f7',
};

/** CSS color for wf status tokens; hex values pass through. */
export function statusColorToCss(color: string): string {
  if ((WORKFLOW_STATUS_COLORS as readonly string[]).includes(color)) {
    return TOKEN_COLORS[color as StatusColorToken];
  }
  return color;
}
