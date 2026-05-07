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

const NODE_WIDTH = 160;
const NODE_HEIGHT = 80;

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
  const [hoveredEdge, setHoveredEdge] = useState<string | null>(null);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const type = e.dataTransfer.getData('application/reactflow');
      if (!type || !canvasRef.current) return;

      const rect = canvasRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left - NODE_WIDTH / 2;
      const y = e.clientY - rect.top - NODE_HEIGHT / 2;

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

    const x = Math.max(0, e.clientX - rect.left - NODE_WIDTH / 2);
    const y = Math.max(0, e.clientY - rect.top - NODE_HEIGHT / 2);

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
    setHoveredEdge(null);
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
      const exists = edges.some(
        (edge) => edge.source === connecting && edge.target === targetNodeId
      );
      if (!exists) {
        const newEdge: CanvasEdge = {
          id: `edge-${connecting}-${targetNodeId}-${Date.now()}`,
          source: connecting,
          target: targetNodeId,
        };
        const newEdges = [...edges, newEdge];
        setEdges(newEdges);
      }
    }
    setConnecting(null);
  };

  const handleEdgeClick = (e: React.MouseEvent, edgeId: string) => {
    e.stopPropagation();
    setHoveredEdge(edgeId);
  };

  const handleEdgeDoubleClick = (e: React.MouseEvent, edgeId: string) => {
    e.stopPropagation();
    const newEdges = edges.filter((edge) => edge.id !== edgeId);
    setEdges(newEdges);
    setHoveredEdge(null);
  };

  const getNodePosition = (nodeId: string) => {
    const node = nodes.find((n) => n.id === nodeId);
    return node ? { x: node.x + NODE_WIDTH, y: node.y + NODE_HEIGHT / 2 } : { x: 0, y: 0 };
  };

  const getTargetPosition = (nodeId: string) => {
    const node = nodes.find((n) => n.id === nodeId);
    return node ? { x: node.x, y: node.y + NODE_HEIGHT / 2 } : { x: 0, y: 0 };
  };

  const drawBezierCurve = (sourceX: number, sourceY: number, targetX: number, targetY: number) => {
    const dx = targetX - sourceX;
    const controlOffset = Math.min(Math.abs(dx) * 0.5, 100);
    
    return `M ${sourceX} ${sourceY} C ${sourceX + controlOffset} ${sourceY}, ${targetX - controlOffset} ${targetY}, ${targetX} ${targetY}`;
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
          <marker
            id="arrowhead-hover"
            markerWidth="12"
            markerHeight="8"
            refX="10"
            refY="4"
            orient="auto"
          >
            <polygon points="0 0, 12 4, 0 8" fill="#f87171" />
          </marker>
        </defs>

        {edges.map((edge) => {
          const sourcePos = getNodePosition(edge.source);
          const targetPos = getTargetPosition(edge.target);
          const pathD = drawBezierCurve(sourcePos.x, sourcePos.y, targetPos.x, targetPos.y);
          const isHovered = hoveredEdge === edge.id;

          return (
            <g key={edge.id}>
              <path
                d={pathD}
                fill="none"
                stroke={isHovered ? '#f87171' : '#3b82f6'}
                strokeWidth={isHovered ? 3 : 2}
                strokeLinecap="round"
                markerEnd={isHovered ? 'url(#arrowhead-hover)' : 'url(#arrowhead)'}
                className="canvas-edge"
                style={{
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
                onClick={(e) => handleEdgeClick(e, edge.id)}
                onDoubleClick={(e) => handleEdgeDoubleClick(e, edge.id)}
                onMouseEnter={() => setHoveredEdge(edge.id)}
                onMouseLeave={() => setHoveredEdge(null)}
              />
              {isHovered && (
                <text
                  x={(sourcePos.x + targetPos.x) / 2}
                  y={(sourcePos.y + targetPos.y) / 2 - 10}
                  fill="#f87171"
                  fontSize="12"
                  textAnchor="middle"
                  className="edge-delete-hint"
                >
                  双击删除
                </text>
              )}
            </g>
          );
        })}

        {connecting && (
          <path
            d={drawBezierCurve(
              getNodePosition(connecting).x,
              getNodePosition(connecting).y,
              mousePos.x,
              mousePos.y
            )}
            fill="none"
            stroke="#06b6d4"
            strokeWidth="2"
            strokeDasharray="5,5"
            markerEnd="url(#arrowhead)"
            className="connecting-edge"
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
            width: NODE_WIDTH,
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
            title="点击拖拽创建连线"
          />
          <div 
            className="node-target"
            onMouseUp={(e) => handleConnectEnd(e, node.id)}
            title="点击完成连线"
          />

          {node.type === 'condition' && (
            <>
              <div 
                className="node-connector node-connector-alt"
                style={{ top: '70%' }}
                onMouseDown={(e) => handleConnectStart(e, node.id)}
                title="否分支"
              />
            </>
          )}
        </div>
      ))}

      {nodes.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">📋</div>
          <div className="empty-text">从侧边栏拖拽节点来创建工作流</div>
          <div className="empty-hint">点击节点右侧圆点拖拽创建连线</div>
        </div>
      )}

      {connecting && (
        <div className="connecting-hint">
          <div className="hint-arrow">→</div>
          <span>点击目标节点完成连线</span>
        </div>
      )}
    </div>
  );
};