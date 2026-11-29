import type { LearningNode } from '../../types/curriculum';
import fakebookTex from './scores/yankee-doodle.fakebook.atex?raw';
import pianoLhTex from './scores/yankee-doodle.piano-lh.atex?raw';
import fullBandTex from './scores/yankee-doodle.full-band.atex?raw';
import fingeringRhATex from './scores/fingering-rh-a.atex?raw';
import fingeringRhBTex from './scores/fingering-rh-b.atex?raw';
import fingeringLhTex from './scores/fingering-lh.atex?raw';

export const CH01_SINGLE_BASS_NODE: LearningNode = {
  id: 'ch01-single-bass',
  kind: 'lesson',
  chapterLabel: 'Ch.01 · Lesson 1',
  title: '左手单音根音伴奏',
  subtitle: '看和弦字母，左手弹单音根音',
  pages: [
    {
      id: 'concept',
      kind: 'concept',
      tabLabel: '知识点',
      title: 'Fake Book 与左手单音根音',
      subtitle: '右手弹旋律，左手看和弦字母弹对应根音',
      blocks: [
        {
          heading: '怎么读 Fake Book',
          body: 'Fake Book 只给出单行右手旋律、歌词和上方和弦标记（C、F、G）。',
          bullets: [
            '看到 C → 左手按单音 C，保持到下一个和弦标记出现',
            '看到 F → 换单音 F；看到 G → 换单音 G',
            '本节只弹单音根音，不弹完整三和弦',
          ],
        },
      ],
    },
    {
      id: 'practice-lh-slow',
      kind: 'practice',
      tabLabel: '含左手版',
      songTitle: 'Yankee Doodle',
      versionLabel: 'Yankee Doodle · 含左手版',
      tex: pianoLhTex,
      baseBpm: 112,
      defaultSpeed: 0.75,
      defaultMetronome: true,
      defaultCountIn: true,
      showPianoToggle: false,
      todo: {
        id: 'ch01-yd-slow',
        pageId: 'practice-lh-slow',
        title: '完成含左手版慢速练习（75%）',
      },
    },
    {
      id: 'fingering',
      kind: 'fingering',
      tabLabel: '指法建议',
      title: 'Yankee Doodle 重点指法',
      subtitle: '仅标出关键手位锚点，可按个人手型微调',
      intro: '目标：减少大跳与别扭翻指。',
      cards: [
        {
          id: 'lh-anchor',
          hand: 'LH',
          title: '左手：F2–C3 固定手位',
          measures: '第 1–16 小节',
          summary: '全曲只有 C、F、G 三个低音，手掌全程不用移位。',
          tips: ['C3 → 1 指', 'G2 → 4 指', 'F2 → 5 指'],
          snippetTex: fingeringLhTex,
        },
        {
          id: 'rh-section-a',
          hand: 'RH',
          title: '右手 A 段：第 5 小节提前换 2 指',
          measures: '第 5–8 小节',
          summary: '第 1–4 小节用 3 指落 C5；第 5 小节改用 2 指落 C5，顺手够到第 6 小节 F5。',
          tips: ['第 5–6 小节：C5(2)-D5(3)-E5(4)-F5(5)', '第 7 小节：B4(3)-G4(1)-A4(2)-B4(3)-C5(4)'],
          snippetTex: fingeringRhATex,
        },
        {
          id: 'rh-section-b',
          hand: 'RH',
          title: '右手 B 段：手位下移至 E4–D5',
          measures: '第 11–12 & 15–16 小节',
          summary: '第 9 小节起 3 指移至 A4 / G4，第 12 小节 E4 自然落在 1 指。',
          tips: ['第 11–12 小节：G4(3)-A4(4)-G4(3)-F4(2)-E4(1)', '第 15 小节：G4(1)-C5(4)-B4(3)-D5(5)'],
          snippetTex: fingeringRhBTex,
        },
      ],
    },
    {
      id: 'practice-fakebook',
      kind: 'practice',
      tabLabel: 'Fake Book',
      songTitle: 'Yankee Doodle',
      versionLabel: 'Yankee Doodle · Fake Book',
      tex: fakebookTex,
      baseBpm: 112,
      defaultSpeed: 1.0,
      defaultMetronome: false,
      defaultCountIn: true,
      showPianoToggle: false,
      todo: {
        id: 'ch01-yd-fast',
        pageId: 'practice-fakebook',
        title: '完成 Fake Book 原速练习（100%）',
      },
    },
    {
      id: 'practice-band',
      kind: 'practice',
      tabLabel: '乐队版',
      songTitle: 'Yankee Doodle',
      versionLabel: 'Yankee Doodle · 乐队合奏',
      tex: fullBandTex,
      baseBpm: 112,
      defaultSpeed: 1.0,
      defaultMetronome: false,
      defaultCountIn: true,
      showPianoToggle: true,
      todo: {
        id: 'ch01-yd-band',
        pageId: 'practice-band',
        title: '完成乐队版合奏（关闭钢琴音轨）',
      },
    },
    {
      id: 'summary',
      kind: 'summary',
      tabLabel: '总结',
      title: '本节总结',
      subtitle: '全部练习项与前页同步',
      congratsTitle: '已完成本节全部练习！',
      congratsBody: '已掌握 Fake Book 左手单音根音伴奏与乐队合奏。',
      nextHint: '下一关：Exercise 1 · When the Saints Go Marching In',
    },
  ],
};
