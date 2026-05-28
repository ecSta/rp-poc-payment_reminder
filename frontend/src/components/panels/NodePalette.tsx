import type { NodeType } from '../../types';

interface PaletteItem {
  type: NodeType;
  label: string;
  icon: string;
  color: string;
  section: string;
}

const PALETTE_ITEMS: PaletteItem[] = [
  { type: 'start',         label: 'Départ',          icon: '🔬', color: '#22c55e', section: 'Structure' },
  { type: 'end',           label: 'Fin',             icon: '🏁', color: '#ef4444', section: 'Structure' },
  { type: 'wait',          label: 'Temporisation',   icon: '⏳', color: '#f59e0b', section: 'Logique' },
  { type: 'condition',     label: 'Condition',       icon: '🔀', color: '#8b5cf6', section: 'Logique' },
  { type: 'send_email',    label: 'Email',           icon: '✉️', color: '#3b82f6', section: 'Canaux' },
  { type: 'send_sms',      label: 'SMS',             icon: '💬', color: '#6366f1', section: 'Canaux' },
  { type: 'send_whatsapp', label: 'WhatsApp',        icon: '📱', color: '#14b8a6', section: 'Canaux' },
  { type: 'send_postal',   label: 'Courrier postal', icon: '📬', color: '#f97316', section: 'Canaux' },
];

const SECTIONS = ['Structure', 'Logique', 'Canaux'];

interface NodePaletteProps {
  onAddNode?: (type: NodeType) => void;
}

export function NodePalette({ onAddNode }: NodePaletteProps) {
  function onDragStart(event: React.DragEvent, type: NodeType) {
    event.dataTransfer.setData('application/reactflow', type);
    event.dataTransfer.effectAllowed = 'move';
  }

  return (
    <aside className="palette">
      {SECTIONS.map((section) => (
        <div key={section}>
          <div className="palette-section-title">{section}</div>
          {PALETTE_ITEMS.filter((i) => i.section === section).map((item) => (
            <div
              key={item.type}
              className="palette-item"
              draggable
              onDragStart={(e) => onDragStart(e, item.type)}
              onClick={() => onAddNode?.(item.type)}
              title={`Glisser-déposer ou cliquer pour ajouter — ${item.label}`}
              style={{ '--item-color': item.color } as React.CSSProperties}
            >
              <span
                className="palette-icon"
                style={{ background: item.color + '22', color: item.color }}
              >
                {item.icon}
              </span>
              {item.label}
            </div>
          ))}
          <div className="palette-divider" />
        </div>
      ))}
      <div className="palette-hint">
        Glisser un nœud sur le canvas, ou cliquer pour l'ajouter au centre.
      </div>
    </aside>
  );
}
