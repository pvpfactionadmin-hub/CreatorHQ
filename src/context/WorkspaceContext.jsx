import React, { createContext, useContext, useState, useEffect } from 'react';
import { createDefaultWorkspace, ACCENT_THEMES } from '../data/defaultData';

const WorkspaceContext = createContext(null);
const STORAGE_KEY = 'creator_hq_workspaces_v1';
const ACTIVE_USER_KEY = 'creator_hq_active_user_v1';

export function WorkspaceProvider({ children }) {
  const [workspaces, setWorkspaces] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error(e);
    }
    return [createDefaultWorkspace('Créateur')];
  });

  const [activeId, setActiveId] = useState(() => {
    return localStorage.getItem(ACTIVE_USER_KEY) || '';
  });

  const [editMode, setEditMode] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(workspaces));
  }, [workspaces]);

  useEffect(() => {
    if (activeId) {
      localStorage.setItem(ACTIVE_USER_KEY, activeId);
    }
  }, [activeId]);

  const currentWorkspace =
    workspaces.find((w) => w.id === activeId) || workspaces[0];

  const accent =
    ACCENT_THEMES.find((t) => t.id === currentWorkspace?.accentId) ||
    ACCENT_THEMES[0];

  const updateCurrentWorkspace = (updater) => {
    setWorkspaces((prev) =>
      prev.map((ws) => {
        if (ws.id !== currentWorkspace.id) return ws;
        return typeof updater === 'function' ? updater(ws) : { ...ws, ...updater };
      })
    );
  };

  const createProfile = (username) => {
    const cleanName = username.trim();
    if (!cleanName) return;
    const newWs = createDefaultWorkspace(cleanName);
    setWorkspaces((prev) => [...prev, newWs]);
    setActiveId(newWs.id);
    setEditMode(false);
  };

  const deleteProfile = (id) => {
    if (workspaces.length <= 1) return;
    setWorkspaces((prev) => {
      const filtered = prev.filter((w) => w.id !== id);
      if (currentWorkspace.id === id && filtered.length > 0) {
        setActiveId(filtered[0].id);
      }
      return filtered;
    });
  };

  const importWorkspaceJSON = (jsonData) => {
    if (!jsonData || !jsonData.widgets) return false;
    const imported = {
      ...createDefaultWorkspace(jsonData.username || 'Importé'),
      ...jsonData,
      id: `user_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    };
    setWorkspaces((prev) => [...prev, imported]);
    setActiveId(imported.id);
    return true;
  };

  return (
    <WorkspaceContext.Provider
      value={{
        workspaces,
        currentWorkspace,
        setActiveId,
        createProfile,
        deleteProfile,
        updateCurrentWorkspace,
        importWorkspaceJSON,
        editMode,
        setEditMode,
        accent,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export const useWorkspace = () => useContext(WorkspaceContext);
