import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ReactFlow, Background, Controls, MiniMap,
  BackgroundVariant,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { nodeTypes } from '../components/nodes';
import { getPatient } from '../api/patients';
import type { PatientDetail, AppNode, NodeStatus } from '../types';

function buildNodesWithStatus(patient: PatientDetail): AppNode[] {
  const completed = new Set(patient.completedNodeIds);
  return patient.workflow.nodes.map((node): AppNode => {
    let status: NodeStatus;
    if (completed.has(node.id)) {
      status = 'completed';
    } else if (node.id === patient.currentNodeId) {
      status = 'current';
    } else {
      status = 'upcoming';
    }
    return {
      ...node,
      data: { ...node.data, status },
      draggable: false,
      selectable: false,
    } as AppNode;
  });
}

export function PatientDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [patient, setPatient] = useState<PatientDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    getPatient(id)
      .then(setPatient)
      .catch((e) => setError((e as Error).message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 'calc(100vh - 52px)', flexDirection: 'column', gap: '1rem', color: 'var(--slate-400)' }}>
        <span className="spinner" style={{ width: 28, height: 28, borderWidth: 3 }} />
        Chargement du dossier patient…
      </div>
    );
  }

  if (error || !patient) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 'calc(100vh - 52px)' }}>
        <div style={{ textAlign: 'center', color: 'var(--red-600)' }}>
          <div style={{ fontSize: 40, marginBottom: '1rem' }}>⚠️</div>
          <div style={{ fontWeight: 600 }}>{error ?? 'Patient introuvable'}</div>
          <Link to="/patients" className="btn btn-secondary" style={{ marginTop: '1rem', display: 'inline-flex' }}>
            ← Retour aux patients
          </Link>
        </div>
      </div>
    );
  }

  const nodesWithStatus = buildNodesWithStatus(patient);
  const completedCount = patient.completedNodeIds.length;
  const totalCount = patient.workflow.nodes.length;

  return (
    <div className="patient-detail-layout">
      <div className="patient-detail-header">
        <Link to="/patients" state={{ openPatientId: patient.id }} className="btn btn-ghost btn-sm">← Retour</Link>
        <div className="patient-avatar" style={{ width: 44, height: 44, fontSize: 17 }}>
          {(patient.firstName[0] + patient.lastName[0]).toUpperCase()}
        </div>
        <div className="patient-detail-info">
          <div className="patient-detail-name">{patient.firstName} {patient.lastName}</div>
          <div className="patient-detail-sub">
            {patient.email ?? <em>Email inconnu</em>}
            {patient.phone && ` · ${patient.phone}`}
            {patient.hasWhatsApp && ' · 📱 WhatsApp'}
          </div>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '.25rem' }}>
          <span className="patient-badge badge-workflow">⚡ {patient.workflow.name}</span>
          <span style={{ fontSize: 12, color: 'var(--slate-500)' }}>
            {completedCount} / {totalCount} étapes franchies
          </span>
        </div>
      </div>

      <div className="patient-flow-container">
        <ReactFlow
          nodes={nodesWithStatus}
          edges={patient.workflow.edges}
          nodeTypes={nodeTypes}
          fitView
          nodesDraggable={false}
          nodesConnectable={false}
          elementsSelectable={false}
          zoomOnDoubleClick={false}
        >
          <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="#cbd5e1" />
          <Controls showInteractive={false} />
          <MiniMap
            nodeColor={(n) => {
              const statusColors: Record<string, string> = {
                completed: '#22c55e', current: '#3b82f6', upcoming: '#cbd5e1',
              };
              const data = n.data as { status?: string };
              return statusColors[data?.status ?? ''] ?? '#94a3b8';
            }}
            maskColor="rgba(248,250,252,0.7)"
          />
        </ReactFlow>

        {/* Legend overlay */}
        <div style={{ position: 'absolute', top: 12, right: 12, zIndex: 10 }}>
          <div className="progress-legend">
            <span><span className="legend-dot" style={{ background: '#22c55e' }} />Étape franchie</span>
            <span><span className="legend-dot" style={{ background: '#3b82f6' }} />Étape courante</span>
            <span><span className="legend-dot" style={{ background: '#cbd5e1' }} />À venir</span>
          </div>
        </div>
      </div>
    </div>
  );
}
