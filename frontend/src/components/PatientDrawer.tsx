import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { PatientSummary } from '../types';
import { PATIENT_STATUS_LABELS, PATIENT_STATUS_COLORS } from '../types';

interface PatientDrawerProps {
  patient: PatientSummary | null;
  onClose: () => void;
  onConfirmPayment?: (id: string) => Promise<void>;
}

export function PatientDrawer({ patient, onClose, onConfirmPayment }: PatientDrawerProps) {
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onClose]);

  if (!patient) return null;

  function initials(p: PatientSummary) {
    return (p.firstName[0] + p.lastName[0]).toUpperCase();
  }

  return (
    <>
      <div className="drawer-overlay" onClick={onClose} />
      <div className="drawer">
        <div className="drawer-header">
          <div className="patient-avatar" style={{ width: 48, height: 48, fontSize: 17 }}>{initials(patient)}</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 17, fontWeight: 700, color: 'var(--slate-900)' }}>
              {patient.firstName} {patient.lastName}
            </div>
            <div style={{ fontSize: 12, color: 'var(--slate-400)', marginTop: 2 }}>
              Dossier #{patient.id}
            </div>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={onClose} style={{ fontSize: 18, padding: '.2rem .5rem' }}>✕</button>
        </div>

        <div className="drawer-body">
          <div className="drawer-section">
            <div className="drawer-section-title">Statut</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem' }}>
              <span style={{
                width: 10, height: 10, borderRadius: '50%',
                background: PATIENT_STATUS_COLORS[patient.status],
                display: 'inline-block', flexShrink: 0,
              }} />
              <span style={{ fontSize: 13.5, color: 'var(--slate-700)', fontWeight: 500 }}>
                {PATIENT_STATUS_LABELS[patient.status]}
              </span>
            </div>
          </div>

          <div className="drawer-section">
            <div className="drawer-section-title">Contact</div>
            <div className="drawer-info-row">
              <span className="drawer-info-label">Email</span>
              <span className="drawer-info-value">
                {patient.email ?? <em style={{ color: 'var(--slate-300)' }}>Non renseigné</em>}
              </span>
            </div>
            <div className="drawer-info-row">
              <span className="drawer-info-label">Téléphone</span>
              <span className="drawer-info-value">
                {patient.phone ?? <em style={{ color: 'var(--slate-300)' }}>Non renseigné</em>}
              </span>
            </div>
            <div className="drawer-info-row">
              <span className="drawer-info-label">WhatsApp</span>
              <span className="drawer-info-value">{patient.hasWhatsApp ? '✅ Disponible' : '—'}</span>
            </div>
          </div>

          <div className="drawer-section">
            <div className="drawer-section-title">Workflow de relance</div>
            <span className="patient-badge badge-workflow">⚡ {patient.workflow.name}</span>
            {patient.currentNodeId && (
              <div style={{ fontSize: 12, color: 'var(--blue-600)', fontWeight: 500 }}>
                ▶ En cours : nœud {patient.currentNodeId}
              </div>
            )}
            {patient.isCompleted && (
              <div style={{ fontSize: 12, color: 'var(--green-600)', fontWeight: 500 }}>
                ✅ Workflow terminé
              </div>
            )}
          </div>

          {!patient.isCompleted && onConfirmPayment && (
            <div className="drawer-section">
              <button
                className="btn btn-success"
                style={{ width: '100%', justifyContent: 'center' }}
                disabled={confirming}
                onClick={async () => {
                  setConfirming(true);
                  try {
                    await onConfirmPayment(patient.id);
                  } finally {
                    setConfirming(false);
                  }
                }}
              >
                {confirming ? '⏳ Confirmation…' : '💳 Confirmer le paiement'}
              </button>
            </div>
          )}
        </div>

        <div className="drawer-footer">
          <button
            className="btn btn-secondary"
            style={{ flex: 1 }}
            onClick={() => alert("Ouverture de l'examen (fonctionnalité à venir)")}
          >
            🔬 Consulter l'examen
          </button>
          <button
            className="btn btn-primary"
            style={{ flex: 1 }}
            onClick={() => navigate(`/patients/${patient.id}`)}
          >
            ⚡ Voir le workflow
          </button>
        </div>
      </div>
    </>
  );
}
