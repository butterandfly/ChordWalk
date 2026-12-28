import type { LearningNode, LearningUnit, NodePage, PracticeTodo } from '../types/curriculum';
import { CH01_SINGLE_BASS_NODE } from './ch01-single-bass/node';
import { CH01_EX_SAINTS_NODE } from './ch01-ex-saints/node';
import { CH01_LH_FIFTHS_NODE } from './ch01-lh-fifths/node';
import { CH01_EX_BALLGAME_NODE } from './ch01-ex-ballgame/node';
import { CH02_MAJOR_SHAPES_NODE } from './ch02-major-shapes/node';
import { CH02_BEAR_RH_CHORDS_NODE } from './ch02-bear-rh-chords/node';
import { CH02_YELLOW_ROSE_NODE } from './ch02-yellow-rose/node';
import { CH02_SIMPLE_GIFTS_NODE } from './ch02-simple-gifts/node';
import { CH02_BATTLE_HYMN_NODE } from './ch02-battle-hymn/node';
import { CH02_OH_SUSANNAH_NODE } from './ch02-oh-susannah/node';
import { CH02_CAMPTOWN_RACES_NODE } from './ch02-camptown-races/node';
import { UNIT_03_AWAY_IN_A_MANGER } from './piece01-away-in-a-manger/unit';
import { JINGLE_BELLS } from './piece02-jingle-bells/unit';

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

export const UNIT_02_MAJOR_CHORDS: LearningUnit = {
  id: 'unit-02-major-chords',
  code: 'Unit 02',
  title: '大三和弦与节奏伴奏',
  subtitle: '掌握 12 个大三和弦几何手型，从纯伴奏过渡到左手柱式节奏',
  level: '基础',
  tags: ['大三和弦', '伴奏模式', '左手节奏型'],
  nodes: [
    CH02_MAJOR_SHAPES_NODE,
    CH02_BEAR_RH_CHORDS_NODE,
    CH02_YELLOW_ROSE_NODE,
    CH02_SIMPLE_GIFTS_NODE,
    CH02_BATTLE_HYMN_NODE,
    CH02_OH_SUSANNAH_NODE,
    CH02_CAMPTOWN_RACES_NODE,
  ],
};

export const CURRICULUM_UNITS: LearningUnit[] = [
  UNIT_01_LH_ROOTS_FIFTHS,
  UNIT_02_MAJOR_CHORDS,
  UNIT_03_AWAY_IN_A_MANGER,
  JINGLE_BELLS,
];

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

export function isPageOptional(page: NodePage): boolean {
  if (page.kind === 'summary') return false;
  if (page.optional) return true;
  return page.kind === 'practice' && Boolean(page.todo.optional);
}

export function getNodeTodos(node: LearningNode): PracticeTodo[] {
  const todos: PracticeTodo[] = [];
  for (const page of node.pages) {
    if (page.kind === 'practice' && !page.listenOnly) {
      todos.push(page.todo);
    }
  }
  return todos;
}

export function getNodeCoreTodos(node: LearningNode): PracticeTodo[] {
  if (node.optional) return [];
  const todos: PracticeTodo[] = [];
  for (const page of node.pages) {
    if (page.kind === 'practice' && !page.listenOnly && !isPageOptional(page)) {
      todos.push(page.todo);
    }
  }
  return todos;
}

export function getNodeOptionalTodos(node: LearningNode): PracticeTodo[] {
  const todos: PracticeTodo[] = [];
  for (const page of node.pages) {
    if (page.kind === 'practice' && !page.listenOnly && (node.optional || isPageOptional(page))) {
      todos.push(page.todo);
    }
  }
  return todos;
}

export function getUnitTodos(unit: LearningUnit): PracticeTodo[] {
  return unit.nodes.flatMap((node) => getNodeCoreTodos(node));
}

export function getUnitSongCount(unit: LearningUnit): number {
  const titles = new Set<string>();
  for (const node of unit.nodes) {
    for (const page of node.pages) {
      if (page.kind === 'practice' && !page.excludeFromLibrary) {
        titles.add(page.songTitle);
      }
    }
  }
  return titles.size;
}

export function getNodeProgress(
  node: LearningNode,
  completedTodos: Record<string, boolean>
): {
  done: number;
  total: number;
  pct: number;
  isComplete: boolean;
  optionalDone: number;
  optionalTotal: number;
} {
  const coreTodos = getNodeCoreTodos(node);
  const done = coreTodos.filter((t) => Boolean(completedTodos[t.id])).length;
  const total = coreTodos.length;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  const optTodos = getNodeOptionalTodos(node);
  const optionalDone = optTodos.filter((t) => Boolean(completedTodos[t.id])).length;
  const optionalTotal = optTodos.length;

  return {
    done,
    total,
    pct,
    isComplete: total > 0 && done === total,
    optionalDone,
    optionalTotal,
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
  optionalDone: number;
  optionalTotal: number;
} {
  const activeNodes = unit.nodes.filter((n) => !n.comingSoon);
  const coreNodes = activeNodes.filter((n) => !n.optional && getNodeCoreTodos(n).length > 0);
  let done = 0;
  let total = 0;
  let completedNodes = 0;
  let optionalDone = 0;
  let optionalTotal = 0;

  for (const node of activeNodes) {
    const np = getNodeProgress(node, completedTodos);
    optionalDone += np.optionalDone;
    optionalTotal += np.optionalTotal;
  }

  for (const node of coreNodes) {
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
    totalNodes: coreNodes.length,
    isComplete: total > 0 && done === total,
    optionalDone,
    optionalTotal,
  };
}

export function getNextRecommendedNode(
  unit: LearningUnit,
  completedTodos: Record<string, boolean>
): LearningNode | undefined {
  const activeNodes = unit.nodes.filter((n) => !n.comingSoon && n.pages.length > 0);
  if (activeNodes.length === 0) return undefined;
  const coreNodes = activeNodes.filter((n) => !n.optional && getNodeCoreTodos(n).length > 0);
  return (
    coreNodes.find((node) => !getNodeProgress(node, completedTodos).isComplete) ??
    coreNodes[0] ??
    activeNodes[0]
  );
}

export function getLibrarySongs(): LibrarySongEntry[] {
  const entries: LibrarySongEntry[] = [];
  for (const unit of CURRICULUM_UNITS) {
    for (const node of unit.nodes) {
      const bySong = new Map<string, LibrarySongEntry>();
      for (const page of node.pages) {
        if (page.kind !== 'practice' || page.excludeFromLibrary) continue;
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
