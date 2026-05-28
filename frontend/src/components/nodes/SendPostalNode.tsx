import { Handle, Position, type NodeProps } from '@xyflow/react';
import { BaseNode } from './BaseNode';
import type { AppNode } from '../../types';

export function SendPostalNode({ data, selected }: NodeProps<AppNode>) {
  return (
    <>
      <Handle type="target" position={Position.Top} />
      <BaseNode nodeType="send_postal" data={data} selected={selected} icon="📬" typeLabel="Courrier postal" />
      <Handle type="source" position={Position.Bottom} />
    </>
  );
}
