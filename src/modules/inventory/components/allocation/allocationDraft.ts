import type { FefoProposalLineView, FefoProposalView, MaterialRequestView } from '../../api';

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

export function fromRequest(request: MaterialRequestView): AllocationDraft[] {
  return request.lines.flatMap((line) =>
    line.allocations.length === 0
      ? []
      : line.allocations.map((alloc) => ({
          materialRequestLineId: line.id,
          lotId: String(alloc.lotId),
          containerId: alloc.containerId === null ? '' : String(alloc.containerId),
          qty: alloc.qty,
          nonFefoReasonCode: alloc.nonFefoReasonCode ?? '',
        })),
  );
}

function draftsFromProposalLine(line: FefoProposalLineView): AllocationDraft[] {
  return line.proposals.map((item) => ({
    materialRequestLineId: line.materialRequestLineId,
    lotId: String(item.lotId),
    containerId: item.containerId === null ? '' : String(item.containerId),
    qty: item.qty,
    nonFefoReasonCode: '',
  }));
}

export function fromProposal(proposal: FefoProposalView): AllocationDraft[] {
  return proposal.lines.flatMap(draftsFromProposalLine);
}

export function hasProposalRows(proposal: FefoProposalView): boolean {
  return proposal.lines.some((line) => line.proposals.length > 0);
}

export function mergeDrafts(
  request: MaterialRequestView,
  proposal: FefoProposalView | null,
): AllocationDraft[] {
  const saved = fromRequest(request);
  if (proposal === null) {
    return saved;
  }

  const proposed = fromProposal(proposal);
  return request.lines.flatMap((line) => {
    const proposalLine = proposal.lines.find((row) => row.materialRequestLineId === line.id);
    if (proposalLine !== undefined && proposalLine.proposals.length > 0) {
      return proposed.filter((draft) => draft.materialRequestLineId === line.id);
    }

    return saved.filter((draft) => draft.materialRequestLineId === line.id);
  });
}
