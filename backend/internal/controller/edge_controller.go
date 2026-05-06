package controller

import (
    "net/http"

    "github.com/gin-gonic/gin"
    "github.com/google/uuid"
)

func ListEdges(c *gin.Context) {
    c.JSON(http.StatusOK, []interface{}{})
}

func CreateEdge(c *gin.Context) {
    var input struct {
        WorkflowID     string `json:"workflow_id" binding:"required"`
        SourceNodeID   string `json:"source_node_id" binding:"required"`
        TargetNodeID   string `json:"target_node_id" binding:"required"`
        SourceHandle   string `json:"source_handle"`
        TargetHandle   string `json:"target_handle"`
    }
    if err := c.ShouldBindJSON(&input); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }

    id := uuid.New().String()
    c.JSON(http.StatusCreated, gin.H{"id": id})
}

func UpdateEdge(c *gin.Context) {
    id := c.Param("id")
    var input struct {
        SourceNodeID string `json:"source_node_id"`
        TargetNodeID string `json:"target_node_id"`
        SourceHandle string `json:"source_handle"`
        TargetHandle string `json:"target_handle"`
    }
    if err := c.ShouldBindJSON(&input); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }

    c.JSON(http.StatusOK, gin.H{"message": "Edge updated successfully", "id": id})
}

func DeleteEdge(c *gin.Context) {
    id := c.Param("id")
    c.JSON(http.StatusOK, gin.H{"message": "Edge deleted successfully", "id": id})
}