import type { LearningNode } from '../../types/curriculum';
import fakebookTex from './scores/ballgame.fakebook.atex?raw';
import pianoLhTex from './scores/ballgame.piano-lh.atex?raw';
import fullBandTex from './scores/ballgame.full-band.atex?raw';
import fingeringLhTex from './scores/fingering-lh.atex?raw';
import fingeringRhTex from './scores/fingering-rh.atex?raw';

export const CH01_EX_BALLGAME_NODE: LearningNode = {
  id: 'ch01-ex-ballgame',
  kind: 'exercise',
  chapterLabel: 'Ch.01 · Exercise 2',
  title: 'Take Me Out to the Ball Game',
  subtitle: '3/4 拍 · B♭ 大调黑白键五度伴奏实战',
  pages: [
    {
      id: 'concept',
      kind: 'concept',
      tabLabel: '知识点',
      title: '3/4 拍与黑白键五度',
      subtitle: '结合黑键根音五度与三拍子圆舞曲律动',
      blocks: [
        {
          heading: '本曲核心要点',
          body: 'B♭ 大调（降 B、降 E），3/4 拍每小节 3 拍：',
          bullets: [
            '黑键五度：B♭ → B♭-F（黑配白例外）；E♭ → E♭-B♭（黑配黑，中间隔 2 黑键）',
            '白键五度：F → F-C · G → G-D · C → C-G',
            '两处临时记号：第 9 小节 F♯、第 28 小节 E♮（还原 E）',
          ],
        },
      ],
    },
    {
      id: 'practice-lh-slow',
      kind: 'practice',
      tabLabel: '含左手版',
      songTitle: 'Take Me Out to the Ball Game',
      versionLabel: 'Take Me Out to the Ball Game · 含左手五度版',
      tex: pianoLhTex,
      baseBpm: 138,
      defaultSpeed: 0.75,
      defaultMetronome: true,
      defaultCountIn: true,
      showPianoToggle: false,
      todo: {
        id: 'ch01-bg-slow',
        pageId: 'practice-lh-slow',
        title: '完成含左手五度版慢速练习（75%）',
      },
    },
    {
      id: 'fingering',
      kind: 'fingering',
      tabLabel: '指法建议',
      title: 'Take Me Out to the Ball Game 重点指法',
      subtitle: '左手锁住 5–1 五度架，右手抓准八度大跳',
      intro: '',
      cards: [
        {
          id: 'bg-lh',
          hand: 'LH',
          title: '左手：黑白键 5–1 五度架',
          measures: '第 1–32 小节',
          summary: '保持 5–1 间距，重点熟悉 B♭-F 与 E♭-B♭ 两个黑键根音位置。',
          tips: ['B♭(5)-F(1)：小指黑键、拇指白键', 'E♭(5)-B♭(1)：双黑键，手掌略向前伸'],
          snippetTex: fingeringLhTex,
        },
        {
          id: 'bg-rh',
          hand: 'RH',
          title: '右手：B♭3–B♭4 八度展开与收拢',
          measures: '第 1–4 & 17–20 小节',
          summary: '利用第 1 小节第 2 拍休止符张开八度，落地后自然收拢下行。',
          tips: ['B♭3(1) → B♭4(5)-G4(4)-F4(3)-D4(2)-F4(3)-C4(1)', '第 9 小节 G4(4)-F♯4(3)-G4(4)；第 28 小节 F4(2)-E♮4(1)-F4(2)'],
          snippetTex: fingeringRhTex,
        },
      ],
    },
    {
      id: 'practice-fakebook',
      kind: 'practice',
      tabLabel: 'Fake Book',
      songTitle: 'Take Me Out to the Ball Game',
      versionLabel: 'Take Me Out to the Ball Game · Fake Book',
      tex: fakebookTex,
      baseBpm: 138,
      defaultSpeed: 1.0,
      defaultMetronome: false,
      defaultCountIn: true,
      showPianoToggle: false,
      todo: {
        id: 'ch01-bg-fast',
        pageId: 'practice-fakebook',
        title: '完成 Fake Book 原速练习（100%）',
      },
    },
    {
      id: 'practice-band',
      kind: 'practice',
      tabLabel: '乐队版',
      songTitle: 'Take Me Out to the Ball Game',
      versionLabel: 'Take Me Out to the Ball Game · 乐队合奏',
      tex: fullBandTex,
      baseBpm: 138,
      defaultSpeed: 1.0,
      defaultMetronome: false,
      defaultCountIn: true,
      showPianoToggle: true,
      todo: {
        id: 'ch01-bg-band',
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
      congratsTitle: '已完成 Chapter 1 全部练习！',
      congratsBody: '已掌握 Fake Book 单音根音与黑白键五度左手伴奏。',
      nextHint: '下一章：Chapter 2 · 大三和弦伴奏',
    },
  ],
};
