package controller

import (
    "net/http"

    "github.com/gin-gonic/gin"
    "github.com/google/uuid"
)

func ListNodes(c *gin.Context) {
    c.JSON(http.StatusOK, []interface{}{})
}

func CreateNode(c *gin.Context) {
    var input struct {
        WorkflowID string                 `json:"workflow_id" binding:"required"`
        Type       string                 `json:"type" binding:"required"`
        Config     map[string]interface{} `json:"config"`
        PositionX  int                    `json:"position_x"`
        PositionY  int                    `json:"position_y"`
    }
    if err := c.ShouldBindJSON(&input); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }

    id := uuid.New().String()
    c.JSON(http.StatusCreated, gin.H{"id": id})
}

func UpdateNode(c *gin.Context) {
    id := c.Param("id")
    var input struct {
        Type      string                 `json:"type"`
        Config    map[string]interface{} `json:"config"`
        PositionX int                    `json:"position_x"`
        PositionY int                    `json:"position_y"`
    }
    if err := c.ShouldBindJSON(&input); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }

    c.JSON(http.StatusOK, gin.H{"message": "Node updated successfully", "id": id})
}

func DeleteNode(c *gin.Context) {
    id := c.Param("id")
    c.JSON(http.StatusOK, gin.H{"message": "Node deleted successfully", "id": id})
}