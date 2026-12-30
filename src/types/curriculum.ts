export interface PracticeTodo {
  id: string;
  title: string;
  detail?: string;
  pageId: string;
  optional?: boolean;
}

export interface TempoLadderStep {
  id: string;
  speed: number;
  label: string;
}

export interface FormMapSegment {
  label: string;
  measures: string;
  harmony: string;
  tag?: string;
  tone?: 'primary' | 'reuse' | 'contrast' | 'climax';
}

export interface ChordKeyboardDiagram {
  label: string;
  notes: string[];
  root?: string;
  badge?: string;
}

export interface TrackToggleConfig {
  trackIndex: number;
  trackIndices?: number[];
  onLabel: string;
  offLabel: string;
}

export interface ConceptBlock {
  heading: string;
  body: string;
  bullets?: string[];
  keyboards?: ChordKeyboardDiagram[];
  formMap?: FormMapSegment[];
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
      optional?: boolean;
      blocks: ConceptBlock[];
    }
  | {
      id: string;
      kind: 'fingering';
      tabLabel: string;
      title: string;
      subtitle: string;
      intro: string;
      optional?: boolean;
      cards: FingeringCard[];
    }
  | {
      id: string;
      kind: 'practice';
      tabLabel: string;
      songTitle: string;
      versionLabel: string;
      description?: string;
      optional?: boolean;
      tex: string;
      baseBpm: number;
      defaultSpeed: number;
      defaultMetronome?: boolean;
      defaultCountIn?: boolean;
      defaultLoop?: boolean;
      tempoLadder?: TempoLadderStep[];
      showPianoToggle?: boolean;
      defaultVisibleTracks?: number[];
      defaultMutedTracks?: number[];
      trackToggles?: TrackToggleConfig[];
      excludeFromLibrary?: boolean;
      listenOnly?: boolean;
      studio?: { mode?: "demo" | "guide" | "stage"; concert?: boolean; clips?: { label: string; tex: string; band?: string }[] };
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
  kind: 'warmup' | 'lesson' | 'exercise' | 'overview' | 'section' | 'transition' | 'performance';
  chapterLabel: string;
  title: string;
  subtitle: string;
  optional?: boolean;
  comingSoon?: boolean;
  pages: NodePage[];
}

export interface PieceMeta {
  composer?: string;
  arranger?: string;
  keySignature: string;
  timeSignature: string;
  measures: number;
  baseBpm: number;
}

export interface LearningUnit {
  id: string;
  code: string;
  unitType?: 'skill' | 'piece';
  pieceMeta?: PieceMeta;
  title: string;
  subtitle: string;
  level: string;
  tags: string[];
  nodes: LearningNode[];
}

export interface UserProgress {
  daily?: import('../content/daily').Diary;
  completedTodos: Record<string, boolean>;
  reviewedSongs: Record<string, boolean>;
  enrolledUnitIds: string[];
  lastUnitId?: string;
  lastNodeId?: string;
  lastPageId?: string;
}
