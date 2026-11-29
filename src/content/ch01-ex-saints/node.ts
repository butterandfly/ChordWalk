import type { LearningNode } from '../../types/curriculum';
import fakebookTex from './scores/saints.fakebook.atex?raw';
import pianoLhTex from './scores/saints.piano-lh.atex?raw';
import fullBandTex from './scores/saints.full-band.atex?raw';
import fingeringRhTex from './scores/fingering-rh.atex?raw';
import fingeringLhTex from './scores/fingering-lh.atex?raw';

export const CH01_EX_SAINTS_NODE: LearningNode = {
  id: 'ch01-ex-saints',
  kind: 'exercise',
  chapterLabel: 'Ch.01 · Exercise 1',
  title: 'When the Saints Go Marching In',
  subtitle: 'F 大调（含 B♭）与弱起小节单音伴奏练习',
  pages: [
    {
      id: 'concept',
      kind: 'concept',
      tabLabel: '知识点',
      title: 'F 大调与 3 拍弱起',
      subtitle: '本曲只有两个新要点',
      blocks: [
        {
          heading: '调号与弱起小节',
          body: '全曲仍只用左手单音根音，只需注意：',
          bullets: [
            'F 大调有 1 个降号：所有 B 音一律弹黑键 B♭（含左手 B♭ 根音）',
            '第 1 小节是 3 拍弱起（Oh when the），左手等到第 2 小节 F 和弦（saints）再落下',
            '第 16–17 小节尾音 F 有延音线，多保持 1 拍再抬手',
          ],
        },
      ],
    },
    {
      id: 'practice-lh-slow',
      kind: 'practice',
      tabLabel: '含左手版',
      songTitle: 'When the Saints Go Marching In',
      versionLabel: 'When the Saints · 含左手版',
      tex: pianoLhTex,
      baseBpm: 116,
      defaultSpeed: 0.75,
      defaultMetronome: true,
      defaultCountIn: true,
      showPianoToggle: false,
      todo: {
        id: 'ch01-saints-slow',
        pageId: 'practice-lh-slow',
        title: '完成含左手版慢速练习（75%）',
      },
    },
    {
      id: 'fingering',
      kind: 'fingering',
      tabLabel: '指法建议',
      title: 'When the Saints 重点指法',
      subtitle: '左右手全程均可零移位完成',
      intro: '',
      cards: [
        {
          id: 'saints-rh',
          hand: 'RH',
          title: '右手：F4–C5 五指位（零移位）',
          measures: '第 1–17 小节',
          summary: '全曲音域正好覆盖 F4 到 C5 五个音，4 指提前轻搭黑键 B♭4。',
          tips: ['F4(1) · G4(2) · A4(3) · B♭4(4) · C5(5)'],
          snippetTex: fingeringRhTex,
        },
        {
          id: 'saints-lh',
          hand: 'LH',
          title: '左手：B♭2–F3 固定手位',
          measures: '第 2–17 小节',
          summary: '三个和弦根音固定不动，小指提前对准黑键 B♭2。',
          tips: ['F3 → 1 指', 'C3 → 4 指', 'B♭2 → 5 指'],
          snippetTex: fingeringLhTex,
        },
      ],
    },
    {
      id: 'practice-fakebook',
      kind: 'practice',
      tabLabel: 'Fake Book',
      songTitle: 'When the Saints Go Marching In',
      versionLabel: 'When the Saints · Fake Book',
      tex: fakebookTex,
      baseBpm: 116,
      defaultSpeed: 1.0,
      defaultMetronome: false,
      defaultCountIn: true,
      showPianoToggle: false,
      todo: {
        id: 'ch01-saints-fast',
        pageId: 'practice-fakebook',
        title: '完成 Fake Book 原速练习（100%）',
      },
    },
    {
      id: 'practice-band',
      kind: 'practice',
      tabLabel: '乐队版',
      songTitle: 'When the Saints Go Marching In',
      versionLabel: 'When the Saints · 乐队合奏',
      tex: fullBandTex,
      baseBpm: 116,
      defaultSpeed: 1.0,
      defaultMetronome: false,
      defaultCountIn: true,
      showPianoToggle: true,
      todo: {
        id: 'ch01-saints-band',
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
      congratsBody: '你已掌握 F 大调含黑键 B♭ 与弱起小节的单音伴奏。',
      nextHint: '下一节：Ch.01-2 左手五度伴奏（Aura Lee）',
    },
  ],
};
