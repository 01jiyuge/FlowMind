import React from 'react';

interface Workflow {
  id: string;
  name: string;
  description: string;
  status: string;
}

interface SidebarProps {
  workflows: Workflow[];
  activeWorkflowId: string | null;
  onSelectWorkflow: (id: string) => void;
  onAddWorkflow: () => void;
  onDeleteWorkflow: (id: string) => void;
}

const nodePalette = [
  { type: 'start', name: '开始', description: '工作流起点', icon: '▶' },
  { type: 'end', name: '结束', description: '工作流终点', icon: '■' },
  { type: 'code', name: '代码', description: '执行自定义代码', icon: '</>' },
  { type: 'mcp', name: 'MCP', description: '连接 MCP 提供者', icon: '🔗' },
  { type: 'condition', name: '条件', description: '条件分支', icon: '?' },
];

const onDragStart = (event: React.DragEvent, nodeType: string) => {
  event.dataTransfer.setData('application/reactflow', nodeType);
  event.dataTransfer.effectAllowed = 'move';
};

const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    'draft': '草稿',
    'active': '活跃',
    'archived': '归档',
    'running': '运行中',
    'completed': '已完成',
    'failed': '失败',
  };
  return statusMap[status] || status;
};

export const Sidebar: React.FC<SidebarProps> = ({ 
  workflows, 
  activeWorkflowId, 
  onSelectWorkflow, 
  onAddWorkflow,
  onDeleteWorkflow,
}) => {
  const handleDelete = (e: React.MouseEvent, workflowId: string) => {
    e.stopPropagation();
    if (window.confirm('确定要删除这个工作流吗？')) {
      onDeleteWorkflow(workflowId);
    }
  };

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <div>
          <div className="sidebar-title">工作流</div>
          <div className="sidebar-subtitle">{workflows.length} 个工作流</div>
        </div>
        <button className="btn btn-primary" onClick={onAddWorkflow} style={{ padding: '6px 12px', fontSize: '16px' }}>
          +
        </button>
      </div>

      <div className="workflow-list">
        {workflows.length === 0 ? (
          <div style={{ color: '#a0aec0', fontSize: '12px', textAlign: 'center', padding: '20px' }}>
            暂无工作流
          </div>
        ) : (
          workflows.map((workflow) => (
            <div
              key={workflow.id}
              className={`workflow-item ${activeWorkflowId === workflow.id ? 'active' : ''}`}
              onClick={() => onSelectWorkflow(workflow.id)}
            >
              <div className="workflow-item-header">
                <div className="workflow-item-name">{workflow.name}</div>
                <button 
                  className="workflow-item-delete"
                  onClick={(e) => handleDelete(e, workflow.id)}
                  title="删除工作流"
                >
                  ✕
                </button>
              </div>
              {workflow.description && (
                <div className="workflow-item-desc">{workflow.description}</div>
              )}
              <span className={`workflow-item-status status-${workflow.status}`}>
                {getStatusText(workflow.status)}
              </span>
            </div>
          ))
        )}
      </div>

      <div className="sidebar-title" style={{ marginTop: '20px', marginBottom: '12px' }}>
        节点
      </div>
      <div className="node-palette">
        {nodePalette.map((item) => (
          <div
            key={item.type}
            className="node-item"
            draggable
            onDragStart={(e) => onDragStart(e, item.type)}
          >
            <div className={`node-item-icon ${item.type}`}>{item.icon}</div>
            <div className="node-item-info">
              <div className="node-item-name">{item.name}</div>
              <div className="node-item-desc">{item.description}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};