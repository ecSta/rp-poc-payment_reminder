import { Handle, Position, type NodeProps } from '@xyflow/react';
import { BaseNode } from './BaseNode';
import type { AppNode } from '../../types';

export function WaitNode({ data, selected }: NodeProps<AppNode>) {
  const days = data.params?.days ?? 1;
  const detail = `${days} jour${days > 1 ? 's' : ''}`;
  return (
    <>
      <Handle type="target" position={Position.Top} />
      <BaseNode nodeType="wait" data={data} selected={selected} icon="⏳" typeLabel="Temporisation" detail={detail} />
      <Handle type="source" position={Position.Bottom} />
    </>
  );
}
