import type { LearningNode } from '../../types/curriculum';
import fakebookTex from './scores/simple-gifts.fakebook.atex?raw';
import pianoLhTex from './scores/simple-gifts.piano-lh.atex?raw';
import fullBandTex from './scores/simple-gifts.full-band.atex?raw';
import fingeringLhTex from './scores/fingering-lh.atex?raw';
import fingeringRhTex from './scores/fingering-rh.atex?raw';

export const CH02_SIMPLE_GIFTS_NODE: LearningNode = {
  id: 'ch02-simple-gifts',
  kind: 'lesson',
  chapterLabel: 'Ch.02 · Lesson 3',
  title: '左手长音大三和弦',
  subtitle: 'Simple Gifts · 回归右手旋律 + 左手三和弦',
  pages: [
    {
      id: 'concept',
      kind: 'concept',
      tabLabel: '知识点',
      title: '右手旋律 + 左手大三和弦',
      subtitle: '把大三和弦移到左手 5-3-1 指，腾出右手弹旋律',
      blocks: [
        {
          heading: '双手分工与切换',
          body: '从本节起回到「右手旋律 + 左手伴奏」，左手从单音/五度升级为完整三和弦：',
          bullets: [
            '左手锁住 5-3-1 平直手架，在 C（C3–G3）、F（F3–C4）、G（G2–D3）间平移',
            '先单手练熟左手和弦转换，再合入右手流动的八分音符旋律',
            '尾段（第 13–17 小节）每 2 拍换一次和弦，提前看下一拍和弦字母',
          ],
          keyboards: [
            { label: 'C', notes: ['C', 'E', 'G'], root: 'C', badge: '平直' },
            { label: 'F', notes: ['F', 'A', 'C'], root: 'F', badge: '平直' },
            { label: 'G', notes: ['G', 'B', 'D'], root: 'G', badge: '平直' },
          ],
        },
      ],
    },
    {
      id: 'practice-lh-slow',
      kind: 'practice',
      tabLabel: '含左手版',
      songTitle: 'Simple Gifts',
      versionLabel: 'Simple Gifts · 含左手三和弦版',
      tex: pianoLhTex,
      baseBpm: 108,
      defaultSpeed: 0.75,
      defaultMetronome: true,
      defaultCountIn: true,
      showPianoToggle: false,
      todo: {
        id: 'ch02-gifts-slow',
        pageId: 'practice-lh-slow',
        title: '完成含左手版慢速练习（75%）',
      },
    },
    {
      id: 'fingering',
      kind: 'fingering',
      tabLabel: '指法建议',
      title: 'Simple Gifts 重点指法',
      subtitle: '左手固定 5-3-1 手架，右手以 C5–G5 为主锚点',
      intro: '',
      cards: [
        {
          id: 'gifts-lh',
          hand: 'LH',
          title: '左手：5-3-1 平行移动（后段两拍一换）',
          measures: '第 13–15 小节',
          summary: 'C、F、G 均在白键上，锁紧 5-3-1 指距直接平移，只盯小指根音落点。',
          tips: ['G 和弦向下落到 G2–B2–D3，F 和弦向上落到 F3–A3–C4'],
          snippetTex: fingeringLhTex,
        },
        {
          id: 'gifts-rh',
          hand: 'RH',
          title: '右手：B 段 C5–G5 五指位展开',
          measures: '第 10–11 小节',
          summary: '第 10 小节 5 指落高音 G5、1 指守住 C5，正好覆盖整个 B 段高音区。',
          tips: ['G5(5) → E5(3) → D5(2) → C5(1)', '第 1 小节弱起 G4 用 1 指或 2 指轻起'],
          snippetTex: fingeringRhTex,
        },
      ],
    },
    {
      id: 'practice-fakebook',
      kind: 'practice',
      tabLabel: 'Fake Book',
      songTitle: 'Simple Gifts',
      versionLabel: 'Simple Gifts · Fake Book',
      tex: fakebookTex,
      baseBpm: 108,
      defaultSpeed: 1.0,
      defaultMetronome: false,
      defaultCountIn: true,
      showPianoToggle: false,
      todo: {
        id: 'ch02-gifts-fast',
        pageId: 'practice-fakebook',
        title: '完成 Fake Book 原速练习（100%）',
      },
    },
    {
      id: 'practice-band',
      kind: 'practice',
      tabLabel: '乐队版',
      songTitle: 'Simple Gifts',
      versionLabel: 'Simple Gifts · 乐队合奏',
      tex: fullBandTex,
      baseBpm: 108,
      defaultSpeed: 1.0,
      defaultMetronome: false,
      defaultCountIn: true,
      showPianoToggle: true,
      todo: {
        id: 'ch02-gifts-band',
        pageId: 'practice-band',
        title: '完成乐队版合奏（关闭钢琴音轨）',
      },
    },
    {
      id: 'summary',
      kind: 'summary',
      tabLabel: '总结',
      title: '本节总结',
      subtitle: '',
      congratsTitle: '已完成 Lesson 3 全部练习！',
      congratsBody: '已掌握左手大三和弦配右手流动旋律。',
      nextHint: '下一节：Lesson 4 · Battle Hymn of the Republic',
    },
  ],
};
