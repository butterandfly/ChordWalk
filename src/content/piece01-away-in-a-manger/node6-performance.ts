import type { LearningNode } from '../../types/curriculum';
import soloTex from './scores/away-in-a-manger.solo.atex?raw';
import fullBandTex from './scores/away-in-a-manger.full-band.atex?raw';

export const PIECE01_PERFORMANCE_NODE: LearningNode = {
  id: 'piece01-performance',
  kind: 'performance',
  chapterLabel: 'Piece 01 · Node 6',
  title: '全曲整合与室内乐合奏',
  subtitle: '65% → 80% → 100% 速度阶梯推进，并在室内弦乐合奏中完成独奏',
  pages: [
    {
      id: 'concept',
      kind: 'concept',
      tabLabel: '演奏清单',
      title: '全曲上台前检查清单',
      subtitle: '把呼吸、动态对比与踏板连成一条完整曲线',
      blocks: [
        {
          heading: '全曲动态曲线',
          body: '好的独奏不只弹对音符，更要让听众听出情绪起伏：',
          bullets: [
            '引子（pp）→ A1（mp）→ B1 酝酿 → A2（mf）→ B2（推向高潮再渐弱回 mp）→ 尾声（pp 消散）',
            '速度阶梯建议按 65%（47 BPM）→ 80%（58 BPM）→ 100%（72 BPM）依次打卡过关',
            '室内乐合奏版已为你配好尼龙吉他、原声贝斯与弦乐组：可先开着钢琴合一遍，再关闭钢琴音轨自己当主角',
          ],
        },
      ],
    },
    {
      id: 'practice-solo',
      kind: 'practice',
      tabLabel: '全曲独奏',
      songTitle: 'Away in a Manger',
      versionLabel: 'Away in a Manger · 原谱独奏版',
      tex: soloTex,
      baseBpm: 72,
      defaultSpeed: 0.65,
      defaultMetronome: true,
      defaultCountIn: true,
      tempoLadder: [
        { id: 'piece01-solo-65', speed: 0.65, label: '65% 稳拍' },
        { id: 'piece01-solo-80', speed: 0.8, label: '80% 流畅' },
        { id: 'piece01-solo-100', speed: 1.0, label: '100% 原速' },
      ],
      defaultVisibleTracks: [0, 1],
      trackToggles: [
        { trackIndex: 0, onLabel: '右手：开', offLabel: '右手：关' },
        { trackIndex: 1, onLabel: '左手：开', offLabel: '左手：关' },
      ],
      todo: {
        id: 'piece01-solo-100',
        pageId: 'practice-solo',
        title: '以 100% 原速完整弹出《Away in a Manger》独奏版',
      },
    },
    {
      id: 'practice-band',
      kind: 'practice',
      tabLabel: '乐队合奏',
      songTitle: 'Away in a Manger',
      versionLabel: 'Away in a Manger · 室内乐合奏版',
      tex: fullBandTex,
      baseBpm: 72,
      defaultSpeed: 1.0,
      defaultMetronome: false,
      defaultCountIn: true,
      defaultVisibleTracks: [0, 1],
      defaultMutedTracks: [],
      trackToggles: [
        {
          trackIndex: 0,
          trackIndices: [0, 1],
          onLabel: '🎹 钢琴：开',
          offLabel: '🔇 钢琴：关',
        },
        { trackIndex: 0, onLabel: '右手：开', offLabel: '右手：关' },
        { trackIndex: 1, onLabel: '左手：开', offLabel: '左手：关' },
      ],
      todo: {
        id: 'piece01-band-solo',
        pageId: 'practice-band',
        title: '关闭钢琴音轨，与室内弦乐乐队合奏全曲',
      },
    },
    {
      id: 'summary',
      kind: 'summary',
      tabLabel: '总结',
      title: '全曲毕业总结',
      subtitle: '',
      congratsTitle: '恭喜！已完整攻克《Away in a Manger》',
      congratsBody: '你不仅弹会了整首 Martha Mier 改编版，还掌握了 Line Cliché、增属牵引与三全音替代三个核心和声套路。',
      nextHint: '可随时在「曲目库」或本页重温室内乐合奏',
    },
  ],
};
