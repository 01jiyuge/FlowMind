import React, { useEffect, useState } from 'react';

interface CanvasNode {
  id: string;
  type: string;
  label: string;
  x: number;
  y: number;
  config: Record<string, unknown>;
}

interface PropertiesPanelProps {
  selectedNode: CanvasNode | null;
  onChangeNode: (nodeId: string, updates: Record<string, unknown>) => void;
  onDeleteNode: (nodeId: string) => void;
}

export const PropertiesPanel: React.FC<PropertiesPanelProps> = ({
  selectedNode,
  onChangeNode,
  onDeleteNode,
}) => {
  const [config, setConfig] = useState<Record<string, unknown>>({});

  useEffect(() => {
    if (selectedNode) {
      setConfig(selectedNode.config || {});
    }
  }, [selectedNode]);

  const handleConfigChange = (key: string, value: unknown) => {
    const newConfig = { ...config, [key]: value };
    setConfig(newConfig);
    onChangeNode(selectedNode!.id, { config: newConfig });
  };

  if (!selectedNode) {
    return (
      <div className="properties-panel">
        <div className="properties-title">属性</div>
        <div style={{ color: '#a0aec0', fontSize: '12px', marginTop: '20px' }}>
          选择节点查看属性
        </div>
      </div>
    );
  }

  const renderConfigFields = () => {
    switch (selectedNode.type) {
      case 'code':
        return (
          <div className="properties-section">
            <div className="properties-section-title">代码配置</div>
            <div className="property-item">
              <label className="property-label">代码</label>
              <textarea
                className="property-input property-textarea"
                value={(config.code as string) || ''}
                onChange={(e) => handleConfigChange('code', e.target.value)}
                placeholder="在此输入代码..."
              />
            </div>
          </div>
        );
      case 'mcp':
        return (
          <div className="properties-section">
            <div className="properties-section-title">MCP 配置</div>
            <div className="property-item">
              <label className="property-label">提供者 ID</label>
              <input
                className="property-input"
                type="text"
                value={(config.providerId as string) || ''}
                onChange={(e) => handleConfigChange('providerId', e.target.value)}
                placeholder="提供者 ID"
              />
            </div>
            <div className="property-item">
              <label className="property-label">操作</label>
              <input
                className="property-input"
                type="text"
                value={(config.action as string) || ''}
                onChange={(e) => handleConfigChange('action', e.target.value)}
                placeholder="操作名称"
              />
            </div>
          </div>
        );
      case 'condition':
        return (
          <div className="properties-section">
            <div className="properties-section-title">条件配置</div>
            <div className="property-item">
              <label className="property-label">条件</label>
              <input
                className="property-input"
                type="text"
                value={(config.condition as string) || ''}
                onChange={(e) => handleConfigChange('condition', e.target.value)}
                placeholder="例如: value > 100"
              />
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="properties-panel">
      <div className="properties-title">属性</div>

      <div className="properties-section">
        <div className="properties-section-title">节点信息</div>
        <div className="property-item">
          <label className="property-label">ID</label>
          <div className="property-input" style={{ pointerEvents: 'none' }}>
            {selectedNode.id}
          </div>
        </div>
        <div className="property-item">
          <label className="property-label">类型</label>
          <div className="property-input" style={{ pointerEvents: 'none' }}>
            {selectedNode.type}
          </div>
        </div>
        <div className="property-item">
          <label className="property-label">标签</label>
          <input
            className="property-input"
            type="text"
            value={selectedNode.label}
            onChange={(e) => onChangeNode(selectedNode.id, { label: e.target.value })}
          />
        </div>
      </div>

      {renderConfigFields()}

      <div className="properties-section">
        <div className="properties-section-title">位置</div>
        <div className="property-item">
          <label className="property-label">X</label>
          <div className="property-input" style={{ pointerEvents: 'none' }}>
            {Math.round(selectedNode.x)}
          </div>
        </div>
        <div className="property-item">
          <label className="property-label">Y</label>
          <div className="property-input" style={{ pointerEvents: 'none' }}>
            {Math.round(selectedNode.y)}
          </div>
        </div>
      </div>

      <button
        className="btn btn-danger"
        onClick={() => onDeleteNode(selectedNode.id)}
        style={{ width: '100%', marginTop: '20px' }}
      >
        删除节点
      </button>
    </div>
  );
};