import { Handle, Position, type NodeProps } from '@xyflow/react';
import { BaseNode } from './BaseNode';
import type { AppNode } from '../../types';

export function SendEmailNode({ data, selected }: NodeProps<AppNode>) {
  const detail = data.params?.subject ? `Objet : ${data.params.subject}` : undefined;
  return (
    <>
      <Handle type="target" position={Position.Top} />
      <BaseNode nodeType="send_email" data={data} selected={selected} icon="✉️" typeLabel="Email" detail={detail} />
      <Handle type="source" position={Position.Bottom} />
    </>
  );
}
