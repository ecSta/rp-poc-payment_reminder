import type { AppNode, NodeType, WorkflowNodeData, WorkflowNodeParams } from '../../types';
import { CONDITION_KEYS, NODE_LABELS } from '../../types';

const NODE_ICONS: Record<NodeType, string> = {
  start: '🔬', end: '🏁', send_email: '✉️', send_sms: '💬',
  send_whatsapp: '📱', send_postal: '📬', wait: '⏳', condition: '🔀',
};

interface PropsPanelProps {
  node: AppNode | null;
  onUpdate: (nodeId: string, data: Partial<WorkflowNodeData>) => void;
  onDelete: (nodeId: string) => void;
  onClose: () => void;
}

export function PropertiesPanel({ node, onUpdate, onDelete, onClose }: PropsPanelProps) {
  if (!node) {
    return (
      <aside className="props-panel">
        <div className="props-empty">
          <div className="props-empty-icon">🖱️</div>
          <div style={{ fontWeight: 600, color: 'var(--slate-600)', fontSize: 13 }}>Aucun nœud sélectionné</div>
          <div style={{ fontSize: 12 }}>Cliquez sur un nœud pour éditer ses propriétés.</div>
        </div>
      </aside>
    );
  }

  const type = node.type as NodeType;
  const params = node.data.params ?? {};

  function setParam(key: keyof WorkflowNodeParams, value: string | number) {
    onUpdate(node.id, { params: { ...params, [key]: value } });
  }

  function setLabel(value: string) {
    onUpdate(node.id, { label: value });
  }

  return (
    <aside className="props-panel">
      <div className="props-panel-header">
        <div className="props-panel-title">
          <span>{NODE_ICONS[type]}</span>
          {NODE_LABELS[type]}
        </div>
        <button className="btn btn-ghost btn-sm" onClick={onClose} title="Fermer">✕</button>
      </div>

      <div className="props-panel-body">
        <div className="form-group">
          <label className="form-label">Label affiché</label>
          <input
            className="form-input"
            value={node.data.label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Nom du nœud"
          />
        </div>

        {type === 'wait' && (
          <div className="form-group">
            <label className="form-label">Nombre de jours</label>
            <input
              className="form-input"
              type="number"
              min={1}
              value={params.days ?? 1}
              onChange={(e) => setParam('days', Math.max(1, parseInt(e.target.value) || 1))}
            />
          </div>
        )}

        {type === 'condition' && (
          <div className="form-group">
            <label className="form-label">Condition</label>
            <select
              className="form-select"
              value={params.conditionKey ?? 'has_email'}
              onChange={(e) => setParam('conditionKey', e.target.value)}
            >
              {Object.entries(CONDITION_KEYS).map(([key, label]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
            <div style={{ fontSize: 11, color: 'var(--slate-400)', marginTop: '.25rem' }}>
              Branche <strong>Oui</strong> si vrai, <strong>Non</strong> sinon.
            </div>
          </div>
        )}

        {type === 'send_email' && (
          <>
            <div className="form-group">
              <label className="form-label">Objet</label>
              <input
                className="form-input"
                value={params.subject ?? ''}
                onChange={(e) => setParam('subject', e.target.value)}
                placeholder="Objet du message"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Corps du message</label>
              <textarea
                className="form-textarea"
                value={params.body ?? ''}
                onChange={(e) => setParam('body', e.target.value)}
                placeholder="Contenu de l'email (factice)"
              />
            </div>
          </>
        )}

        {(type === 'send_sms' || type === 'send_whatsapp' || type === 'send_postal') && (
          <div className="form-group">
            <label className="form-label">Corps du message</label>
            <textarea
              className="form-textarea"
              value={params.body ?? ''}
              onChange={(e) => setParam('body', e.target.value)}
              placeholder={`Contenu du ${type === 'send_postal' ? 'courrier' : 'message'} (factice)`}
            />
          </div>
        )}

        {type === 'start' && (
          <div style={{ fontSize: 13, color: 'var(--slate-400)', textAlign: 'center', padding: '.5rem 0' }}>
            Ce nœud n'a pas de paramètres éditables.
          </div>
        )}

        {type === 'end' && (
          <div className="form-group">
            <label className="form-label">Statut de paiement</label>
            <select
              className="form-select"
              value={params.paymentStatus ?? 'pending'}
              onChange={(e) => setParam('paymentStatus', e.target.value)}
            >
              <option value="pending">⏳ Paiement en attente</option>
              <option value="paid">💰 Paiement effectué</option>
            </select>
          </div>
        )}
      </div>

      {type !== 'start' && (
        <div className="props-panel-footer">
          <button
            className="btn btn-danger btn-sm"
            style={{ width: '100%', justifyContent: 'center' }}
            onClick={() => onDelete(node.id)}
          >
            🗑 Supprimer ce nœud
          </button>
        </div>
      )}
    </aside>
  );
}
