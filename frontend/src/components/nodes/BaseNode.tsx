import { type NodeType, type WorkflowNodeData } from '../../types';

interface BaseNodeProps {
  nodeType: NodeType;
  data: WorkflowNodeData;
  selected: boolean;
  icon: string;
  typeLabel: string;
  detail?: string;
  children?: React.ReactNode;
}

export function BaseNode({ nodeType, data, selected, icon, typeLabel, detail, children }: BaseNodeProps) {
  const statusClass = data.status ? ` wf-node--status-${data.status}` : '';
  return (
    <div className={`wf-node wf-node--${nodeType}${statusClass}${selected ? ' selected' : ''}`}>
      <div className="wf-node-header">
        <span className="wf-node-icon">{icon}</span>
        <span>{typeLabel}</span>
        {data.status === 'completed' && <span style={{ marginLeft: 'auto' }}>✓</span>}
        {data.status === 'current' && <span style={{ marginLeft: 'auto' }}>▶</span>}
      </div>
      <div className="wf-node-body">
        <div className="wf-node-label">{data.label}</div>
        {detail && <div className="wf-node-detail">{detail}</div>}
        {children}
      </div>
    </div>
  );
}
