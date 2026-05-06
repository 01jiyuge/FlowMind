package main

import (
    "github.com/flowmind/backend/internal/server"
)

func main() {
    s := server.NewServer()
    s.Run()
}