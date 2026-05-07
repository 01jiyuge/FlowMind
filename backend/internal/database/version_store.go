package database

import (
	"errors"
	"fmt"
	"sync"
	"time"

	"github.com/google/uuid"
)

type WorkflowVersion struct {
	ID         string     `json:"id"`
	WorkflowID string     `json:"workflow_id"`
	Version    string     `json:"version"`
	Name       string     `json:"name"`
	Definition string     `json:"definition"`
	CreatedAt  *time.Time `json:"created_at"`
}

var (
	versions   = make(map[string]WorkflowVersion)
	versionMu  sync.RWMutex
	versionMap = make(map[string][]string)
)

func CreateWorkflowVersion(workflowID, name, definition string) (string, error) {
	versionMu.Lock()
	defer versionMu.Unlock()

	existingVersions := versionMap[workflowID]
	newVersion := fmt.Sprintf("v%d", len(existingVersions)+1)

	now := time.Now()
	id := uuid.New().String()

	version := WorkflowVersion{
		ID:         id,
		WorkflowID: workflowID,
		Version:    newVersion,
		Name:       name,
		Definition: definition,
		CreatedAt:  &now,
	}

	versions[id] = version
	versionMap[workflowID] = append(existingVersions, id)

	return id, nil
}

func GetWorkflowVersions(workflowID string) ([]WorkflowVersion, error) {
	versionMu.RLock()
	defer versionMu.RUnlock()

	ids := versionMap[workflowID]
	result := make([]WorkflowVersion, 0, len(ids))

	for _, id := range ids {
		if v, ok := versions[id]; ok {
			result = append(result, v)
		}
	}

	return result, nil
}

func GetWorkflowVersion(id string) (WorkflowVersion, error) {
	versionMu.RLock()
	defer versionMu.RUnlock()

	v, ok := versions[id]
	if !ok {
		return WorkflowVersion{}, errors.New("version not found")
	}
	return v, nil
}

func DeleteWorkflowVersion(id string) error {
	versionMu.Lock()
	defer versionMu.Unlock()

	v, ok := versions[id]
	if !ok {
		return errors.New("version not found")
	}

	delete(versions, id)

	if ids, ok := versionMap[v.WorkflowID]; ok {
		newIds := make([]string, 0, len(ids)-1)
		for _, i := range ids {
			if i != id {
				newIds = append(newIds, i)
			}
		}
		versionMap[v.WorkflowID] = newIds
	}

	return nil
}

func RollbackToVersion(workflowID, versionID string) error {
	versionMu.RLock()
	version, ok := versions[versionID]
	versionMu.RUnlock()

	if !ok {
		return errors.New("version not found")
	}

	workflowsMu.Lock()
	w, ok := workflows[workflowID]
	if !ok {
		workflowsMu.Unlock()
		return errors.New("workflow not found")
	}

	w.Definition = version.Definition
	now := time.Now()
	w.UpdatedAt = &now
	workflows[workflowID] = w
	workflowsMu.Unlock()

	return nil
}