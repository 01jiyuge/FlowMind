package controller

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/flowmind/backend/internal/database"
)

func CreateVersion(c *gin.Context) {
	workflowID := c.Param("workflowId")
	var input struct {
		Name string `json:"name"`
	}
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "参数校验失败: " + err.Error()})
		return
	}

	workflow, err := database.GetWorkflow(workflowID)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "工作流不存在"})
		return
	}

	id, err := database.CreateWorkflowVersion(workflowID, input.Name, workflow.Definition)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"id": id, "message": "版本创建成功"})
}

func ListVersions(c *gin.Context) {
	workflowID := c.Param("workflowId")

	versions, err := database.GetWorkflowVersions(workflowID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, versions)
}

func GetVersion(c *gin.Context) {
	id := c.Param("id")

	version, err := database.GetWorkflowVersion(id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "版本不存在"})
		return
	}

	c.JSON(http.StatusOK, version)
}

func DeleteVersion(c *gin.Context) {
	id := c.Param("id")

	err := database.DeleteWorkflowVersion(id)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "版本删除成功"})
}

func RollbackVersion(c *gin.Context) {
	workflowID := c.Param("workflowId")
	versionID := c.Param("versionId")

	err := database.RollbackToVersion(workflowID, versionID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "回滚成功"})
}