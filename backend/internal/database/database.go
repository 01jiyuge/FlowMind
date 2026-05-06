package database

import "log"

func InitDB() {
    InitInMemoryDB()
    log.Println("Using in-memory database")
}