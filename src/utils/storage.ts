import { HistoryEntry, ToolId } from "../types";

const STORAGE_KEY = "omniai_studio_history_v1";

export function getSavedHistory(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (e) {
    console.error("Failed to load history from localStorage", e);
    return [];
  }
}

export function saveHistoryItem(
  toolId: ToolId,
  toolName: string,
  prompt: string,
  result: string
): HistoryEntry {
  const newEntry: HistoryEntry = {
    id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    toolId,
    toolName,
    prompt: prompt.slice(0, 150),
    result,
    timestamp: Date.now(),
    favorite: false,
  };

  try {
    const current = getSavedHistory();
    const updated = [newEntry, ...current].slice(0, 50); // Keep last 50
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error("Failed to save history", e);
  }

  return newEntry;
}

export function toggleFavoriteItem(id: string): HistoryEntry[] {
  try {
    const current = getSavedHistory();
    const updated = current.map((item) =>
      item.id === id ? { ...item, favorite: !item.favorite } : item
    );
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch (e) {
    console.error("Failed to toggle favorite", e);
    return [];
  }
}

export function deleteHistoryItem(id: string): HistoryEntry[] {
  try {
    const current = getSavedHistory();
    const updated = current.filter((item) => item.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch (e) {
    console.error("Failed to delete history item", e);
    return [];
  }
}

export function clearAllHistory(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {
    console.error("Failed to clear history", e);
  }
}
