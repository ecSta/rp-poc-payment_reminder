import type { PatientSummary, PatientDetail } from '../types';

const BASE = 'http://localhost:3000';

export async function listPatients(): Promise<PatientSummary[]> {
  const res = await fetch(`${BASE}/patients`);
  if (!res.ok) throw new Error('Erreur lors du chargement des patients');
  return res.json();
}

export async function getPatient(id: string): Promise<PatientDetail> {
  const res = await fetch(`${BASE}/patients/${id}`);
  if (!res.ok) throw new Error('Patient introuvable');
  return res.json();
}

export async function confirmPayment(id: string): Promise<PatientDetail> {
  const res = await fetch(`${BASE}/patients/${id}/confirm-payment`, { method: 'PATCH' });
  if (!res.ok) throw new Error('Erreur lors de la confirmation du paiement');
  return res.json();
}
