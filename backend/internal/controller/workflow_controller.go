package controller

import (
    "encoding/json"
    "net/http"

    "github.com/gin-gonic/gin"
    "github.com/flowmind/backend/internal/database"
    "github.com/flowmind/backend/internal/engine"
)

func ListWorkflows(c *gin.Context) {
    workflows, err := database.GetWorkflows()
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }

    c.JSON(http.StatusOK, workflows)
}

func GetWorkflow(c *gin.Context) {
    id := c.Param("id")
    workflow, err := database.GetWorkflow(id)
    if err != nil {
        c.JSON(http.StatusNotFound, gin.H{"error": "Workflow not found"})
        return
    }

    c.JSON(http.StatusOK, workflow)
}

func CreateWorkflow(c *gin.Context) {
    var input struct {
        Name        string                 `json:"name" binding:"required"`
        Description string                 `json:"description"`
        Definition  map[string]interface{} `json:"definition"`
    }
    if err := c.ShouldBindJSON(&input); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }

    definition := "{}"
    if input.Definition != nil {
        definition = convertToJSON(input.Definition)
    }

    id, err := database.CreateWorkflow(input.Name, input.Description, definition)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }

    c.JSON(http.StatusCreated, gin.H{"id": id, "name": input.Name})
}

func UpdateWorkflow(c *gin.Context) {
    id := c.Param("id")
    var input struct {
        Name        string                 `json:"name"`
        Description string                 `json:"description"`
        Definition  map[string]interface{} `json:"definition"`
        Status      string                 `json:"status"`
    }
    if err := c.ShouldBindJSON(&input); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }

    definition := ""
    if input.Definition != nil {
        definition = convertToJSON(input.Definition)
    }

    err := database.UpdateWorkflow(id, input.Name, input.Description, definition, input.Status)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }

    c.JSON(http.StatusOK, gin.H{"message": "Workflow updated successfully"})
}

func DeleteWorkflow(c *gin.Context) {
    id := c.Param("id")

    err := database.DeleteWorkflow(id)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }

    c.JSON(http.StatusOK, gin.H{"message": "Workflow deleted successfully"})
}

func ExecuteWorkflow(c *gin.Context) {
    id := c.Param("id")

    workflow, err := database.GetWorkflow(id)
    if err != nil {
        c.JSON(http.StatusNotFound, gin.H{"error": "Workflow not found"})
        return
    }

    executionID, err := database.CreateExecution(id)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }

    go func() {
        result, err := engine.ExecuteWorkflow(workflow.Definition, executionID)
        status := "completed"
        var output string
        var errorMsg string

        if err != nil {
            status = "failed"
            errorMsg = err.Error()
        } else {
            output = convertToJSON(result)
        }

        _ = database.UpdateExecution(executionID, status, output, errorMsg)
    }()

    c.JSON(http.StatusAccepted, gin.H{"execution_id": executionID})
}

func convertToJSON(data interface{}) string {
    bytes, _ := json.Marshal(data)
    return string(bytes)
}