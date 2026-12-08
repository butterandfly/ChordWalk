import type { LearningNode } from '../../types/curriculum';
import fakebookTex from './scores/camptown-races.fakebook.atex?raw';
import pianoLhTex from './scores/camptown-races.piano-lh.atex?raw';
import fullBandTex from './scores/camptown-races.full-band.atex?raw';
import fingeringLhTex from './scores/fingering-lh.atex?raw';
import fingeringRhTex from './scores/fingering-rh.atex?raw';

export const CH02_CAMPTOWN_RACES_NODE: LearningNode = {
  id: 'ch02-camptown-races',
  kind: 'exercise',
  chapterLabel: 'Ch.02 · Exercise 2',
  title: '第 2、4 拍反拍伴奏',
  subtitle: 'Camptown Races · D 大调 2、4 拍 Backbeat',
  pages: [
    {
      id: 'concept',
      kind: 'concept',
      tabLabel: '知识点',
      title: 'D 大调与 2、4 拍反拍（Backbeat）',
      subtitle: '集中强化 D、A 两个三角形和弦，配合反拍鼓点感',
      blocks: [
        {
          heading: '反拍律动与三角形手型',
          body: 'D 大调含两个升号（F♯、C♯），左手在 2、4 拍落下模拟军鼓反拍：',
          bullets: [
            '节奏型：「休—弹—休—弹」，第 1、3 拍休止时心里数重拍，第 2、4 拍干脆弹下',
            'D（D–F♯–A）与 A（A–C♯–E）都是「白—黑—白」三角形，3 指自然落黑键',
            '第 16 小节尾音按原谱在第 2、3 拍连弹两下 D 和弦收尾',
          ],
          keyboards: [
            { label: 'D', notes: ['D', 'F#', 'A'], root: 'D', badge: '三角' },
            { label: 'A', notes: ['A', 'C#', 'E'], root: 'A', badge: '三角' },
            { label: 'G', notes: ['G', 'B', 'D'], root: 'G', badge: '平直' },
          ],
        },
      ],
    },
    {
      id: 'practice-lh-slow',
      kind: 'practice',
      tabLabel: '含左手版',
      songTitle: 'Camptown Races',
      versionLabel: 'Camptown Races · 含左手反拍版',
      tex: pianoLhTex,
      baseBpm: 120,
      defaultSpeed: 0.75,
      defaultMetronome: true,
      defaultCountIn: true,
      showPianoToggle: false,
      todo: {
        id: 'ch02-camptown-slow',
        pageId: 'practice-lh-slow',
        title: '完成含左手反拍版慢速练习（75%）',
      },
    },
    {
      id: 'fingering',
      kind: 'fingering',
      tabLabel: '指法建议',
      title: 'Camptown Races 重点指法',
      subtitle: '左手三角形手架借 1、3 拍空档平移，右手第 9 小节张开八度',
      intro: '',
      cards: [
        {
          id: 'camptown-lh',
          hand: 'LH',
          title: '左手：D ↔ A 三角形平移与 G 平直切换',
          measures: '第 1 · 3 · 11 小节',
          summary: 'D 和 A 保持相同三角形手架只做纵向平移，第 11 小节切 G 时 3 指自然退回白键 B。',
          tips: ['3 指负责黑键锚点：D 和弦对 F♯3，A 和弦对 C♯3'],
          snippetTex: fingeringLhTex,
        },
        {
          id: 'camptown-rh',
          hand: 'RH',
          title: '右手：D4–D5 八度展开',
          measures: '第 9–11 小节',
          summary: '第 9 小节用 1-2-3 指上行 D4–F♯4–A4，顺势张开 5 指落高音 D5。',
          tips: ['第 9–11 小节：D4(1)-F♯4(2)-A4(3)-D5(5)-B4(4)'],
          snippetTex: fingeringRhTex,
        },
      ],
    },
    {
      id: 'practice-fakebook',
      kind: 'practice',
      tabLabel: 'Fake Book',
      songTitle: 'Camptown Races',
      versionLabel: 'Camptown Races · Fake Book',
      tex: fakebookTex,
      baseBpm: 120,
      defaultSpeed: 1.0,
      defaultMetronome: false,
      defaultCountIn: true,
      showPianoToggle: false,
      todo: {
        id: 'ch02-camptown-fast',
        pageId: 'practice-fakebook',
        title: '完成 Fake Book 原速练习（100%）',
      },
    },
    {
      id: 'practice-band',
      kind: 'practice',
      tabLabel: '乐队版',
      songTitle: 'Camptown Races',
      versionLabel: 'Camptown Races · 乐队合奏',
      tex: fullBandTex,
      baseBpm: 120,
      defaultSpeed: 1.0,
      defaultMetronome: false,
      defaultCountIn: true,
      showPianoToggle: true,
      todo: {
        id: 'ch02-camptown-band',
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
      congratsTitle: '已完成 Unit 02 全部练习！',
      congratsBody: '已掌握 12 大三和弦手型、纯伴奏模式与左手柱式/正拍/反拍伴奏。',
      nextHint: '下一章：Chapter 3 · 和弦转位与新把位',
    },
  ],
};
