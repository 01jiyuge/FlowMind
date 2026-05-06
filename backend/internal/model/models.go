package model

import "time"

type Workflow struct {
    ID          string     `json:"id"`
    Name        string     `json:"name"`
    Description string     `json:"description"`
    Definition  string     `json:"definition"`
    Status      string     `json:"status"`
    CreatedAt   *time.Time `json:"created_at"`
    UpdatedAt   *time.Time `json:"updated_at"`
}

type CreateWorkflowInput struct {
    Name        string                 `json:"name" binding:"required"`
    Description string                 `json:"description"`
    Definition  map[string]interface{} `json:"definition"`
}

type UpdateWorkflowInput struct {
    Name        string                 `json:"name"`
    Description string                 `json:"description"`
    Definition  map[string]interface{} `json:"definition"`
    Status      string                 `json:"status"`
}

type WorkflowExecution struct {
    ID          string     `json:"id"`
    WorkflowID  string     `json:"workflow_id"`
    Status      string     `json:"status"`
    StartTime   *time.Time `json:"start_time"`
    EndTime     *time.Time `json:"end_time"`
    Output      string     `json:"output"`
    ErrorMessage string    `json:"error_message"`
    CreatedAt   *time.Time `json:"created_at"`
}

type Node struct {
    ID         string     `json:"id"`
    WorkflowID string     `json:"workflow_id"`
    Type       string     `json:"type"`
    Config     string     `json:"config"`
    PositionX  int        `json:"position_x"`
    PositionY  int        `json:"position_y"`
    CreatedAt  *time.Time `json:"created_at"`
    UpdatedAt  *time.Time `json:"updated_at"`
}

type CreateNodeInput struct {
    WorkflowID string                 `json:"workflow_id" binding:"required"`
    Type       string                 `json:"type" binding:"required"`
    Config     map[string]interface{} `json:"config"`
    PositionX  int                    `json:"position_x"`
    PositionY  int                    `json:"position_y"`
}

type UpdateNodeInput struct {
    Type      string                 `json:"type"`
    Config    map[string]interface{} `json:"config"`
    PositionX int                    `json:"position_x"`
    PositionY int                    `json:"position_y"`
}

type Edge struct {
    ID             string     `json:"id"`
    WorkflowID     string     `json:"workflow_id"`
    SourceNodeID   string     `json:"source_node_id"`
    TargetNodeID   string     `json:"target_node_id"`
    SourceHandle   string     `json:"source_handle"`
    TargetHandle   string     `json:"target_handle"`
    CreatedAt      *time.Time `json:"created_at"`
}

type CreateEdgeInput struct {
    WorkflowID     string `json:"workflow_id" binding:"required"`
    SourceNodeID   string `json:"source_node_id" binding:"required"`
    TargetNodeID   string `json:"target_node_id" binding:"required"`
    SourceHandle   string `json:"source_handle"`
    TargetHandle   string `json:"target_handle"`
}

type UpdateEdgeInput struct {
    SourceNodeID string `json:"source_node_id"`
    TargetNodeID string `json:"target_node_id"`
    SourceHandle string `json:"source_handle"`
    TargetHandle string `json:"target_handle"`
}

type MCPProvider struct {
    ID        string     `json:"id"`
    Name      string     `json:"name"`
    Type      string     `json:"type"`
    Endpoint  string     `json:"endpoint"`
    Config    string     `json:"config"`
    Status    string     `json:"status"`
    CreatedAt *time.Time `json:"created_at"`
    UpdatedAt *time.Time `json:"updated_at"`
}

type CreateMCPProviderInput struct {
    Name     string                 `json:"name" binding:"required"`
    Type     string                 `json:"type" binding:"required"`
    Endpoint string                 `json:"endpoint"`
    Config   map[string]interface{} `json:"config"`
}

type UpdateMCPProviderInput struct {
    Name     string                 `json:"name"`
    Type     string                 `json:"type"`
    Endpoint string                 `json:"endpoint"`
    Config   map[string]interface{} `json:"config"`
}