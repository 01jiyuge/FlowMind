package engine

import (
    "encoding/json"
    "errors"
    "log"
    "sync"
)

type WorkflowDefinition struct {
    Nodes []NodeDefinition `json:"nodes"`
    Edges []EdgeDefinition `json:"edges"`
}

type NodeDefinition struct {
    ID     string                 `json:"id"`
    Type   string                 `json:"type"`
    Config map[string]interface{} `json:"config"`
}

type EdgeDefinition struct {
    Source      string `json:"source"`
    Target      string `json:"target"`
    SourceHandle string `json:"sourceHandle"`
    TargetHandle string `json:"targetHandle"`
}

type ExecutionContext struct {
    ExecutionID string
    Results     map[string]interface{}
    Lock        sync.Mutex
}

func ExecuteWorkflow(definitionStr string, executionID string) (map[string]interface{}, error) {
    var definition WorkflowDefinition
    err := json.Unmarshal([]byte(definitionStr), &definition)
    if err != nil {
        return nil, errors.New("invalid workflow definition")
    }

    ctx := &ExecutionContext{
        ExecutionID: executionID,
        Results:     make(map[string]interface{}),
    }

    nodeMap := make(map[string]NodeDefinition)
    for _, node := range definition.Nodes {
        nodeMap[node.ID] = node
    }

    edgeMap := make(map[string][]EdgeDefinition)
    for _, edge := range definition.Edges {
        edgeMap[edge.Source] = append(edgeMap[edge.Source], edge)
    }

    visited := make(map[string]bool)
    for _, node := range definition.Nodes {
        if !visited[node.ID] {
            err := executeNode(node, nodeMap, edgeMap, ctx, visited)
            if err != nil {
                return nil, err
            }
        }
    }

    return ctx.Results, nil
}

func executeNode(node NodeDefinition, nodeMap map[string]NodeDefinition, edgeMap map[string][]EdgeDefinition, ctx *ExecutionContext, visited map[string]bool) error {
    if visited[node.ID] {
        return nil
    }
    visited[node.ID] = true

    for _, edge := range edgeMap[node.ID] {
        targetNode, ok := nodeMap[edge.Target]
        if !ok {
            return errors.New("target node not found: " + edge.Target)
        }
        err := executeNode(targetNode, nodeMap, edgeMap, ctx, visited)
        if err != nil {
            return err
        }
    }

    result, err := executeNodeType(node, ctx)
    if err != nil {
        return err
    }

    ctx.Lock.Lock()
    ctx.Results[node.ID] = result
    ctx.Lock.Unlock()

    logExecution(ctx.ExecutionID, node.ID, "completed", "Node executed successfully")

    return nil
}

func executeNodeType(node NodeDefinition, ctx *ExecutionContext) (interface{}, error) {
    switch node.Type {
    case "start":
        return executeStartNode(node)
    case "end":
        return executeEndNode(ctx)
    case "code":
        return executeCodeNode(node)
    case "mcp":
        return executeMCPNode(node, ctx)
    case "condition":
        return executeConditionNode(node, ctx)
    default:
        return nil, errors.New("unknown node type: " + node.Type)
    }
}

func executeStartNode(node NodeDefinition) (interface{}, error) {
    log.Printf("Executing start node: %s", node.ID)
    return map[string]interface{}{"status": "started"}, nil
}

func executeEndNode(ctx *ExecutionContext) (interface{}, error) {
    log.Printf("Executing end node")
    return ctx.Results, nil
}

func executeCodeNode(node NodeDefinition) (interface{}, error) {
    code, ok := node.Config["code"].(string)
    if !ok {
        return nil, errors.New("code node requires 'code' config")
    }

    log.Printf("Executing code node: %s", node.ID)

    return map[string]interface{}{
        "output": "Code execution placeholder",
        "code":   code,
    }, nil
}

func executeMCPNode(node NodeDefinition, ctx *ExecutionContext) (interface{}, error) {
    providerID, ok := node.Config["providerId"].(string)
    if !ok {
        return nil, errors.New("MCP node requires 'providerId' config")
    }

    action, ok := node.Config["action"].(string)
    if !ok {
        return nil, errors.New("MCP node requires 'action' config")
    }

    log.Printf("Executing MCP node: %s, provider: %s, action: %s", node.ID, providerID, action)

    return map[string]interface{}{
        "providerId": providerID,
        "action":     action,
        "status":     "completed",
    }, nil
}

func executeConditionNode(node NodeDefinition, ctx *ExecutionContext) (interface{}, error) {
    condition, ok := node.Config["condition"].(string)
    if !ok {
        return nil, errors.New("condition node requires 'condition' config")
    }

    log.Printf("Executing condition node: %s, condition: %s", node.ID, condition)

    return map[string]interface{}{
        "condition": condition,
        "result":    true,
    }, nil
}

func logExecution(executionID, nodeID, level, message string) {
    log.Printf("[%s] [%s] [%s] %s", executionID, nodeID, level, message)
}