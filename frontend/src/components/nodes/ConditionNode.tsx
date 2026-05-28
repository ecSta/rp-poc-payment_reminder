import { Handle, Position, type NodeProps } from '@xyflow/react';
import { BaseNode } from './BaseNode';
import { CONDITION_KEYS } from '../../types';
import type { AppNode } from '../../types';

export function ConditionNode({ data, selected }: NodeProps<AppNode>) {
  const key = data.params?.conditionKey ?? '';
  const detail = CONDITION_KEYS[key] ?? key;
  return (
    <>
      <Handle type="target" position={Position.Top} />
      <BaseNode nodeType="condition" data={data} selected={selected} icon="🔀" typeLabel="Condition" detail={detail}>
        <div className="condition-handles">
          <span>✓ Oui</span>
          <span>✗ Non</span>
        </div>
      </BaseNode>
      <Handle
        type="source"
        position={Position.Bottom}
        id="yes"
        style={{ left: '30%', transform: 'translateX(-50%)' }}
      />
      <Handle
        type="source"
        position={Position.Bottom}
        id="no"
        style={{ left: '70%', transform: 'translateX(-50%)' }}
      />
    </>
  );
}
