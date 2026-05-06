import React, { useEffect, useState } from 'react';
import axios from 'axios';

interface ExecutionModalProps {
  isOpen: boolean;
  onClose: () => void;
  workflowId: string;
}

interface ExecutionStatus {
  id: string;
  status: string;
  start_time: string;
  end_time: string;
  output: string;
  error_message: string;
}

const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    'pending': '等待中',
    'running': '运行中',
    'completed': '已完成',
    'failed': '失败',
  };
  return statusMap[status] || status;
};

export const ExecutionModal: React.FC<ExecutionModalProps> = ({ 
  isOpen, 
  onClose, 
  workflowId 
}) => {
  const [executionId, setExecutionId] = useState<string | null>(null);
  const [status, setStatus] = useState<ExecutionStatus | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen && workflowId) {
      executeWorkflow();
    }
  }, [isOpen, workflowId]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (executionId && status?.status === 'running') {
      interval = setInterval(() => {
        fetchStatus();
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [executionId, status]);

  const executeWorkflow = async () => {
    setIsLoading(true);
    try {
      const response = await axios.post(`/api/workflows/${workflowId}/execute`);
      setExecutionId(response.data.execution_id);
      await fetchStatus();
    } catch (error) {
      console.error('执行工作流失败:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchStatus = async () => {
    if (!executionId) return;
    try {
      const response = await axios.get(`/api/executions/${executionId}`);
      setStatus(response.data);
    } catch (error) {
      console.error('获取执行状态失败:', error);
    }
  };

  const handleClose = () => {
    setExecutionId(null);
    setStatus(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">执行工作流</div>
          <div className="modal-close" onClick={handleClose}>×</div>
        </div>
        <div className="modal-body">
          {isLoading ? (
            <div style={{ textAlign: 'center', padding: '20px' }}>
              <div style={{ fontSize: '24px', marginBottom: '10px' }}>⏳</div>
              <div style={{ color: '#a0aec0' }}>正在初始化执行...</div>
            </div>
          ) : status ? (
            <div className="execution-status">
              <div className="execution-status-item">
                <span className="execution-status-label">执行 ID</span>
                <span className="execution-status-value">{status.id}</span>
              </div>
              <div className="execution-status-item">
                <span className="execution-status-label">状态</span>
                <span className={`execution-status-value status-${status.status}`}>
                  {getStatusText(status.status)}
                </span>
              </div>
              {status.start_time && (
                <div className="execution-status-item">
                  <span className="execution-status-label">开始时间</span>
                  <span className="execution-status-value">{new Date(status.start_time).toLocaleString()}</span>
                </div>
              )}
              {status.end_time && (
                <div className="execution-status-item">
                  <span className="execution-status-label">完成时间</span>
                  <span className="execution-status-value">{new Date(status.end_time).toLocaleString()}</span>
                </div>
              )}
              {status.error_message && (
                <div className="execution-status-item">
                  <span className="execution-status-label">错误</span>
                  <span className="execution-status-value status-failed">{status.error_message}</span>
                </div>
              )}
              {status.output && (
                <div style={{ marginTop: '12px' }}>
                  <div className="execution-status-label" style={{ marginBottom: '8px' }}>输出</div>
                  <pre style={{ 
                    background: 'rgba(0,0,0,0.3)', 
                    padding: '12px', 
                    borderRadius: '6px',
                    fontSize: '12px',
                    color: '#a0aec0',
                    maxHeight: '200px',
                    overflow: 'auto'
                  }}>
                    {status.output}
                  </pre>
                </div>
              )}
            </div>
          ) : null}
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={handleClose}>
            关闭
          </button>
        </div>
      </div>
    </div>
  );
};