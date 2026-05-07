import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { Sidebar } from './components/Sidebar';
import { PropertiesPanel } from './components/PropertiesPanel';
import { WorkflowCanvas } from './components/WorkflowCanvas';
import { CreateWorkflowModal } from './components/CreateWorkflowModal';
import { ExecutionModal } from './components/ExecutionModal';
import { LoginPage } from './components/LoginPage';

interface Workflow {
  id: string;
  name: string;
  description: string;
  status: string;
  definition: string;
}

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

interface HistoryState {
  nodes: CanvasNode[];
  edges: CanvasEdge[];
}

const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [activeWorkflowId, setActiveWorkflowId] = useState<string | null>(null);
  const [nodes, setNodes] = useState<CanvasNode[]>([]);
  const [edges, setEdges] = useState<CanvasEdge[]>([]);
  const [selectedNode, setSelectedNode] = useState<CanvasNode | null>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [executionModalOpen, setExecutionModalOpen] = useState(false);
  const [history, setHistory] = useState<HistoryState[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      validateToken();
    } else {
      setIsLoading(false);
    }
  }, []);

  const validateToken = async () => {
    try {
      await axios.get('/api/workflows');
      setIsLoggedIn(true);
      fetchWorkflows();
    } catch (error) {
      localStorage.removeItem('token');
      delete axios.defaults.headers.common['Authorization'];
      setIsLoggedIn(false);
    } finally {
      setIsLoading(false);
    }
  };

  const saveToHistory = useCallback(() => {
    const newState: HistoryState = {
      nodes: JSON.parse(JSON.stringify(nodes)),
      edges: JSON.parse(JSON.stringify(edges)),
    };
    
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(newState);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  }, [nodes, edges, history, historyIndex]);

  const handleUndo = () => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      setNodes(history[newIndex].nodes);
      setEdges(history[newIndex].edges);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      setNodes(history[newIndex].nodes);
      setEdges(history[newIndex].edges);
    }
  };

  const handleExport = () => {
    if (!activeWorkflowId) return;
    
    const definition = {
      nodes,
      edges,
    };
    
    const dataStr = JSON.stringify(definition, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `workflow-${activeWorkflowId}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (data.nodes) setNodes(data.nodes);
        if (data.edges) setEdges(data.edges);
      } catch (err) {
        alert('导入失败：无效的 JSON 文件');
      }
    };
    reader.readAsText(file);
  };

  const handleLogin = () => {
    setIsLoggedIn(true);
    fetchWorkflows();
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
    setIsLoggedIn(false);
    setWorkflows([]);
    setActiveWorkflowId(null);
    setNodes([]);
    setEdges([]);
    setHistory([]);
    setHistoryIndex(-1);
  };

  const fetchWorkflows = async () => {
    try {
      const response = await axios.get('/api/workflows');
      setWorkflows(response.data);
    } catch (error: any) {
      if (error.response?.status === 401) {
        handleLogout();
      } else {
        console.error('获取工作流失败:', error);
      }
    }
  };

  const handleSelectWorkflow = async (id: string) => {
    setActiveWorkflowId(id);
    setHistory([]);
    setHistoryIndex(-1);
    
    try {
      const response = await axios.get(`/api/workflows/${id}`);
      const workflow = response.data;
      if (workflow.definition) {
        const definition = JSON.parse(workflow.definition);
        setNodes(definition.nodes || []);
        setEdges(definition.edges || []);
      } else {
        setNodes([]);
        setEdges([]);
      }
    } catch (error: any) {
      if (error.response?.status === 401) {
        handleLogout();
      } else {
        console.error('加载工作流失败:', error);
      }
    }
  };

  const handleAddWorkflow = async (data: { name: string; description: string }) => {
    try {
      const response = await axios.post('/api/workflows', {
        name: data.name,
        description: data.description,
        definition: { nodes: [], edges: [] },
      });
      const newWorkflow: Workflow = {
        id: response.data.id,
        name: data.name,
        description: data.description,
        status: 'draft',
        definition: JSON.stringify({ nodes: [], edges: [] }),
      };
      setWorkflows([...workflows, newWorkflow]);
      setActiveWorkflowId(response.data.id);
      setNodes([]);
      setEdges([]);
      setHistory([]);
      setHistoryIndex(-1);
    } catch (error: any) {
      if (error.response?.status === 401) {
        handleLogout();
      } else {
        console.error('创建工作流失败:', error);
      }
    }
  };

  const handleDeleteWorkflow = async (id: string) => {
    try {
      await axios.delete(`/api/workflows/${id}`);
      setWorkflows((prev) => prev.filter((w) => w.id !== id));
      if (activeWorkflowId === id) {
        setActiveWorkflowId(null);
        setNodes([]);
        setEdges([]);
        setHistory([]);
        setHistoryIndex(-1);
      }
    } catch (error: any) {
      if (error.response?.status === 401) {
        handleLogout();
      } else {
        console.error('删除工作流失败:', error);
      }
    }
  };

  const handleSaveWorkflow = async () => {
    if (!activeWorkflowId) return;
    const definition = {
      nodes,
      edges,
    };
    try {
      await axios.put(`/api/workflows/${activeWorkflowId}`, {
        definition,
        status: 'draft',
      });
      await fetchWorkflows();
    } catch (error: any) {
      if (error.response?.status === 401) {
        handleLogout();
      } else {
        console.error('保存工作流失败:', error);
      }
    }
  };

  const onChangeNode = (nodeId: string, updates: Record<string, unknown>) => {
    saveToHistory();
    setNodes((nds) =>
      nds.map((node) =>
        node.id === nodeId ? { ...node, ...updates } : node
      )
    );
    if (selectedNode?.id === nodeId) {
      setSelectedNode({ ...selectedNode, ...updates });
    }
  };

  const onDeleteNode = (nodeId: string) => {
    saveToHistory();
    setNodes((nds) => nds.filter((node) => node.id !== nodeId));
    setEdges((eds) => eds.filter((edge) => edge.source !== nodeId && edge.target !== nodeId));
    setSelectedNode(null);
  };

  const handleSetNodes = (newNodes: CanvasNode[]) => {
    saveToHistory();
    setNodes(newNodes);
  };

  const handleSetEdges = (newEdges: CanvasEdge[]) => {
    saveToHistory();
    setEdges(newEdges);
  };

  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner-wrapper">
          <svg className="loading-spinner" width="50" height="50" viewBox="0 0 24 24" fill="none">
            <circle className="spinner-circle" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeDasharray="18 6" transform="rotate(-90 12 12)">
              <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="1s" repeatCount="indefinite"/>
            </circle>
          </svg>
          <div className="loading-text">加载中...</div>
        </div>
      </div>
    );
  }

  if (!isLoggedIn) {
    return <LoginPage onLogin={handleLogin} />;
  }

  return (
    <div className="app-container">
      <div className="header">
        <div className="header-title">
          <div className="header-logo">FlowMind</div>
          {activeWorkflowId && (
            <div style={{ fontSize: '14px', color: '#a0aec0' }}>
              {workflows.find((w) => w.id === activeWorkflowId)?.name}
            </div>
          )}
        </div>
        <div className="header-actions">
          <button className="btn btn-secondary" onClick={handleUndo} disabled={historyIndex <= 0}>
            撤销
          </button>
          <button className="btn btn-secondary" onClick={handleRedo} disabled={historyIndex >= history.length - 1}>
            重做
          </button>
          <input
            type="file"
            accept=".json"
            onChange={handleImport}
            className="import-input"
            id="import-workflow"
          />
          <label htmlFor="import-workflow" className="btn btn-secondary">
            导入
          </label>
          <button className="btn btn-secondary" onClick={handleExport} disabled={!activeWorkflowId}>
            导出
          </button>
          <button className="btn btn-secondary" onClick={handleSaveWorkflow}>
            保存
          </button>
          <button
            className="btn btn-primary"
            onClick={() => setExecutionModalOpen(true)}
            disabled={!activeWorkflowId}
          >
            执行
          </button>
          <button className="btn btn-secondary" onClick={handleLogout}>
            退出
          </button>
        </div>
      </div>

      <div className="main-content">
        <Sidebar
          workflows={workflows}
          activeWorkflowId={activeWorkflowId}
          onSelectWorkflow={handleSelectWorkflow}
          onAddWorkflow={() => setCreateModalOpen(true)}
          onDeleteWorkflow={handleDeleteWorkflow}
        />

        <WorkflowCanvas
          nodes={nodes}
          setNodes={handleSetNodes}
          edges={edges}
          setEdges={handleSetEdges}
          selectedNode={selectedNode}
          setSelectedNode={setSelectedNode}
        />

        <PropertiesPanel
          selectedNode={selectedNode}
          onChangeNode={onChangeNode}
          onDeleteNode={onDeleteNode}
        />
      </div>

      <CreateWorkflowModal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onSubmit={handleAddWorkflow}
      />

      <ExecutionModal
        isOpen={executionModalOpen}
        onClose={() => setExecutionModalOpen(false)}
        workflowId={activeWorkflowId || ''}
      />
    </div>
  );
};

export default App;