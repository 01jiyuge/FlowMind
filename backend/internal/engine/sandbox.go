package engine

import (
	"bytes"
	"context"
	"fmt"
	"os"
	"os/exec"
	"strings"
	"time"
)

type SandboxConfig struct {
	Timeout     time.Duration
	MemoryLimit string
	CPULimit    string
}

type ExecutionResult struct {
	Output   string
	Error    string
	ExitCode int
	Duration time.Duration
}

var defaultConfig = SandboxConfig{
	Timeout:     30 * time.Second,
	MemoryLimit: "256m",
	CPULimit:    "100m",
}

func ExecuteCodeInSandbox(code string, language string) (ExecutionResult, error) {
	start := time.Now()
	
	var result ExecutionResult
	
	switch strings.ToLower(language) {
	case "python":
		result = executePython(code)
	case "javascript":
		result = executeJavaScript(code)
	case "go":
		result = executeGo(code)
	default:
		return result, fmt.Errorf("不支持的语言: %s", language)
	}
	
	result.Duration = time.Since(start)
	return result, nil
}

func executePython(code string) ExecutionResult {
	return executeInDocker(code, "python:3.11", "/usr/local/bin/python", "-c", code)
}

func executeJavaScript(code string) ExecutionResult {
	return executeInDocker(code, "node:20", "/usr/local/bin/node", "-e", code)
}

func executeGo(code string) ExecutionResult {
	return executeInDocker(code, "golang:1.22", "/usr/local/go/bin/go", "run", "/tmp/code.go")
}

func executeInDocker(code string, image string, cmd ...string) ExecutionResult {
	ctx, cancel := context.WithTimeout(context.Background(), defaultConfig.Timeout)
	defer cancel()
	
	var fullCmd []string
	fullCmd = append(fullCmd, "docker", "run", "--rm", "--memory", defaultConfig.MemoryLimit, "--cpus", defaultConfig.CPULimit)
	
	if strings.HasSuffix(image, "go") {
		fullCmd = append(fullCmd, "-v", "/tmp:/tmp")
	}
	
	fullCmd = append(fullCmd, "--network", "none", image)
	fullCmd = append(fullCmd, cmd...)
	
	var stdout, stderr bytes.Buffer
	command := exec.CommandContext(ctx, fullCmd[0], fullCmd[1:]...)
	command.Stdout = &stdout
	command.Stderr = &stderr
	
	if strings.HasSuffix(image, "go") {
		err := os.WriteFile("/tmp/code.go", []byte(code), 0644)
		if err != nil {
			return ExecutionResult{Error: fmt.Sprintf("无法写入文件: %v", err), ExitCode: 1}
		}
	} else {
		command.Stdin = strings.NewReader(code)
	}
	
	err := command.Run()
	
	var exitCode int
	if err != nil {
		if exitErr, ok := err.(*exec.ExitError); ok {
			exitCode = exitErr.ExitCode()
		} else {
			return ExecutionResult{Error: fmt.Sprintf("执行失败: %v", err), ExitCode: -1}
		}
	}
	
	return ExecutionResult{
		Output:   stdout.String(),
		Error:    stderr.String(),
		ExitCode: exitCode,
	}
}

func executeInProcess(code string, language string) ExecutionResult {
	var stdout, stderr bytes.Buffer
	var cmd *exec.Cmd
	
	switch language {
	case "python":
		cmd = exec.Command("python", "-c", code)
	case "javascript":
		cmd = exec.Command("node", "-e", code)
	default:
		return ExecutionResult{Error: fmt.Sprintf("不支持的语言: %s", language), ExitCode: 1}
	}
	
	cmd.Stdout = &stdout
	cmd.Stderr = &stderr
	
	ctx, cancel := context.WithTimeout(context.Background(), defaultConfig.Timeout)
	defer cancel()
	cmd.Env = append(cmd.Env, "PATH=/usr/bin:/bin")
	
	err := cmd.Run()
	
	var exitCode int
	if err != nil {
		if exitErr, ok := err.(*exec.ExitError); ok {
			exitCode = exitErr.ExitCode()
		} else {
			return ExecutionResult{Error: fmt.Sprintf("执行失败: %v", err), ExitCode: -1}
		}
	}
	
	return ExecutionResult{
		Output:   stdout.String(),
		Error:    stderr.String(),
		ExitCode: exitCode,
	}
}

func sanitizeCode(code string) string {
	dangerousPatterns := []string{
		"import os",
		"import subprocess",
		"os.system",
		"subprocess.",
		"exec(",
		"eval(",
		"__import__",
		"open(",
		"file(",
	}
	
	for _, pattern := range dangerousPatterns {
		code = strings.ReplaceAll(code, pattern, "")
	}
	
	return code
}