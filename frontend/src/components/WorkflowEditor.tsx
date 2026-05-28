import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ReactFlow, Background, Controls, MiniMap,
  useNodesState, useEdgesState, addEdge,
  useReactFlow, BackgroundVariant,
  type Connection, type ReactFlowInstance,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { nodeTypes } from './nodes';
import { NodePalette } from './panels/NodePalette';
import { PropertiesPanel } from './panels/PropertiesPanel';
import type { AppNode, AppEdge, NodeType, WorkflowNodeData } from '../types';
import { NODE_LABELS, NODE_DEFAULT_PARAMS } from '../types';
import { createWorkflow, updateWorkflow } from '../api/workflows';
import { useNavigate } from 'react-router-dom';

const DEFAULT_START_NODE: AppNode = {
  id: 'start-1',
  type: 'start',
  position: { x: 250, y: 60 },
  data: { label: 'Examen effectué', params: {} },
};

type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

interface WorkflowEditorProps {
  workflowId?: string;
  initialName?: string;
  initialNodes?: AppNode[];
  initialEdges?: AppEdge[];
}

export function WorkflowEditor({ workflowId, initialName, initialNodes, initialEdges }: WorkflowEditorProps) {
  const navigate = useNavigate();
  const { screenToFlowPosition } = useReactFlow();
  const reactFlowWrapper = useRef<HTMLDivElement>(null);

  const [nodes, setNodes, onNodesChange] = useNodesState<AppNode>(
    initialNodes ?? [DEFAULT_START_NODE]
  );
  const [edges, setEdges, onEdgesChange] = useEdgesState<AppEdge>(
    initialEdges ?? []
  );
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [workflowName, setWorkflowName] = useState(initialName ?? 'Nouveau workflow');
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');

  useEffect(() => {
    if (initialNodes) setNodes(initialNodes);
    if (initialEdges) setEdges(initialEdges);
    if (initialName) setWorkflowName(initialName);
  }, [initialNodes, initialEdges, initialName, setNodes, setEdges]);

  const selectedNode = nodes.find((n) => n.id === selectedNodeId) ?? null;

  const onConnect = useCallback(
    (params: Connection) => {
      const label =
        params.sourceHandle === 'yes' ? 'Oui'
        : params.sourceHandle === 'no' ? 'Non'
        : params.sourceHandle === 'payment' ? '💰 Paiement reçu'
        : undefined;
      setEdges((eds) =>
        addEdge(
          {
            ...params,
            label,
            style: { strokeWidth: 2 },
            labelStyle: { fill: '#334155', fontWeight: 600, fontSize: 11 },
            labelBgStyle: { fill: '#f8fafc', fillOpacity: 0.9 },
            labelBgPadding: [4, 2] as [number, number],
          },
          eds,
        ),
      );
    },
    [setEdges],
  );

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      const type = event.dataTransfer.getData('application/reactflow') as NodeType;
      if (!type) return;
      const position = screenToFlowPosition({ x: event.clientX, y: event.clientY });
      const id = `${type}-${Date.now()}`;
      const newNode: AppNode = {
        id,
        type,
        position,
        data: {
          label: NODE_LABELS[type],
          params: { ...NODE_DEFAULT_PARAMS[type] },
        },
      };
      setNodes((nds) => [...nds, newNode]);
      setSelectedNodeId(id);
    },
    [screenToFlowPosition, setNodes],
  );

  const onAddNodeFromPalette = useCallback(
    (type: NodeType) => {
      const id = `${type}-${Date.now()}`;
      const newNode: AppNode = {
        id,
        type,
        position: { x: 250 + Math.random() * 100 - 50, y: 200 + nodes.length * 120 },
        data: {
          label: NODE_LABELS[type],
          params: { ...NODE_DEFAULT_PARAMS[type] },
        },
      };
      setNodes((nds) => [...nds, newNode]);
      setSelectedNodeId(id);
    },
    [nodes.length, setNodes],
  );

  const onNodeClick = useCallback((_: React.MouseEvent, node: AppNode) => {
    setSelectedNodeId(node.id);
  }, []);

  const onPaneClick = useCallback(() => {
    setSelectedNodeId(null);
  }, []);

  const onUpdateNode = useCallback(
    (nodeId: string, data: Partial<WorkflowNodeData>) => {
      setNodes((nds) =>
        nds.map((n) =>
          n.id === nodeId ? { ...n, data: { ...n.data, ...data } } : n,
        ),
      );
    },
    [setNodes],
  );

  const onDeleteNode = useCallback(
    (nodeId: string) => {
      setNodes((nds) => nds.filter((n) => n.id !== nodeId));
      setEdges((eds) => eds.filter((e) => e.source !== nodeId && e.target !== nodeId));
      setSelectedNodeId(null);
    },
    [setNodes, setEdges],
  );

  const onSave = useCallback(async () => {
    if (!workflowName.trim()) return;
    setSaveStatus('saving');
    try {
      const payload = {
        name: workflowName.trim(),
        nodes: nodes as unknown as object[],
        edges: edges as unknown as object[],
      };
      if (workflowId) {
        await updateWorkflow(workflowId, payload);
      } else {
        const created = await createWorkflow(payload);
        navigate(`/editor/${created.id}`, { replace: true });
      }
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 2500);
    } catch {
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 3000);
    }
  }, [workflowId, workflowName, nodes, edges, navigate]);

  return (
    <div className="editor-layout">
      {/* Top bar */}
      <div className="editor-topbar">
        <div className="editor-topbar-left">
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/')} title="Retour">
            ← Retour
          </button>
          <input
            className="editor-name-input"
            value={workflowName}
            onChange={(e) => setWorkflowName(e.target.value)}
            placeholder="Nom du workflow"
          />
        </div>
        <div className="editor-topbar-right">
          {saveStatus === 'saving' && (
            <span className="save-badge save-badge--saving">
              <span className="spinner" /> Sauvegarde…
            </span>
          )}
          {saveStatus === 'saved' && (
            <span className="save-badge save-badge--saved">✓ Sauvegardé</span>
          )}
          {saveStatus === 'error' && (
            <span className="save-badge save-badge--error">✕ Erreur</span>
          )}
          <button
            className="btn btn-primary"
            onClick={onSave}
            disabled={saveStatus === 'saving' || !workflowName.trim()}
          >
            💾 Sauvegarder
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="editor-body">
        <NodePalette onAddNode={onAddNodeFromPalette} />

        <div
          ref={reactFlowWrapper}
          style={{ flex: 1, height: '100%' }}
          onDrop={onDrop}
          onDragOver={onDragOver}
        >
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            onPaneClick={onPaneClick}
            nodeTypes={nodeTypes}
            fitView
            deleteKeyCode={['Backspace', 'Delete']}
            snapToGrid
            snapGrid={[16, 16]}
          >
            <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="#cbd5e1" />
            <Controls />
            <MiniMap
              nodeColor={(n) => {
                const colors: Record<string, string> = {
                  start: '#22c55e', end: '#ef4444', send_email: '#3b82f6',
                  send_sms: '#6366f1', send_whatsapp: '#14b8a6', send_postal: '#f97316',
                  wait: '#f59e0b', condition: '#8b5cf6',
                };
                return colors[n.type ?? ''] ?? '#94a3b8';
              }}
              maskColor="rgba(248,250,252,0.7)"
            />
          </ReactFlow>
        </div>

        <PropertiesPanel
          node={selectedNode}
          onUpdate={onUpdateNode}
          onDelete={onDeleteNode}
          onClose={() => setSelectedNodeId(null)}
        />
      </div>
    </div>
  );
}
