import type { LearningUnit } from '../../types/curriculum';
import { PIECE01_OVERVIEW_NODE } from './node0-overview';
import { PIECE01_SEC1_NODE } from './node1-intro-a1';
import { PIECE01_SEC2_NODE } from './node2-b1';
import { PIECE01_SEC3_NODE } from './node3-a2-b2';
import { PIECE01_SEC4_NODE } from './node4-coda';
import { PIECE01_TRANSITIONS_NODE } from './node5-transitions';
import { PIECE01_PERFORMANCE_NODE } from './node6-performance';

export const UNIT_03_AWAY_IN_A_MANGER: LearningUnit = {
  id: 'unit-03-away-in-a-manger',
  code: 'Piece 01',
  unitType: 'piece',
  pieceMeta: {
    composer: 'John R. Murray',
    arranger: 'Arr. Martha Mier',
    keySignature: 'G 大调',
    timeSignature: '3/4 拍',
    measures: 24,
    baseBpm: 72,
  },
  title: '《Away in a Manger》单曲精学',
  subtitle: '分段精练、和声色彩拆解、接缝循环与室内乐合奏',
  level: '进阶',
  tags: ['单曲精学', '3/4 抒情独奏', '借用和弦 & 三全音替代', '室内乐合奏'],
  nodes: [
    PIECE01_OVERVIEW_NODE,
    PIECE01_SEC1_NODE,
    PIECE01_SEC2_NODE,
    PIECE01_SEC3_NODE,
    PIECE01_SEC4_NODE,
    PIECE01_TRANSITIONS_NODE,
    PIECE01_PERFORMANCE_NODE,
  ],
};
