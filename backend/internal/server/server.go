package server

import (
    "fmt"
    "log"
    "os"

    "github.com/gin-gonic/gin"
    "github.com/flowmind/backend/internal/database"
    "github.com/flowmind/backend/internal/router"
)

type Server struct {
    router *gin.Engine
}

func NewServer() *Server {
    r := gin.Default()
    r.Use(corsMiddleware())

    return &Server{router: r}
}

func corsMiddleware() gin.HandlerFunc {
    return func(c *gin.Context) {
        c.Header("Access-Control-Allow-Origin", "*")
        c.Header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
        c.Header("Access-Control-Allow-Headers", "Content-Type, Authorization")

        if c.Request.Method == "OPTIONS" {
            c.AbortWithStatus(204)
            return
        }

        c.Next()
    }
}

func (s *Server) Run() {
    port := os.Getenv("PORT")
    if port == "" {
        port = "8080"
    }

    database.InitDB()
    router.SetupRoutes(s.router)

    addr := fmt.Sprintf("0.0.0.0:%s", port)
    log.Printf("Server starting on %s", addr)
    err := s.router.Run(addr)
    if err != nil {
        log.Fatalf("Failed to start server: %v", err)
    }
}