export interface AllocationDraft {
  materialRequestLineId: number;
  lotId: string;
  containerId: string;
  qty: string;
  nonFefoReasonCode: string;
}

export const emptyAllocationDraft = (lineId: number): AllocationDraft => ({
  materialRequestLineId: lineId,
  lotId: '',
  containerId: '',
  qty: '',
  nonFefoReasonCode: '',
});
