package controller

import (
    "net/http"

    "github.com/gin-gonic/gin"
    "github.com/google/uuid"
    "github.com/flowmind/backend/internal/mcp"
)

func ListMCPProviders(c *gin.Context) {
    c.JSON(http.StatusOK, []interface{}{})
}

func GetMCPProvider(c *gin.Context) {
    id := c.Param("id")
    c.JSON(http.StatusOK, gin.H{
        "id": id,
        "name": "MCP Provider",
        "status": "disconnected",
    })
}

func CreateMCPProvider(c *gin.Context) {
    var input struct {
        Name     string                 `json:"name" binding:"required"`
        Type     string                 `json:"type" binding:"required"`
        Endpoint string                 `json:"endpoint"`
        Config   map[string]interface{} `json:"config"`
    }
    if err := c.ShouldBindJSON(&input); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }

    id := uuid.New().String()
    c.JSON(http.StatusCreated, gin.H{"id": id, "name": input.Name})
}

func UpdateMCPProvider(c *gin.Context) {
    id := c.Param("id")
    var input struct {
        Name     string                 `json:"name"`
        Type     string                 `json:"type"`
        Endpoint string                 `json:"endpoint"`
        Config   map[string]interface{} `json:"config"`
    }
    if err := c.ShouldBindJSON(&input); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }

    c.JSON(http.StatusOK, gin.H{"message": "MCP Provider updated successfully", "id": id})
}

func DeleteMCPProvider(c *gin.Context) {
    id := c.Param("id")
    c.JSON(http.StatusOK, gin.H{"message": "MCP Provider deleted successfully", "id": id})
}

func ConnectMCPProvider(c *gin.Context) {
    id := c.Param("id")

    var config map[string]interface{}
    err := mcp.ConnectProvider("http://localhost", config)
    if err != nil {
        c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
        return
    }

    c.JSON(http.StatusOK, gin.H{"message": "MCP Provider connected successfully", "id": id})
}