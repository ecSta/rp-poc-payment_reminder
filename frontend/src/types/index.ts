import type { Node, Edge } from '@xyflow/react';

export type NodeType =
  | 'start'
  | 'send_email'
  | 'send_sms'
  | 'send_whatsapp'
  | 'send_postal'
  | 'wait'
  | 'condition'
  | 'end';

export type NodeStatus = 'completed' | 'current' | 'upcoming';

export interface WorkflowNodeParams {
  days?: number;
  subject?: string;
  body?: string;
  conditionKey?: string;
  paymentStatus?: 'pending' | 'paid';
}

export interface WorkflowNodeData extends Record<string, unknown> {
  label: string;
  params?: WorkflowNodeParams;
  status?: NodeStatus;
}

export type AppNode = Node<WorkflowNodeData, NodeType>;
export type AppEdge = Edge;

export interface WorkflowSummary {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface WorkflowDetail extends WorkflowSummary {
  nodes: AppNode[];
  edges: AppEdge[];
}

export type PatientReminderStatus = 'waiting' | 'reminded_once' | 'reminded_multiple';

export const PATIENT_STATUS_LABELS: Record<PatientReminderStatus, string> = {
  waiting: 'En attente — aucune relance envoyée',
  reminded_once: '1 relance déjà envoyée',
  reminded_multiple: '2 relances ou plus envoyées',
};

export const PATIENT_STATUS_COLORS: Record<PatientReminderStatus, string> = {
  waiting: 'var(--blue-500)',
  reminded_once: 'var(--amber-500)',
  reminded_multiple: 'var(--red-500)',
};

export interface PatientSummary {
  id: string;
  firstName: string;
  lastName: string;
  email?: string | null;
  phone?: string | null;
  hasWhatsApp: boolean;
  currentNodeId?: string | null;
  workflowId: string;
  workflow: { id: string; name: string };
  status: PatientReminderStatus;
  isCompleted: boolean;
}

export interface PatientDetail extends PatientSummary {
  completedNodeIds: string[];
  workflow: WorkflowDetail;
}

export const CONDITION_KEYS: Record<string, string> = {
  has_email: "L'email du patient est connu",
  has_phone: 'Le téléphone est connu',
  has_whatsapp: 'Le patient a WhatsApp',
  email_bounced: "Le dernier email a rebondi",
  email_opened: "Le dernier email a été ouvert",
  sms_delivered: 'Le dernier SMS a été délivré',
};

export const NODE_LABELS: Record<NodeType, string> = {
  start: 'Examen effectué',
  send_email: 'Envoi Email',
  send_sms: 'Envoi SMS',
  send_whatsapp: 'Envoi WhatsApp',
  send_postal: 'Envoi Courrier postal',
  wait: 'Attendre X jours',
  condition: 'Condition',
  end: 'Fin',
};

export const NODE_DEFAULT_PARAMS: Record<NodeType, WorkflowNodeParams> = {
  start: {},
  send_email: { subject: '', body: '' },
  send_sms: { body: '' },
  send_whatsapp: { body: '' },
  send_postal: { body: '' },
  wait: { days: 1 },
  condition: { conditionKey: 'has_email' },
  end: { paymentStatus: 'pending' },
};
