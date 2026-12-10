import { formatInteger } from '@shahyar/lib';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { toIdValue } from '../../../../shared/ids';
import { StatusChip } from '../../../../shared/ui';
import type { TraceNode } from '../../api';
import { isHiddenAttribute, TRACE_NODE_LABEL } from '../../constants';

export function TraceTreeNode({ node }: { readonly node: TraceNode }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(true);
  const labelKey = TRACE_NODE_LABEL[node.nodeType];
  const attrs = node.attributes ?? {};
  const unavailable = attrs['unavailable'] === 'true';
  const attrEntries = Object.entries(attrs).filter(
    ([key]) => key !== 'unavailable' && !isHiddenAttribute(key),
  );
  return (
    <li className="grid gap-1">
      <div className="flex flex-wrap items-center gap-2 rounded border p-2 text-sm">
        {node.children.length > 0 && (
          <button
            type="button"
            className="underline"
            onClick={() => {
              setOpen((v) => !v);
            }}
          >
            {open ? '−' : '+'}
          </button>
        )}
        <span>{labelKey === undefined ? node.nodeType : t(labelKey)}</span>
        <span dir="ltr" className="font-mono">
          {node.number ?? formatInteger(node.id)}
        </span>
        {node.label !== null && node.label !== '' && <span>{node.label}</span>}
        {node.statusCode !== null && node.statusCode !== '' && <StatusChip code={node.statusCode} />}
        {unavailable && <span className="text-amber-700">{t('traceability.unavailable')}</span>}
      </div>
      {attrEntries.length > 0 && (
        <dl className="grid gap-1 pe-6 text-xs">
          {attrEntries.map(([key, value]) => (
            <div key={key} className="grid grid-cols-[9rem_1fr] gap-2">
              <dt dir="ltr" className="font-mono">
                {key}
              </dt>
              <dd dir="ltr" className="font-mono">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      )}
      {open && node.children.length > 0 && (
        <ul className="grid gap-2 border-e pe-4">
          {node.children.map((child, index) => (
            <TraceTreeNode
              key={`${child.nodeType}-${toIdValue(child.id)}-${toIdValue(index)}`}
              node={child}
            />
          ))}
        </ul>
      )}
    </li>
  );
}
