export interface DnLineDraft {
  exitRequestLineId: number;
  fgLotId: string;
  qty: string;
  nonFefoReasonCode: string;
}

export function emptyDnLine(exitRequestLineId: number): DnLineDraft {
  return { exitRequestLineId, fgLotId: '', qty: '', nonFefoReasonCode: '' };
}
