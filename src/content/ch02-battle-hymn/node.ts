import type { LearningNode } from '../../types/curriculum';
import fakebookTex from './scores/battle-hymn.fakebook.atex?raw';
import pianoLhTex from './scores/battle-hymn.piano-lh.atex?raw';
import fullBandTex from './scores/battle-hymn.full-band.atex?raw';
import fingeringLhTex from './scores/fingering-lh.atex?raw';
import fingeringRhTex from './scores/fingering-rh.atex?raw';

export const CH02_BATTLE_HYMN_NODE: LearningNode = {
  id: 'ch02-battle-hymn',
  kind: 'lesson',
  chapterLabel: 'Ch.02 · Lesson 4',
  title: '四分音符柱式伴奏',
  subtitle: 'Battle Hymn of the Republic · 每拍柱式进行曲',
  pages: [
    {
      id: 'concept',
      kind: 'concept',
      tabLabel: '知识点',
      title: '左手四分音符柱式律动',
      subtitle: '用稳定均匀的「1-2-3-4」四分音符柱式，托起右手附点进行曲',
      blocks: [
        {
          heading: '怎么弹柱式进行曲',
          body: '不再只弹每小节 1 拍长音，左手每拍稳定落键一次：',
          bullets: [
            '第 1 小节前 3 拍左手先起拍（C 和弦连弹 3 下），第 4 拍右手进入',
            '左手保持机械钟摆般均匀的 1-2-3-4，不要被右手「附点八分 + 十六分」带偏',
            '第 8 小节 F → G 向上顺移到高八度 G（G3–B3–D4）再回落 C',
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
      songTitle: 'Battle Hymn of the Republic',
      versionLabel: 'Battle Hymn · 含左手柱式版',
      tex: pianoLhTex,
      baseBpm: 104,
      defaultSpeed: 0.75,
      defaultMetronome: true,
      defaultCountIn: true,
      showPianoToggle: false,
      todo: {
        id: 'ch02-battle-slow',
        pageId: 'practice-lh-slow',
        title: '完成含左手柱式版慢速练习（75%）',
      },
    },
    {
      id: 'fingering',
      kind: 'fingering',
      tabLabel: '指法建议',
      title: 'Battle Hymn 重点指法',
      subtitle: '右手穿指跨度小，左手贴键轻弹避免手腕僵硬',
      intro: '',
      cards: [
        {
          id: 'battle-lh',
          hand: 'LH',
          title: '左手：贴键短落，第 5 小节两拍切换',
          measures: '第 4–5 小节',
          summary: '四分音符柱式不要高抬手砸琴，靠小臂自然微落即可；第 5 小节第 3 拍切到 G2–B2–D3。',
          tips: ['5-3-1 手架全程固定', '第 9 小节只弹 3 拍（1-2-3）第 4 拍干脆收手'],
          snippetTex: fingeringLhTex,
        },
        {
          id: 'battle-rh',
          hand: 'RH',
          title: '右手：E4–C5–E5 顺指展开',
          measures: '第 2–3 小节',
          summary: '第 2 小节第 3 拍用 1 指落 E4，顺手张开 2 指 G4、4 指 C5、5 指 D5，第 3 小节无需换把。',
          tips: ['附点八分 + 十六分保持「长—短」弹性进行曲感'],
          snippetTex: fingeringRhTex,
        },
      ],
    },
    {
      id: 'practice-fakebook',
      kind: 'practice',
      tabLabel: 'Fake Book',
      songTitle: 'Battle Hymn of the Republic',
      versionLabel: 'Battle Hymn · Fake Book',
      tex: fakebookTex,
      baseBpm: 104,
      defaultSpeed: 1.0,
      defaultMetronome: false,
      defaultCountIn: true,
      showPianoToggle: false,
      todo: {
        id: 'ch02-battle-fast',
        pageId: 'practice-fakebook',
        title: '完成 Fake Book 原速练习（100%）',
      },
    },
    {
      id: 'practice-band',
      kind: 'practice',
      tabLabel: '乐队版',
      songTitle: 'Battle Hymn of the Republic',
      versionLabel: 'Battle Hymn · 乐队合奏',
      tex: fullBandTex,
      baseBpm: 104,
      defaultSpeed: 1.0,
      defaultMetronome: false,
      defaultCountIn: true,
      showPianoToggle: true,
      todo: {
        id: 'ch02-battle-band',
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
      congratsTitle: '已完成 Lesson 4 全部练习！',
      congratsBody: '已掌握每拍四分音符柱式伴奏配附点旋律。',
      nextHint: '下一节：Exercise 1 · Oh, Susannah',
    },
  ],
};
