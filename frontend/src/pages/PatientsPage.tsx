import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { listPatients, confirmPayment } from '../api/patients';
import type { PatientSummary } from '../types';
import { PATIENT_STATUS_LABELS, PATIENT_STATUS_COLORS } from '../types';
import { PatientDrawer } from '../components/PatientDrawer';

export function PatientsPage() {
  const location = useLocation();
  const [patients, setPatients] = useState<PatientSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<PatientSummary | null>(null);

  useEffect(() => {
    listPatients()
      .then((list) => {
        setPatients(list);
        const openId = (location.state as { openPatientId?: string } | null)?.openPatientId;
        if (openId) {
          const match = list.find((p) => p.id === openId);
          if (match) setSelectedPatient(match);
        }
      })
      .catch((e) => setError((e as Error).message))
      .finally(() => setLoading(false));
  }, []);

  function initials(p: PatientSummary) {
    return (p.firstName[0] + p.lastName[0]).toUpperCase();
  }

  const query = search.trim().toLowerCase();
  const matchesSearch = (p: PatientSummary) => {
    if (query.length < 3) return true;
    return (
      p.firstName.toLowerCase().includes(query) ||
      p.lastName.toLowerCase().includes(query) ||
      (p.email ?? '').toLowerCase().includes(query) ||
      (p.phone ?? '').toLowerCase().includes(query)
    );
  };

  const activePatients = patients.filter((p) => !p.isCompleted && matchesSearch(p));
  const completedPatients = patients.filter((p) => p.isCompleted && matchesSearch(p));

  return (
    <div className="page-content">
      <div className="home-header">
        <div>
          <div className="home-title">Dossiers patients</div>
          <div className="home-subtitle">Visualisez la progression des patients dans leur workflow de relance.</div>
        </div>
      </div>

      {loading && (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--slate-400)' }}>
          <span className="spinner" style={{ width: 24, height: 24, borderWidth: 3 }} />
          <div style={{ marginTop: '1rem' }}>Chargement…</div>
        </div>
      )}

      {error && (
        <div style={{ background: 'var(--red-50)', border: '1px solid var(--red-200)', borderRadius: 'var(--radius)', padding: '1rem', color: 'var(--red-700)' }}>
          ⚠️ {error}
        </div>
      )}

      {!loading && !error && patients.length === 0 && (
        <div className="empty-state">
          <div className="empty-state-icon">👤</div>
          <div className="empty-state-title">Aucun patient</div>
          <div className="empty-state-desc">Lancez le seed de la base de données pour créer des patients fictifs.</div>
        </div>
      )}

      {!loading && !error && patients.length > 0 && (
        <>
          {/* Search */}
          <div style={{ marginBottom: '1.25rem' }}>
            <input
              className="form-input"
              style={{ maxWidth: 360 }}
              type="search"
              placeholder="Rechercher (nom, prénom, email, téléphone)…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {query.length > 0 && query.length < 3 && (
              <div style={{ marginTop: '.4rem', fontSize: 12, color: 'var(--slate-400)' }}>
                Saisissez au moins 3 caractères pour filtrer.
              </div>
            )}
          </div>

          {/* Active patients grid */}
          {activePatients.length === 0 && query.length >= 3 ? (
            <div className="empty-state" style={{ padding: '2rem' }}>
              <div className="empty-state-icon">🔍</div>
              <div className="empty-state-title">Aucun résultat</div>
              <div className="empty-state-desc">Aucun dossier actif ne correspond à « {search.trim()} ».</div>
            </div>
          ) : (
            <div className="patient-grid">
              {activePatients.map((p) => (
                <div key={p.id} className="patient-card" style={{ position: 'relative', cursor: 'pointer' }} onClick={() => setSelectedPatient(p)}>
                  <span
                    className="patient-status-dot"
                    style={{ background: PATIENT_STATUS_COLORS[p.status] }}
                    data-tooltip={PATIENT_STATUS_LABELS[p.status]}
                  />
                  <div className="patient-card-header">
                    <div className="patient-avatar">{initials(p)}</div>
                    <div>
                      <div className="patient-name">{p.firstName} {p.lastName}</div>
                      <div className="patient-meta">
                        {p.email ?? <em style={{ color: 'var(--slate-300)' }}>Email inconnu</em>}
                        {p.phone && ` · ${p.phone}`}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap' }}>
                    {p.hasWhatsApp && (
                      <span className="patient-badge badge-whatsapp">📱 WhatsApp</span>
                    )}
                    <span className="patient-badge badge-workflow">
                      ⚡ {p.workflow.name}
                    </span>
                  </div>
                  {p.currentNodeId && (
                    <div style={{ marginTop: '.65rem', fontSize: 12, color: 'var(--blue-600)', fontWeight: 500 }}>
                      ▶ En cours : nœud {p.currentNodeId}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Completed patients */}
          {completedPatients.length > 0 && (
            <div style={{ marginTop: '2rem' }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--slate-500)', textTransform: 'uppercase', letterSpacing: '.05em', marginBottom: '.75rem' }}>
                ✅ Dossiers terminés — {completedPatients.length}
              </div>
              <div className="patient-list-compact">
                {completedPatients.map((p) => (
                  <div key={p.id} className="patient-card-compact" style={{ cursor: 'pointer' }} onClick={() => setSelectedPatient(p)}>
                    <div className="patient-avatar patient-avatar-sm">{initials(p)}</div>
                    <div className="patient-name" style={{ flex: '0 0 auto', minWidth: 140 }}>
                      {p.firstName} {p.lastName}
                    </div>
                    <div className="patient-meta" style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {p.email ?? <em style={{ color: 'var(--slate-300)' }}>Email inconnu</em>}
                      {p.phone && ` · ${p.phone}`}
                    </div>
                    <span className="patient-badge badge-workflow" style={{ flex: '0 0 auto' }}>
                      ⚡ {p.workflow.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
      <PatientDrawer
        patient={selectedPatient}
        onClose={() => setSelectedPatient(null)}
        onConfirmPayment={async (id) => {
          await confirmPayment(id);
          const list = await listPatients();
          setPatients(list);
          setSelectedPatient(list.find((p) => p.id === id) ?? null);
        }}
      />
    </div>
  );
}
