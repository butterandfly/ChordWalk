import type { LearningNode } from '../../types/curriculum';
import drillTex from './scores/major-shapes-drill.atex?raw';
import flatTex from './scores/fingering-flat.atex?raw';
import triangleTex from './scores/fingering-triangle.atex?raw';
import vTex from './scores/fingering-v.atex?raw';
import specialTex from './scores/fingering-special.atex?raw';

export const CH02_MAJOR_SHAPES_NODE: LearningNode = {
  id: 'ch02-major-shapes',
  kind: 'warmup',
  chapterLabel: 'Ch.02 · Warmup',
  title: '12 大三和弦几何手型',
  subtitle: '用「隔 3 键」与 4 种手型记住全部大三和弦',
  pages: [
    {
      id: 'concept',
      kind: 'concept',
      tabLabel: '知识点',
      title: '大三和弦公式与几何手型',
      subtitle: '根音 + 大三度 + 五度；先记手指形状，不死背音名',
      blocks: [
        {
          heading: '隔 3 键找大三度',
          body: '五度已学过；大三和弦只需在根音与五度之间加上「大三度」：',
          bullets: ['从根音向上数，中间刚好隔 3 个琴键（黑白键全算）'],
          keyboards: [
            { label: 'C → E', notes: ['C', 'E'], root: 'C', badge: '隔 3 键' },
            { label: 'D → F♯', notes: ['D', 'F#'], root: 'D', badge: '隔 3 键' },
            { label: 'A♭ → C', notes: ['Ab', 'C'], root: 'Ab', badge: '隔 3 键' },
          ],
        },
        {
          heading: '平直型 & 三角形',
          body: '按琴键凹凸形状记忆最常用的 6 个大三和弦：',
          keyboards: [
            { label: 'C', notes: ['C', 'E', 'G'], root: 'C', badge: '平直' },
            { label: 'F', notes: ['F', 'A', 'C'], root: 'F', badge: '平直' },
            { label: 'G', notes: ['G', 'B', 'D'], root: 'G', badge: '平直' },
            { label: 'D', notes: ['D', 'F#', 'A'], root: 'D', badge: '三角' },
            { label: 'A', notes: ['A', 'C#', 'E'], root: 'A', badge: '三角' },
            { label: 'E', notes: ['E', 'G#', 'B'], root: 'E', badge: '三角' },
          ],
        },
        {
          heading: 'V 字型 & 特殊型',
          body: '其余 6 个黑键居多的大三和弦：',
          keyboards: [
            { label: 'D♭', notes: ['Db', 'F', 'Ab'], root: 'Db', badge: 'V 型' },
            { label: 'E♭', notes: ['Eb', 'G', 'Bb'], root: 'Eb', badge: 'V 型' },
            { label: 'A♭', notes: ['Ab', 'C', 'Eb'], root: 'Ab', badge: 'V 型' },
            { label: 'B', notes: ['B', 'D#', 'F#'], root: 'B', badge: '白黑黑' },
            { label: 'F♯', notes: ['F#', 'A#', 'C#'], root: 'F#', badge: '全黑' },
            { label: 'B♭', notes: ['Bb', 'D', 'F'], root: 'Bb', badge: '黑白白' },
          ],
        },
      ],
    },
    {
      id: 'practice-drill',
      kind: 'practice',
      tabLabel: '分组跟弹',
      songTitle: '12 大三和弦几何手型',
      versionLabel: '12 大三和弦 · 双手分组跟弹',
      tex: drillTex,
      baseBpm: 72,
      defaultSpeed: 0.75,
      defaultMetronome: true,
      defaultCountIn: true,
      excludeFromLibrary: true,
      todo: {
        id: 'ch02-shapes-drill',
        pageId: 'practice-drill',
        title: '完成 12 个大三和弦分组跟弹（75%）',
      },
    },
    {
      id: 'fingering',
      kind: 'fingering',
      tabLabel: '手型要点',
      title: '12 大三和弦指法锚点',
      subtitle: '右手固定 1-3-5，左手固定 5-3-1',
      intro: '',
      cards: [
        {
          id: 'shape-flat',
          hand: 'BOTH',
          title: '平直型：C · F · G',
          measures: '第 1–3 小节',
          summary: '全白键平齐落键，掌心保持圆拱，避免塌指。',
          tips: ['右手 1-3-5 · 左手 5-3-1'],
          snippetTex: flatTex,
        },
        {
          id: 'shape-triangle',
          hand: 'BOTH',
          title: '三角形：D · A · E',
          measures: '第 4–6 小节',
          summary: '中指（3 指）自然前伸搭在中间黑键上，1、5 指落在两侧白键。',
          tips: ['手掌整体略向前送，不要只靠翘 3 指去够黑键'],
          snippetTex: triangleTex,
        },
        {
          id: 'shape-v',
          hand: 'BOTH',
          title: 'V 字型：D♭ · E♭ · A♭',
          measures: '第 7–9 小节',
          summary: '两头指（1、5 指）落黑键，中指（3 指）向内收回白键。',
          tips: ['手腕略抬高，给 3 指留出下键空间'],
          snippetTex: vTex,
        },
        {
          id: 'shape-special',
          hand: 'BOTH',
          title: '特殊型：B · F♯ · B♭',
          measures: '第 10–12 小节',
          summary: 'B（白黑黑）、F♯（全黑）、B♭（黑白白）各有唯一轮廓，记住首音落黑/白键即可定位。',
          tips: ['F♯ 全黑键时拇指与小指触键靠黑键前端，避免滑落'],
          snippetTex: specialTex,
        },
      ],
    },
    {
      id: 'summary',
      kind: 'summary',
      tabLabel: '总结',
      title: '热身总结',
      subtitle: '',
      congratsTitle: '已完成 12 大三和弦热身！',
      congratsBody: '已建立平直 / 三角 / V 型 / 特殊四类手型记忆。',
      nextHint: '下一节：Lesson 1 · The Bear Went Over the Mountain',
    },
  ],
};
