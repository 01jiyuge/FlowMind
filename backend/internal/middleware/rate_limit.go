package middleware

import (
	"net/http"
	"sync"
	"time"

	"github.com/gin-gonic/gin"
)

type RateLimiter struct {
	mu       sync.Mutex
	clients  map[string]*clientState
	limit    int
	window   time.Duration
}

type clientState struct {
	requestCount int
	lastReset    time.Time
}

var rateLimiter *RateLimiter

func init() {
	rateLimiter = &RateLimiter{
		clients: make(map[string]*clientState),
		limit:   100,
		window:  time.Minute,
	}
}

func RateLimitMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		clientIP := c.ClientIP()

		rateLimiter.mu.Lock()
		state, exists := rateLimiter.clients[clientIP]
		if !exists {
			state = &clientState{
				requestCount: 0,
				lastReset:    time.Now(),
			}
			rateLimiter.clients[clientIP] = state
		}

		if time.Since(state.lastReset) > rateLimiter.window {
			state.requestCount = 0
			state.lastReset = time.Now()
		}

		if state.requestCount >= rateLimiter.limit {
			rateLimiter.mu.Unlock()
			c.JSON(http.StatusTooManyRequests, gin.H{"error": "请求过于频繁，请稍后再试"})
			c.Abort()
			return
		}

		state.requestCount++
		rateLimiter.mu.Unlock()

		c.Next()
	}
}

func SetRateLimit(limit int, window time.Duration) {
	rateLimiter.mu.Lock()
	defer rateLimiter.mu.Unlock()
	rateLimiter.limit = limit
	rateLimiter.window = window
}