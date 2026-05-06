package controller

import (
    "net/http"

    "github.com/gin-gonic/gin"
    "github.com/flowmind/backend/internal/database"
)

func ListExecutions(c *gin.Context) {
    workflowID := c.Query("workflow_id")

    executions, err := database.GetExecutions(workflowID)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }

    c.JSON(http.StatusOK, executions)
}

func GetExecution(c *gin.Context) {
    id := c.Param("id")
    execution, err := database.GetExecution(id)
    if err != nil {
        c.JSON(http.StatusNotFound, gin.H{"error": "Execution not found"})
        return
    }

    c.JSON(http.StatusOK, execution)
}

func CancelExecution(c *gin.Context) {
    id := c.Param("id")

    err := database.UpdateExecution(id, "failed", "", "Cancelled by user")
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }

    c.JSON(http.StatusOK, gin.H{"message": "Execution cancelled successfully"})
}