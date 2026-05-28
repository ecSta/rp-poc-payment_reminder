import { Handle, Position, type NodeProps } from '@xyflow/react';
import { BaseNode } from './BaseNode';
import type { AppNode } from '../../types';

export function WaitNode({ data, selected }: NodeProps<AppNode>) {
  const days = data.params?.days ?? 1;
  const detail = `${days} jour${days > 1 ? 's' : ''}`;
  return (
    <>
      <Handle type="target" position={Position.Top} />
      <BaseNode nodeType="wait" data={data} selected={selected} icon="⏳" typeLabel="Temporisation" detail={detail}>
        <div className="condition-handles" style={{ marginTop: '.25rem' }}>
          <span>⏩ Suite</span>
          <span>💰 Paiement reçu</span>
        </div>
      </BaseNode>
      <Handle
        type="source"
        position={Position.Bottom}
        id="next"
        style={{ left: '30%', transform: 'translateX(-50%)' }}
      />
      <Handle
        type="source"
        position={Position.Bottom}
        id="payment"
        style={{ left: '70%', transform: 'translateX(-50%)' }}
      />
    </>
  );
}
