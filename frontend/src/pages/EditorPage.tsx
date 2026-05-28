import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ReactFlowProvider } from '@xyflow/react';
import { WorkflowEditor } from '../components/WorkflowEditor';
import { getWorkflow } from '../api/workflows';
import type { WorkflowDetail } from '../types';

export function EditorPage() {
  const { id } = useParams<{ id?: string }>();
  const [workflow, setWorkflow] = useState<WorkflowDetail | null>(null);
  const [loading, setLoading] = useState(!!id);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    setError(null);
    getWorkflow(id)
      .then(setWorkflow)
      .catch((e) => setError((e as Error).message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 'calc(100vh - 52px)', flexDirection: 'column', gap: '1rem', color: 'var(--slate-400)' }}>
        <span className="spinner" style={{ width: 28, height: 28, borderWidth: 3 }} />
        Chargement du workflow…
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 'calc(100vh - 52px)' }}>
        <div style={{ textAlign: 'center', color: 'var(--red-600)' }}>
          <div style={{ fontSize: 40, marginBottom: '1rem' }}>⚠️</div>
          <div style={{ fontWeight: 600 }}>{error}</div>
        </div>
      </div>
    );
  }

  return (
    <ReactFlowProvider>
      <WorkflowEditor
        workflowId={id}
        initialName={workflow?.name}
        initialNodes={workflow?.nodes}
        initialEdges={workflow?.edges}
      />
    </ReactFlowProvider>
  );
}
