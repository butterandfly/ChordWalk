import type { LearningNode } from '../../types/curriculum';
import fakebookTex from './scores/aura-lee.fakebook.atex?raw';
import pianoLhTex from './scores/aura-lee.piano-lh.atex?raw';
import fullBandTex from './scores/aura-lee.full-band.atex?raw';
import fingeringLhTex from './scores/fingering-lh.atex?raw';
import fingeringRhTex from './scores/fingering-rh.atex?raw';

export const CH01_LH_FIFTHS_NODE: LearningNode = {
  id: 'ch01-lh-fifths',
  kind: 'lesson',
  chapterLabel: 'Ch.01 · Lesson 2',
  title: '左手五度音伴奏',
  subtitle: '用「根音 + 五度音」双音代替单音，厚实左手和声',
  pages: [
    {
      id: 'concept',
      kind: 'concept',
      tabLabel: '知识点',
      title: '左手五度音组合（Root + 5th）',
      subtitle: '小指按根音，大拇指加上方五度音，锁定手架平移',
      blocks: [
        {
          heading: '怎么弹五度伴奏',
          body: '看到和弦字母时，左手用 5 指（小指）按根音、1 指（大拇指）同时按高五度的音：',
          bullets: [
            'C → C-G · D → D-A · G → G-D · A → A-E · F → F-C',
            '固定 5–1 指距（「锁住手架」），换和弦时只找小指根音，大拇指自然落位',
          ],
        },
        {
          heading: '黑白键速找五度口诀',
          body: '不用背所有大调音阶，看两音之间的黑键数量即可：',
          bullets: [
            '白键根音：中间隔 3 个黑键（例外：B → F♯）',
            '黑键根音：中间隔 2 个黑键（例外：B♭ → F）',
          ],
        },
      ],
    },
    {
      id: 'practice-lh-slow',
      kind: 'practice',
      tabLabel: '含左手版',
      songTitle: 'Aura Lee',
      versionLabel: 'Aura Lee · 含左手五度版',
      tex: pianoLhTex,
      baseBpm: 92,
      defaultSpeed: 0.75,
      defaultMetronome: true,
      defaultCountIn: true,
      showPianoToggle: false,
      todo: {
        id: 'ch01-aura-slow',
        pageId: 'practice-lh-slow',
        title: '完成含左手五度版慢速练习（75%）',
      },
    },
    {
      id: 'fingering',
      kind: 'fingering',
      tabLabel: '指法建议',
      title: 'Aura Lee 重点指法',
      subtitle: '左手锁住 5–1 五度架，右手分两段手位',
      intro: '',
      cards: [
        {
          id: 'aura-lh',
          hand: 'LH',
          title: '左手：5–1 固定五度架平移',
          measures: '第 1–16 小节',
          summary: '本曲 5 个五度全在白键上，锁住小指与大拇指间距直接平移。',
          tips: ['全程 5 指找根音，1 指自动落五度', '第 11、15 小节每两拍换一次五度（F-C → G-D）'],
          snippetTex: fingeringLhTex,
        },
        {
          id: 'aura-rh',
          hand: 'RH',
          title: '右手：A 段 G4–D5，B 段上移至 A4–F5',
          measures: '第 1–2 & 13–15 小节',
          summary: '前 8 小节 1 指落 G4、5 指落 D5；第 9 小节起上移，第 13 小节 4 指弹 E5 以顺手够到 F5(5)。',
          tips: ['第 1–2 小节：G4(1)-C5(4)-B4(3)-C5(4)-D5(5)-A4(2)', '第 15 小节：C5(2)-B4(1)-E5(5)-D5(4) 接尾音 C5(3)'],
          snippetTex: fingeringRhTex,
        },
      ],
    },
    {
      id: 'practice-fakebook',
      kind: 'practice',
      tabLabel: 'Fake Book',
      songTitle: 'Aura Lee',
      versionLabel: 'Aura Lee · Fake Book',
      tex: fakebookTex,
      baseBpm: 92,
      defaultSpeed: 1.0,
      defaultMetronome: false,
      defaultCountIn: true,
      showPianoToggle: false,
      todo: {
        id: 'ch01-aura-fast',
        pageId: 'practice-fakebook',
        title: '完成 Fake Book 原速练习（100%）',
      },
    },
    {
      id: 'practice-band',
      kind: 'practice',
      tabLabel: '乐队版',
      songTitle: 'Aura Lee',
      versionLabel: 'Aura Lee · 乐队合奏',
      tex: fullBandTex,
      baseBpm: 92,
      defaultSpeed: 1.0,
      defaultMetronome: false,
      defaultCountIn: true,
      showPianoToggle: true,
      todo: {
        id: 'ch01-aura-band',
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
      congratsTitle: '已完成 Lesson 2 全部练习！',
      congratsBody: '已掌握白键左手五度伴奏与 5–1 手架平移。',
      nextHint: '下一关：Exercise 2 · Take Me Out to the Ball Game',
    },
  ],
};
