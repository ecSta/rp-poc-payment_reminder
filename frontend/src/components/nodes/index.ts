import type { NodeTypes } from '@xyflow/react';
import { StartNode } from './StartNode';
import { EndNode } from './EndNode';
import { SendEmailNode } from './SendEmailNode';
import { SendSmsNode } from './SendSmsNode';
import { SendWhatsappNode } from './SendWhatsappNode';
import { SendPostalNode } from './SendPostalNode';
import { WaitNode } from './WaitNode';
import { ConditionNode } from './ConditionNode';

export const nodeTypes: NodeTypes = {
  start: StartNode,
  end: EndNode,
  send_email: SendEmailNode,
  send_sms: SendSmsNode,
  send_whatsapp: SendWhatsappNode,
  send_postal: SendPostalNode,
  wait: WaitNode,
  condition: ConditionNode,
};

export {
  StartNode, EndNode, SendEmailNode, SendSmsNode,
  SendWhatsappNode, SendPostalNode, WaitNode, ConditionNode,
};
