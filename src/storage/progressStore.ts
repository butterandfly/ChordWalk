import {
  CURRICULUM_UNITS,
  findNodeWithUnit,
  getUnitById,
  getUnitTodos,
} from '../content/curriculum';
import type { UserProgress } from '../types/curriculum';

const STORAGE_KEY = 'chordwalk.progress.v1';

function createEmptyProgress(): UserProgress {
  return {
    completedTodos: {},
    reviewedSongs: {},
    enrolledUnitIds: [],
  };
}

function normalizeBooleanMap(raw: unknown): Record<string, boolean> {
  if (!raw || typeof raw !== 'object') return {};
  const result: Record<string, boolean> = {};
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (value) {
      result[key] = true;
    }
  }
  return result;
}

function normalizeProgress(parsed: Partial<UserProgress>): {
  progress: UserProgress;
  migrated: boolean;
} {
  let migrated = false;
  const completedTodos = normalizeBooleanMap(parsed.completedTodos);
  const reviewedSongs = normalizeBooleanMap(parsed.reviewedSongs);

  let enrolledUnitIds: string[] = [];
  if (Array.isArray(parsed.enrolledUnitIds)) {
    const seen = new Set<string>();
    for (const id of parsed.enrolledUnitIds) {
      if (typeof id === 'string' && getUnitById(id) && !seen.has(id)) {
        seen.add(id);
        enrolledUnitIds.push(id);
      }
    }
  } else {
    migrated = true;
    for (const unit of CURRICULUM_UNITS) {
      const hasProgress = getUnitTodos(unit).some((todo) => Boolean(completedTodos[todo.id]));
      if (hasProgress) {
        enrolledUnitIds.push(unit.id);
      }
    }
  }

  const lastNodeId = typeof parsed.lastNodeId === 'string' ? parsed.lastNodeId : undefined;
  const lastPageId = typeof parsed.lastPageId === 'string' ? parsed.lastPageId : undefined;
  let lastUnitId =
    typeof parsed.lastUnitId === 'string' && getUnitById(parsed.lastUnitId)
      ? parsed.lastUnitId
      : undefined;

  if (!lastUnitId && lastNodeId) {
    const found = findNodeWithUnit(lastNodeId);
    if (found) {
      lastUnitId = found.unit.id;
      migrated = true;
    }
  }

  return {
    progress: {
      daily: parsed.daily && Array.isArray(parsed.daily.entries) ? {
        key: parsed.daily.key==="C"?"C":"Em",
        minutes: [5,12,20].includes(parsed.daily.minutes) ? parsed.daily.minutes : 12,
        entries: parsed.daily.entries.filter(e => e && typeof e.id === 'string' &&
          Number.isInteger(e.day) && Number.isFinite(e.bpm) && ['practice','pass','retry'].includes(e.result)),
      } : undefined,
      completedTodos,
      reviewedSongs,
      enrolledUnitIds,
      lastUnitId,
      lastNodeId,
      lastPageId,
    },
    migrated,
  };
}

export function loadProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyProgress();
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    if (!parsed || typeof parsed !== 'object') return createEmptyProgress();
    const { progress, migrated } = normalizeProgress(parsed);
    if (migrated) {
      saveProgress(progress);
    }
    return progress;
  } catch {
    return createEmptyProgress();
  }
}

export function saveProgress(progress: UserProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore quota/private-mode storage errors gracefully
  }
}

export function toggleTodoCompletion(progress: UserProgress, todoId: string): UserProgress {
  const nextCompleted = { ...progress.completedTodos };
  if (nextCompleted[todoId]) {
    delete nextCompleted[todoId];
  } else {
    nextCompleted[todoId] = true;
  }
  const next: UserProgress = {
    ...progress,
    completedTodos: nextCompleted,
  };
  saveProgress(next);
  return next;
}

export function toggleSongReviewed(progress: UserProgress, songKey: string): UserProgress {
  const nextReviewed = { ...progress.reviewedSongs };
  if (nextReviewed[songKey]) {
    delete nextReviewed[songKey];
  } else {
    nextReviewed[songKey] = true;
  }
  const next: UserProgress = {
    ...progress,
    reviewedSongs: nextReviewed,
  };
  saveProgress(next);
  return next;
}

export function enrollUnit(progress: UserProgress, unitId: string): UserProgress {
  if (!getUnitById(unitId) || progress.enrolledUnitIds.includes(unitId)) {
    return progress;
  }
  const next: UserProgress = {
    ...progress,
    enrolledUnitIds: [...progress.enrolledUnitIds, unitId],
  };
  saveProgress(next);
  return next;
}

export function unenrollUnit(progress: UserProgress, unitId: string): UserProgress {
  if (!progress.enrolledUnitIds.includes(unitId)) {
    return progress;
  }
  const next: UserProgress = {
    ...progress,
    enrolledUnitIds: progress.enrolledUnitIds.filter((id) => id !== unitId),
  };
  saveProgress(next);
  return next;
}

export function setLastVisited(
  progress: UserProgress,
  unitId: string,
  nodeId: string,
  pageId: string
): UserProgress {
  const next: UserProgress = {
    ...progress,
    lastUnitId: unitId,
    lastNodeId: nodeId,
    lastPageId: pageId,
  };
  saveProgress(next);
  return next;
}

export function exportProgressJson(progress: UserProgress): string {
  return JSON.stringify(progress, null, 2);
}

export function importProgressJson(jsonText: string): UserProgress {
  const parsed = JSON.parse(jsonText) as Partial<UserProgress>;
  if (
    !parsed ||
    typeof parsed !== 'object' ||
    !parsed.completedTodos ||
    typeof parsed.completedTodos !== 'object' ||
    Array.isArray(parsed.completedTodos)
  ) {
    throw new Error('无效的进度备份格式');
  }
  const { progress } = normalizeProgress(parsed);
  saveProgress(progress);
  return progress;
}
