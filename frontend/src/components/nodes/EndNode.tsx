import { Handle, Position, type NodeProps } from '@xyflow/react';
import { BaseNode } from './BaseNode';
import type { AppNode } from '../../types';

export function EndNode({ data, selected }: NodeProps<AppNode>) {
  const ps = data.params?.paymentStatus;
  return (
    <>
      <Handle type="target" position={Position.Top} />
      <BaseNode nodeType="end" data={data} selected={selected} icon="🏁" typeLabel="Fin">
        {ps && (
          <div className="wf-node-detail" style={{ marginTop: '.25rem' }}>
            {ps === 'paid' ? '💰 Paiement effectué' : '⏳ Paiement en attente'}
          </div>
        )}
      </BaseNode>
    </>
  );
}
