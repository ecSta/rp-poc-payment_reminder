import type { WorkflowSummary, WorkflowDetail } from '../types';

const BASE = 'http://localhost:3000';

export async function listWorkflows(): Promise<WorkflowSummary[]> {
  const res = await fetch(`${BASE}/workflows`);
  if (!res.ok) throw new Error('Erreur lors du chargement des workflows');
  return res.json();
}

export async function getWorkflow(id: string): Promise<WorkflowDetail> {
  const res = await fetch(`${BASE}/workflows/${id}`);
  if (!res.ok) throw new Error('Workflow introuvable');
  return res.json();
}

export async function createWorkflow(data: { name: string; nodes: object[]; edges: object[] }): Promise<WorkflowDetail> {
  const res = await fetch(`${BASE}/workflows`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Erreur lors de la création');
  return res.json();
}

export async function updateWorkflow(id: string, data: { name?: string; nodes?: object[]; edges?: object[] }): Promise<WorkflowDetail> {
  const res = await fetch(`${BASE}/workflows/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Erreur lors de la sauvegarde');
  return res.json();
}

export async function deleteWorkflow(id: string): Promise<void> {
  const res = await fetch(`${BASE}/workflows/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Erreur lors de la suppression');
}

export async function duplicateWorkflow(id: string, name: string): Promise<WorkflowDetail> {
  const source = await getWorkflow(id);
  return createWorkflow({
    name,
    nodes: source.nodes as unknown as object[],
    edges: source.edges as unknown as object[],
  });
}
