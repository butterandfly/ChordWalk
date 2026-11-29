export interface PracticeTodo {
  id: string;
  title: string;
  detail?: string;
  pageId: string;
}

export interface ConceptBlock {
  heading: string;
  body: string;
  bullets?: string[];
  callout?: string;
}

export interface FingeringCard {
  id: string;
  hand: 'RH' | 'LH' | 'BOTH';
  title: string;
  measures: string;
  summary: string;
  tips: string[];
  snippetTex: string;
}

export type NodePage =
  | {
      id: string;
      kind: 'concept';
      tabLabel: string;
      title: string;
      subtitle: string;
      blocks: ConceptBlock[];
    }
  | {
      id: string;
      kind: 'fingering';
      tabLabel: string;
      title: string;
      subtitle: string;
      intro: string;
      cards: FingeringCard[];
    }
  | {
      id: string;
      kind: 'practice';
      tabLabel: string;
      songTitle: string;
      versionLabel: string;
      description?: string;
      tex: string;
      baseBpm: number;
      defaultSpeed: number;
      defaultMetronome?: boolean;
      defaultCountIn?: boolean;
      showPianoToggle?: boolean;
      todo: PracticeTodo;
    }
  | {
      id: string;
      kind: 'summary';
      tabLabel: string;
      title: string;
      subtitle: string;
      congratsTitle: string;
      congratsBody: string;
      nextHint: string;
    };

export interface LearningNode {
  id: string;
  kind: 'lesson' | 'exercise';
  chapterLabel: string;
  title: string;
  subtitle: string;
  comingSoon?: boolean;
  pages: NodePage[];
}

export interface LearningUnit {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  level: string;
  tags: string[];
  nodes: LearningNode[];
}

export interface UserProgress {
  completedTodos: Record<string, boolean>;
  reviewedSongs: Record<string, boolean>;
  enrolledUnitIds: string[];
  lastUnitId?: string;
  lastNodeId?: string;
  lastPageId?: string;
}
