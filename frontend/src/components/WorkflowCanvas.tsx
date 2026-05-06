import React, { useState, useCallback, useRef } from 'react';

interface CanvasNode {
  id: string;
  type: string;
  x: number;
  y: number;
  label: string;
  config: Record<string, unknown>;
}

interface CanvasEdge {
  id: string;
  source: string;
  target: string;
}

interface WorkflowCanvasProps {
  nodes: CanvasNode[];
  setNodes: (nodes: CanvasNode[]) => void;
  edges: CanvasEdge[];
  setEdges: (edges: CanvasEdge[]) => void;
  selectedNode: CanvasNode | null;
  setSelectedNode: React.Dispatch<React.SetStateAction<CanvasNode | null>>;
}

const nodeColors: Record<string, string> = {
  start: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
  end: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
  code: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
  mcp: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
  condition: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
};

const nodeIcons: Record<string, string> = {
  start: '▶',
  end: '■',
  code: '</>',
  mcp: '🔗',
  condition: '?',
};

export const WorkflowCanvas: React.FC<WorkflowCanvasProps> = ({
  nodes,
  setNodes,
  edges,
  setEdges,
  selectedNode,
  setSelectedNode,
}) => {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState<string | null>(null);
  const [connecting, setConnecting] = useState<string | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const type = e.dataTransfer.getData('application/reactflow');
      if (!type || !canvasRef.current) return;

      const rect = canvasRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left - 75;
      const y = e.clientY - rect.top - 40;

      const labelMap: Record<string, string> = {
        'start': '开始',
        'end': '结束',
        'code': '代码',
        'mcp': 'MCP',
        'condition': '条件',
      };

      const newNode: CanvasNode = {
        id: `${type}-${Date.now()}`,
        type,
        x: Math.max(0, x),
        y: Math.max(0, y),
        label: labelMap[type] || type,
        config: {},
      };

      const newNodes = [...nodes, newNode];
      setNodes(newNodes);
    },
    [nodes, setNodes]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!canvasRef.current) return;
    
    const rect = canvasRef.current.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });

    if (!dragging || !canvasRef.current) return;

    const x = Math.max(0, e.clientX - rect.left - 75);
    const y = Math.max(0, e.clientY - rect.top - 40);

    const newNodes = nodes.map((node) =>
      node.id === dragging ? { ...node, x, y } : node
    );
    setNodes(newNodes);
  }, [dragging, nodes, setNodes]);

  const handleMouseUp = () => {
    setDragging(null);
    setConnecting(null);
  };

  const handleCanvasClick = () => {
    setSelectedNode(null);
    setConnecting(null);
  };

  const handleNodeMouseDown = (e: React.MouseEvent, node: CanvasNode) => {
    e.stopPropagation();
    setSelectedNode(node);
    setDragging(node.id);
  };

  const handleConnectStart = (e: React.MouseEvent, nodeId: string) => {
    e.stopPropagation();
    setConnecting(nodeId);
  };

  const handleConnectEnd = (e: React.MouseEvent, targetNodeId: string) => {
    e.stopPropagation();
    if (connecting && connecting !== targetNodeId) {
      const newEdge: CanvasEdge = {
        id: `edge-${connecting}-${targetNodeId}-${Date.now()}`,
        source: connecting,
        target: targetNodeId,
      };
      const newEdges = [...edges, newEdge];
      setEdges(newEdges);
    }
    setConnecting(null);
  };

  const getNodePosition = (nodeId: string) => {
    const node = nodes.find((n) => n.id === nodeId);
    return node ? { x: node.x + 160, y: node.y + 25 } : { x: 0, y: 0 };
  };

  return (
    <div
      ref={canvasRef}
      className="workflow-canvas"
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onClick={handleCanvasClick}
    >
      <svg className="canvas-svg">
        <defs>
          <marker
            id="arrowhead"
            markerWidth="10"
            markerHeight="7"
            refX="9"
            refY="3.5"
            orient="auto"
          >
            <polygon points="0 0, 10 3.5, 0 7" fill="#3b82f6" />
          </marker>
        </defs>
        {edges.map((edge) => {
          const sourcePos = getNodePosition(edge.source);
          const targetPos = getNodePosition(edge.target);
          return (
            <line
              key={edge.id}
              x1={sourcePos.x}
              y1={sourcePos.y}
              x2={targetPos.x - 160}
              y2={targetPos.y}
              stroke="#3b82f6"
              strokeWidth="2"
              markerEnd="url(#arrowhead)"
            />
          );
        })}
        {connecting && (
          <line
            x1={getNodePosition(connecting).x}
            y1={getNodePosition(connecting).y}
            x2={mousePos.x}
            y2={mousePos.y}
            stroke="#06b6d4"
            strokeWidth="2"
            strokeDasharray="5,5"
            markerEnd="url(#arrowhead)"
          />
        )}
      </svg>

      {nodes.map((node) => (
        <div
          key={node.id}
          className={`canvas-node ${selectedNode?.id === node.id ? 'selected' : ''}`}
          style={{
            position: 'absolute',
            left: node.x,
            top: node.y,
            background: nodeColors[node.type] || nodeColors.code,
          }}
          onMouseDown={(e) => handleNodeMouseDown(e, node)}
        >
          <div className="node-icon">{nodeIcons[node.type]}</div>
          <div className="node-label">{node.label}</div>
          {node.type === 'code' && typeof node.config.code === 'string' && (
            <div className="node-config">
              {node.config.code.slice(0, 30)}...
            </div>
          )}
          <div 
            className="node-connector"
            onMouseDown={(e) => handleConnectStart(e, node.id)}
          />
          <div 
            className="node-target"
            onMouseUp={(e) => handleConnectEnd(e, node.id)}
          />
        </div>
      ))}

      {nodes.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">📋</div>
          <div className="empty-text">从侧边栏拖拽节点来创建工作流</div>
          <div className="empty-hint">点击节点右侧圆点拖拽创建连线</div>
        </div>
      )}
    </div>
  );
};