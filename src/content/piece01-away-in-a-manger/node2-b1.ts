import type { LearningNode } from '../../types/curriculum';
import sec2Tex from './scores/sec2-b1.atex?raw';
import drillLhWaltzTex from './scores/drill-lh-waltz-pedal.atex?raw';
import snipM9Tex from './scores/snippet-m9-12.atex?raw';

export const PIECE01_SEC2_NODE: LearningNode = {
  id: 'piece01-sec2',
  kind: 'section',
  chapterLabel: 'Piece 01 · Node 2',
  title: 'B1 段（m.8 弱起–m.12）',
  subtitle: '3/4 华尔兹低音伴奏 + 4 小节 D 持续属音',
  pages: [
    {
      id: 'concept',
      kind: 'concept',
      tabLabel: '乐段要点',
      title: 'B1 段核心法则',
      subtitle: '织体切换为低音+双音，建立 D 属音张力',
      blocks: [
        {
          heading: '织体与和声逻辑',
          body: 'm.9–12 连续四小节低音停在属音 D3 上，形成悬而未决的半终止：',
          bullets: [
            '左手改为典型 3/4 拍“第 1 拍低音 + 第 2 拍双音持续两拍”的摇曳律动',
            'm.9–10 为 D7（F#3+C4），m.11 短暂借回主和弦四六位 G/D（G3+B3）换气，m.12 收在温暖的 D13',
            '右手旋律都在中音区 D4–B4 之间，注意第 1 拍弱起 D4 到 m.9 之间贴键连贯',
          ],
          keyboards: [
            { label: 'D7 (LH 5 + 1/3)', notes: ['D', 'F#', 'C'], root: 'D', badge: '属七' },
            { label: 'G/D (LH 5 + 1/2)', notes: ['D', 'G', 'B'], root: 'D', badge: '主四六' },
          ],
        },
      ],
    },
    {
      id: 'fingering',
      kind: 'fingering',
      tabLabel: '指法建议',
      title: 'm.9–12 指法锚点',
      subtitle: '左手手架原地微调，右手 1–5 自然扩展',
      intro: '',
      cards: [
        {
          id: 'p01-m9-12',
          hand: 'BOTH',
          title: 'm.9–12 D 持续低音华尔兹手架',
          measures: '第 9–12 小节',
          summary: '左手 5 指锚定 D3 不离开，仅切换上方 1/3 指（F#3/C4）与 1/2 指（G3/B3）。',
          tips: ['m.9–10：D3(5) + F#3/C4(3/1)', 'm.11：D3(5) + G3/B3(2/1)', 'm.12 弱起 D5 用 5 指落准 mf'],
          snippetTex: snipM9Tex,
        },
      ],
    },
    {
      id: 'practice-sec2',
      kind: 'practice',
      tabLabel: '分段练习',
      songTitle: 'Away in a Manger (Sec 2)',
      versionLabel: 'B1 段（m.8 弱起–m.12）',
      excludeFromLibrary: true,
      tex: sec2Tex,
      baseBpm: 72,
      defaultSpeed: 0.65,
      defaultMetronome: true,
      defaultCountIn: true,
      defaultLoop: true,
      tempoLadder: [
        { id: 'piece01-sec2-65', speed: 0.65, label: '65% 慢速' },
        { id: 'piece01-sec2-80', speed: 0.8, label: '80% 稳拍' },
        { id: 'piece01-sec2-100', speed: 1.0, label: '100% 原速' },
      ],
      defaultVisibleTracks: [0, 1],
      trackToggles: [
        { trackIndex: 0, onLabel: '右手：开', offLabel: '右手：关' },
        { trackIndex: 1, onLabel: '左手：开', offLabel: '左手：关' },
      ],
      todo: {
        id: 'piece01-sec2-100',
        pageId: 'practice-sec2',
        title: '以原速流畅弹出 B1 段（m.8 弱起–m.12）',
      },
    },
    {
      id: 'opt-lh-waltz',
      kind: 'practice',
      tabLabel: '左手专项',
      optional: true,
      songTitle: 'LH Waltz Pedal Drill',
      versionLabel: '左手专项：3/4 华尔兹低音 + 双音',
      description: '训练“一拍重心下沉、二拍双音轻收”的 3/4 摇曳感，并迁移至 G-C-D7-G',
      excludeFromLibrary: true,
      tex: drillLhWaltzTex,
      baseBpm: 72,
      defaultSpeed: 0.8,
      defaultMetronome: true,
      defaultCountIn: true,
      defaultVisibleTracks: [0, 1],
      trackToggles: [
        { trackIndex: 0, onLabel: '右手：开', offLabel: '右手：关' },
        { trackIndex: 1, onLabel: '左手：开', offLabel: '左手：关' },
      ],
      todo: {
        id: 'piece01-opt-lh-2',
        pageId: 'opt-lh-waltz',
        optional: true,
        title: '完成 3/4 华尔兹低音伴奏专项练习',
      },
    },
    {
      id: 'summary',
      kind: 'summary',
      tabLabel: '总结',
      title: 'Node 2 总结',
      subtitle: '',
      congratsTitle: 'B1 段过关！',
      congratsBody: '已掌握 3/4 华尔兹低音伴奏与持续属音 D13 的悬停感。',
      nextHint: '下一节点：A2 + B2 高潮段（m.13–20）',
    },
  ],
};
