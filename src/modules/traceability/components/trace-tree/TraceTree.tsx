import type { TraceNode } from '../../api';
import { TraceTreeNode } from './TraceTreeNode';

export function TraceTree({ root }: { readonly root: TraceNode }) {
  return (
    <ul className="grid gap-2">
      <TraceTreeNode node={root} />
    </ul>
  );
}
