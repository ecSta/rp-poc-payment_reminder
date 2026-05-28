import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { listWorkflows, deleteWorkflow, duplicateWorkflow } from '../api/workflows';
import type { WorkflowSummary } from '../types';

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('fr-FR', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

export function HomePage() {
  const navigate = useNavigate();
  const [workflows, setWorkflows] = useState<WorkflowSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Duplicate modal state
  const [duplicatingWf, setDuplicatingWf] = useState<WorkflowSummary | null>(null);
  const [duplicateName, setDuplicateName] = useState('');
  const [duplicating, setDuplicating] = useState(false);

  async function load() {
    try {
      setLoading(true);
      setError(null);
      const data = await listWorkflows();
      setWorkflows(data);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function handleDelete(e: React.MouseEvent, id: string) {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm('Supprimer ce workflow ?')) return;
    setDeletingId(id);
    try {
      await deleteWorkflow(id);
      setWorkflows((prev) => prev.filter((w) => w.id !== id));
    } catch {
      alert('Erreur lors de la suppression');
    } finally {
      setDeletingId(null);
    }
  }

  function openDuplicateModal(e: React.MouseEvent, wf: WorkflowSummary) {
    e.preventDefault();
    e.stopPropagation();
    setDuplicateName(`${wf.name} (copie)`);
    setDuplicatingWf(wf);
  }

  async function confirmDuplicate() {
    if (!duplicatingWf || !duplicateName.trim()) return;
    setDuplicating(true);
    try {
      await duplicateWorkflow(duplicatingWf.id, duplicateName.trim());
      setDuplicatingWf(null);
      await load();
    } catch {
      alert('Erreur lors de la duplication');
    } finally {
      setDuplicating(false);
    }
  }

  function closeDuplicateModal() {
    if (duplicating) return;
    setDuplicatingWf(null);
  }

  return (
    <div className="page-content">
      <div className="home-header">
        <div>
          <div className="home-title">Workflows de relance</div>
          <div className="home-subtitle">Créez et gérez vos séquences de relance patient.</div>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/editor')}>
          + Nouveau workflow
        </button>
      </div>

      {loading && (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--slate-400)' }}>
          <span className="spinner" style={{ width: 24, height: 24, borderWidth: 3 }} />
          <div style={{ marginTop: '1rem' }}>Chargement…</div>
        </div>
      )}

      {error && (
        <div style={{ background: 'var(--red-50)', border: '1px solid var(--red-200)', borderRadius: 'var(--radius)', padding: '1rem', color: 'var(--red-700)', marginBottom: '1rem' }}>
          ⚠️ {error} — <button className="btn btn-ghost btn-sm" onClick={load}>Réessayer</button>
        </div>
      )}

      {!loading && !error && workflows.length === 0 && (
        <div className="empty-state">
          <div className="empty-state-icon">⚡</div>
          <div className="empty-state-title">Aucun workflow créé</div>
          <div className="empty-state-desc">Commencez par créer votre premier workflow de relance.</div>
          <button className="btn btn-primary" style={{ marginTop: '1rem' }} onClick={() => navigate('/editor')}>
            + Créer un workflow
          </button>
        </div>
      )}

      {!loading && workflows.length > 0 && (
        <div className="workflow-grid">
          {workflows.map((wf) => (
            <Link key={wf.id} to={`/editor/${wf.id}`} className="workflow-card">
              <div className="workflow-card-name">⚡ {wf.name}</div>
              <div className="workflow-card-meta">
                <span>Créé le {formatDate(wf.createdAt)}</span>
              </div>
              <div className="workflow-card-meta" style={{ marginTop: '.2rem' }}>
                <span>Modifié le {formatDate(wf.updatedAt)}</span>
              </div>
              <div className="workflow-card-actions">
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={(e) => { e.preventDefault(); navigate(`/editor/${wf.id}`); }}
                >
                  ✏️ Modifier
                </button>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={(e) => openDuplicateModal(e, wf)}
                  title="Dupliquer ce workflow"
                >
                  ⧉ Dupliquer
                </button>
                <button
                  className="btn btn-danger btn-sm"
                  disabled={deletingId === wf.id}
                  onClick={(e) => handleDelete(e, wf.id)}
                >
                  {deletingId === wf.id ? <span className="spinner" /> : '🗑'}
                </button>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Duplicate modal */}
      {duplicatingWf && (
        <div className="modal-overlay" onClick={closeDuplicateModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-title">⧉ Dupliquer le workflow</div>
            <div style={{ fontSize: 13, color: 'var(--slate-500)', marginBottom: '1rem' }}>
              Source : <strong>{duplicatingWf.name}</strong>
            </div>
            <div className="form-group">
              <label className="form-label">Nom du nouveau workflow</label>
              <input
                className="form-input"
                value={duplicateName}
                onChange={(e) => setDuplicateName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && confirmDuplicate()}
                placeholder="Nom du workflow dupliqué"
                autoFocus
              />
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={closeDuplicateModal} disabled={duplicating}>
                Annuler
              </button>
              <button
                className="btn btn-primary"
                onClick={confirmDuplicate}
                disabled={duplicating || !duplicateName.trim()}
              >
                {duplicating ? <><span className="spinner" /> Duplication…</> : '⧉ Dupliquer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
