package router

import (
    "github.com/gin-gonic/gin"
    "github.com/flowmind/backend/internal/controller"
    "github.com/flowmind/backend/internal/middleware"
)

func SetupRoutes(r *gin.Engine) {
    r.Use(middleware.RateLimitMiddleware())
    
    r.GET("/health", controller.HealthCheck)
    r.GET("/ready", controller.ReadyCheck)
    
    api := r.Group("/api")

    api.POST("/login", controller.Login)

    protected := api.Group("")
    protected.Use(middleware.AuthMiddleware())
    {
        workflow := protected.Group("/workflows")
        {
            workflow.GET("", controller.ListWorkflows)
            workflow.POST("", controller.CreateWorkflow)
            
            workflow.GET("/:id", controller.GetWorkflow)
            workflow.PUT("/:id", controller.UpdateWorkflow)
            workflow.DELETE("/:id", controller.DeleteWorkflow)
            workflow.POST("/:id/execute", controller.ExecuteWorkflow)
            
            workflow.GET("/:id/versions", controller.ListVersions)
            workflow.POST("/:id/versions", controller.CreateVersion)
            workflow.GET("/:id/versions/:versionId", controller.GetVersion)
            workflow.DELETE("/:id/versions/:versionId", controller.DeleteVersion)
            workflow.POST("/:id/versions/:versionId/rollback", controller.RollbackVersion)
        }

        execution := protected.Group("/executions")
        {
            execution.GET("", controller.ListExecutions)
            execution.GET("/:id", controller.GetExecution)
            execution.POST("/:id/cancel", controller.CancelExecution)
        }

        mcp := protected.Group("/mcp")
        {
            mcp.GET("/providers", controller.ListMCPProviders)
            mcp.GET("/providers/:id", controller.GetMCPProvider)
            mcp.POST("/providers", controller.CreateMCPProvider)
            mcp.PUT("/providers/:id", controller.UpdateMCPProvider)
            mcp.DELETE("/providers/:id", controller.DeleteMCPProvider)
            mcp.POST("/providers/:id/connect", controller.ConnectMCPProvider)
        }

        node := protected.Group("/nodes")
        {
            node.GET("/workflow/:workflowId", controller.ListNodes)
            node.POST("", controller.CreateNode)
            node.PUT("/:id", controller.UpdateNode)
            node.DELETE("/:id", controller.DeleteNode)
        }

        edge := protected.Group("/edges")
        {
            edge.GET("/workflow/:workflowId", controller.ListEdges)
            edge.POST("", controller.CreateEdge)
            edge.PUT("/:id", controller.UpdateEdge)
            edge.DELETE("/:id", controller.DeleteEdge)
        }
    }
}