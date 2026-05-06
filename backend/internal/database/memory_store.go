package database

import (
    "errors"
    "sync"
    "time"

    "github.com/google/uuid"
)

type WorkflowRecord struct {
    ID          string                 `json:"id"`
    Name        string                 `json:"name"`
    Description string                 `json:"description"`
    Definition  string                 `json:"definition"`
    Status      string                 `json:"status"`
    CreatedAt   *time.Time             `json:"created_at"`
    UpdatedAt   *time.Time             `json:"updated_at"`
}

type ExecutionRecord struct {
    ID           string                 `json:"id"`
    WorkflowID   string                 `json:"workflow_id"`
    Status       string                 `json:"status"`
    StartTime    *time.Time             `json:"start_time"`
    EndTime      *time.Time             `json:"end_time"`
    Output       string                 `json:"output"`
    ErrorMessage string                 `json:"error_message"`
    CreatedAt    *time.Time             `json:"created_at"`
}

var (
    workflows   = make(map[string]WorkflowRecord)
    executions  = make(map[string]ExecutionRecord)
    workflowsMu sync.RWMutex
    executionsMu sync.RWMutex
)

func InitInMemoryDB() {
    workflows = make(map[string]WorkflowRecord)
    executions = make(map[string]ExecutionRecord)
}

func CreateWorkflow(name, description, definition string) (string, error) {
    now := time.Now()
    id := uuid.New().String()
    
    workflowsMu.Lock()
    workflows[id] = WorkflowRecord{
        ID:          id,
        Name:        name,
        Description: description,
        Definition:  definition,
        Status:      "draft",
        CreatedAt:   &now,
        UpdatedAt:   &now,
    }
    workflowsMu.Unlock()
    
    return id, nil
}

func GetWorkflows() ([]WorkflowRecord, error) {
    workflowsMu.RLock()
    defer workflowsMu.RUnlock()
    
    result := make([]WorkflowRecord, 0, len(workflows))
    for _, w := range workflows {
        result = append(result, w)
    }
    return result, nil
}

func GetWorkflow(id string) (WorkflowRecord, error) {
    workflowsMu.RLock()
    defer workflowsMu.RUnlock()
    
    w, ok := workflows[id]
    if !ok {
        return WorkflowRecord{}, errors.New("workflow not found")
    }
    return w, nil
}

func UpdateWorkflow(id, name, description, definition, status string) error {
    workflowsMu.Lock()
    defer workflowsMu.Unlock()
    
    w, ok := workflows[id]
    if !ok {
        return errors.New("workflow not found")
    }
    
    now := time.Now()
    if name != "" {
        w.Name = name
    }
    if description != "" {
        w.Description = description
    }
    if definition != "" {
        w.Definition = definition
    }
    if status != "" {
        w.Status = status
    }
    w.UpdatedAt = &now
    
    workflows[id] = w
    return nil
}

func DeleteWorkflow(id string) error {
    workflowsMu.Lock()
    defer workflowsMu.Unlock()
    
    _, ok := workflows[id]
    if !ok {
        return errors.New("workflow not found")
    }
    
    delete(workflows, id)
    return nil
}

func CreateExecution(workflowID string) (string, error) {
    now := time.Now()
    id := uuid.New().String()
    
    executionsMu.Lock()
    executions[id] = ExecutionRecord{
        ID:         id,
        WorkflowID: workflowID,
        Status:     "running",
        StartTime:  &now,
        CreatedAt:  &now,
    }
    executionsMu.Unlock()
    
    return id, nil
}

func UpdateExecution(id, status, output, errorMessage string) error {
    executionsMu.Lock()
    defer executionsMu.Unlock()
    
    e, ok := executions[id]
    if !ok {
        return errors.New("execution not found")
    }
    
    now := time.Now()
    e.Status = status
    e.EndTime = &now
    if output != "" {
        e.Output = output
    }
    if errorMessage != "" {
        e.ErrorMessage = errorMessage
    }
    
    executions[id] = e
    return nil
}

func GetExecution(id string) (ExecutionRecord, error) {
    executionsMu.RLock()
    defer executionsMu.RUnlock()
    
    e, ok := executions[id]
    if !ok {
        return ExecutionRecord{}, errors.New("execution not found")
    }
    return e, nil
}

func GetExecutions(workflowID string) ([]ExecutionRecord, error) {
    executionsMu.RLock()
    defer executionsMu.RUnlock()
    
    result := make([]ExecutionRecord, 0)
    for _, e := range executions {
        if workflowID == "" || e.WorkflowID == workflowID {
            result = append(result, e)
        }
    }
    return result, nil
}