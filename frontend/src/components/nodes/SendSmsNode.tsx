import { Handle, Position, type NodeProps } from '@xyflow/react';
import { BaseNode } from './BaseNode';
import type { AppNode } from '../../types';

export function SendSmsNode({ data, selected }: NodeProps<AppNode>) {
  const detail = data.params?.body
    ? data.params.body.slice(0, 40) + (data.params.body.length > 40 ? '…' : '')
    : undefined;
  return (
    <>
      <Handle type="target" position={Position.Top} />
      <BaseNode nodeType="send_sms" data={data} selected={selected} icon="💬" typeLabel="SMS" detail={detail} />
      <Handle type="source" position={Position.Bottom} />
    </>
  );
}
