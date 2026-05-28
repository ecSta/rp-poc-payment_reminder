import { Handle, Position, type NodeProps } from '@xyflow/react';
import { BaseNode } from './BaseNode';
import type { AppNode } from '../../types';

export function StartNode({ data, selected }: NodeProps<AppNode>) {
  return (
    <>
      <BaseNode nodeType="start" data={data} selected={selected} icon="🔬" typeLabel="Départ" />
      <Handle type="source" position={Position.Bottom} />
    </>
  );
}
