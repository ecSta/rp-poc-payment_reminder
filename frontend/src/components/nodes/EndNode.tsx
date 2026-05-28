import { Handle, Position, type NodeProps } from '@xyflow/react';
import { BaseNode } from './BaseNode';
import type { AppNode } from '../../types';

export function EndNode({ data, selected }: NodeProps<AppNode>) {
  return (
    <>
      <Handle type="target" position={Position.Top} />
      <BaseNode nodeType="end" data={data} selected={selected} icon="🏁" typeLabel="Fin" />
    </>
  );
}
