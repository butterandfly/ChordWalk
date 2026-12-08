import type { LearningNode } from '../../types/curriculum';
import fakebookTex from './scores/oh-susannah.fakebook.atex?raw';
import pianoLhTex from './scores/oh-susannah.piano-lh.atex?raw';
import fullBandTex from './scores/oh-susannah.full-band.atex?raw';
import fingeringLhTex from './scores/fingering-lh.atex?raw';
import fingeringRhTex from './scores/fingering-rh.atex?raw';

export const CH02_OH_SUSANNAH_NODE: LearningNode = {
  id: 'ch02-oh-susannah',
  kind: 'exercise',
  chapterLabel: 'Ch.02 · Exercise 1',
  title: '第 1、3 拍正拍伴奏',
  subtitle: 'Oh, Susannah · 正拍柱式与休止呼吸感',
  pages: [
    {
      id: 'concept',
      kind: 'concept',
      tabLabel: '知识点',
      title: '第 1、3 拍正拍柱式（1 休 3 休）',
      subtitle: '用第 2、4 拍休止给伴奏留出轻快呼吸感',
      blocks: [
        {
          heading: '本曲核心要点',
          body: '4/4 拍改为「弹 1 拍、空 1 拍」，让左手伴奏不再沉重：',
          bullets: [
            '常规小节：左手只在第 1、3 拍落下，第 2、4 拍立刻抬手休止',
            '第 5 与第 9 小节句尾例外：连续 1-2-3 拍弹 C → G → C 收束',
            '第 6 小节右手第 3–4 拍切分（八分 + 四分 + 八分），左手稳住第 3 拍 F 和弦别抢拍',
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
      songTitle: 'Oh, Susannah',
      versionLabel: 'Oh, Susannah · 含左手正拍版',
      tex: pianoLhTex,
      baseBpm: 112,
      defaultSpeed: 0.75,
      defaultMetronome: true,
      defaultCountIn: true,
      showPianoToggle: false,
      todo: {
        id: 'ch02-susannah-slow',
        pageId: 'practice-lh-slow',
        title: '完成含左手正拍版慢速练习（75%）',
      },
    },
    {
      id: 'fingering',
      kind: 'fingering',
      tabLabel: '指法建议',
      title: 'Oh, Susannah 重点指法',
      subtitle: '右手 C4–A4 零移位，左手利用 2、4 拍空档准备下一和弦',
      intro: '',
      cards: [
        {
          id: 'susannah-lh',
          hand: 'LH',
          title: '左手：借第 2、4 拍休止提前移位',
          measures: '第 2–3 & 5 小节',
          summary: '在休止拍把 5-3-1 手架轻移到下一个和弦上方，第 5 小节注意连弹三拍 C-G-C。',
          tips: ['G2–B2–D3 往下移，F3–A3–C4 往上移'],
          snippetTex: fingeringLhTex,
        },
        {
          id: 'susannah-rh',
          hand: 'RH',
          title: '右手：C4–A4 六度微跨（不换把）',
          measures: '第 2 & 6 小节',
          summary: '1 指守 C4、2 指按 D4/E4、3 指按 F4/G4、4 指或 5 指按 A4，全曲无需大跳。',
          tips: ['第 6 小节 F4(3) 接 A4(5)，注意第 3 拍切分时值'],
          snippetTex: fingeringRhTex,
        },
      ],
    },
    {
      id: 'practice-fakebook',
      kind: 'practice',
      tabLabel: 'Fake Book',
      songTitle: 'Oh, Susannah',
      versionLabel: 'Oh, Susannah · Fake Book',
      tex: fakebookTex,
      baseBpm: 112,
      defaultSpeed: 1.0,
      defaultMetronome: false,
      defaultCountIn: true,
      showPianoToggle: false,
      todo: {
        id: 'ch02-susannah-fast',
        pageId: 'practice-fakebook',
        title: '完成 Fake Book 原速练习（100%）',
      },
    },
    {
      id: 'practice-band',
      kind: 'practice',
      tabLabel: '乐队版',
      songTitle: 'Oh, Susannah',
      versionLabel: 'Oh, Susannah · 乐队合奏',
      tex: fullBandTex,
      baseBpm: 112,
      defaultSpeed: 1.0,
      defaultMetronome: false,
      defaultCountIn: true,
      showPianoToggle: true,
      todo: {
        id: 'ch02-susannah-band',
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
      congratsTitle: '已完成 Exercise 1 全部练习！',
      congratsBody: '已掌握 1、3 拍正拍柱式与休止拍呼吸感。',
      nextHint: '下一关：Exercise 2 · Camptown Races',
    },
  ],
};
