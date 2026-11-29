import type { LearningNode, LearningUnit, NodePage, PracticeTodo } from '../types/curriculum';
import { CH01_SINGLE_BASS_NODE } from './ch01-single-bass/node';
import { CH01_EX_SAINTS_NODE } from './ch01-ex-saints/node';
import { CH01_LH_FIFTHS_NODE } from './ch01-lh-fifths/node';
import { CH01_EX_BALLGAME_NODE } from './ch01-ex-ballgame/node';

export type PracticeNodePage = Extract<NodePage, { kind: 'practice' }>;

export interface LibrarySongEntry {
  key: string;
  songTitle: string;
  unitId: string;
  unitCode: string;
  unitTitle: string;
  nodeId: string;
  chapterLabel: string;
  baseBpm: number;
  versions: PracticeNodePage[];
}

export const UNIT_01_LH_ROOTS_FIFTHS: LearningUnit = {
  id: 'unit-01-lh-roots-fifths',
  code: 'Unit 01',
  title: '左手单音与五度伴奏',
  subtitle: '看懂 Fake Book 和弦记号，掌握根音单音与根音+五度双音伴奏',
  level: '入门',
  tags: ['左手伴奏', 'Fake Book', '3/4 & 4/4'],
  nodes: [
    CH01_SINGLE_BASS_NODE,
    CH01_EX_SAINTS_NODE,
    CH01_LH_FIFTHS_NODE,
    CH01_EX_BALLGAME_NODE,
  ],
};

export const CURRICULUM_UNITS: LearningUnit[] = [UNIT_01_LH_ROOTS_FIFTHS];

export const CURRICULUM_NODES: LearningNode[] = CURRICULUM_UNITS.flatMap((u) => u.nodes);

export function getUnitById(unitId: string): LearningUnit | undefined {
  return CURRICULUM_UNITS.find((u) => u.id === unitId);
}

export function findNodeWithUnit(
  nodeId: string
): { unit: LearningUnit; node: LearningNode } | undefined {
  for (const unit of CURRICULUM_UNITS) {
    const node = unit.nodes.find((n) => n.id === nodeId);
    if (node) {
      return { unit, node };
    }
  }
  return undefined;
}

export function getNodeTodos(node: LearningNode): PracticeTodo[] {
  const todos: PracticeTodo[] = [];
  for (const page of node.pages) {
    if (page.kind === 'practice') {
      todos.push(page.todo);
    }
  }
  return todos;
}

export function getUnitTodos(unit: LearningUnit): PracticeTodo[] {
  return unit.nodes.flatMap((node) => getNodeTodos(node));
}

export function getUnitSongCount(unit: LearningUnit): number {
  const titles = new Set<string>();
  for (const node of unit.nodes) {
    for (const page of node.pages) {
      if (page.kind === 'practice') {
        titles.add(page.songTitle);
      }
    }
  }
  return titles.size;
}

export function getNodeProgress(
  node: LearningNode,
  completedTodos: Record<string, boolean>
): { done: number; total: number; pct: number; isComplete: boolean } {
  const todos = getNodeTodos(node);
  const done = todos.filter((t) => Boolean(completedTodos[t.id])).length;
  const total = todos.length;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  return {
    done,
    total,
    pct,
    isComplete: total > 0 && done === total,
  };
}

export function getUnitProgress(
  unit: LearningUnit,
  completedTodos: Record<string, boolean>
): {
  done: number;
  total: number;
  pct: number;
  completedNodes: number;
  totalNodes: number;
  isComplete: boolean;
} {
  const activeNodes = unit.nodes.filter((n) => !n.comingSoon);
  let done = 0;
  let total = 0;
  let completedNodes = 0;

  for (const node of activeNodes) {
    const np = getNodeProgress(node, completedTodos);
    done += np.done;
    total += np.total;
    if (np.isComplete) {
      completedNodes += 1;
    }
  }

  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  return {
    done,
    total,
    pct,
    completedNodes,
    totalNodes: activeNodes.length,
    isComplete: total > 0 && done === total,
  };
}

export function getNextRecommendedNode(
  unit: LearningUnit,
  completedTodos: Record<string, boolean>
): LearningNode | undefined {
  const activeNodes = unit.nodes.filter((n) => !n.comingSoon && n.pages.length > 0);
  if (activeNodes.length === 0) return undefined;
  return (
    activeNodes.find((node) => !getNodeProgress(node, completedTodos).isComplete) ?? activeNodes[0]
  );
}

export function getLibrarySongs(): LibrarySongEntry[] {
  const entries: LibrarySongEntry[] = [];
  for (const unit of CURRICULUM_UNITS) {
    for (const node of unit.nodes) {
      const bySong = new Map<string, LibrarySongEntry>();
      for (const page of node.pages) {
        if (page.kind !== 'practice') continue;
        const key = `${node.id}::${page.songTitle}`;
        let entry = bySong.get(key);
        if (!entry) {
          entry = {
            key,
            songTitle: page.songTitle,
            unitId: unit.id,
            unitCode: unit.code,
            unitTitle: unit.title,
            nodeId: node.id,
            chapterLabel: node.chapterLabel,
            baseBpm: page.baseBpm,
            versions: [],
          };
          bySong.set(key, entry);
          entries.push(entry);
        }
        entry.versions.push(page);
      }
    }
  }
  return entries;
}
