import type { LearningNode } from '../../types/curriculum';
import sec4Tex from './scores/sec4-coda.atex?raw';
import snipM21Tex from './scores/snippet-m21-24.atex?raw';

export const PIECE01_SEC4_NODE: LearningNode = {
  id: 'piece01-sec4',
  kind: 'section',
  chapterLabel: 'Piece 01 · Node 4',
  title: '尾声 Coda（m.21–24）',
  subtitle: '左右手角色互换 + A7(b9) → D7 → Gmaj7 摇篮曲收束',
  pages: [
    {
      id: 'concept',
      kind: 'concept',
      tabLabel: '乐段要点',
      title: '尾声的镜像对称设计',
      subtitle: '把引子的左手织体搬到右手高音区，用 Gmaj7 呼应开头',
      blocks: [
        {
          heading: '首尾呼应的三个细节',
          body: 'm.21–24 把开篇材料做了一次漂亮的镜面反转：',
          bullets: [
            'm.21–22 右手高两个八度轻奏引子的下行线条柱式（G → F# → E → D），控制在 pp 音色',
            '左手改用 5-2-1 跨八度上行琶音（G2-D3-G3 与 E3-B3-E4）托起高音区的晶莹质感',
            'm.23 出现重属减九和弦 A7(b9)（左手 A2-G3 撑七度，右手 C#5+Bb5 减七度），随后渐慢落回 Gmaj7',
          ],
          keyboards: [
            { label: 'A7(b9)', notes: ['A', 'C#', 'G', 'Bb'], root: 'A', badge: 'V7b9/V' },
            { label: 'Gmaj7 (末拍呼应)', notes: ['F#', 'G', 'B'], root: 'F#', badge: 'LH 1/2/3' },
          ],
          callout: '注意最后一小节左手尾音（F#3-G3-B3），与全曲第 1 小节第 3 拍完全同构！',
        },
      ],
    },
    {
      id: 'fingering',
      kind: 'fingering',
      tabLabel: '指法建议',
      title: 'm.21–24 指法锚点',
      subtitle: '右手高八度柱式与 m.23 减九琶音',
      intro: '',
      cards: [
        {
          id: 'p01-m21-24',
          hand: 'BOTH',
          title: 'm.21–24 角色互换与收束指法',
          measures: '第 21–24 小节',
          summary: 'm.21–22 右手保持 3/5 轻按 G5–B5，大指顺次下探 F#5 → E5 → D5；m.23 落点 C#5(1)+Bb5(5) 后 1 指穿到 E5。',
          tips: ['m.21–22 左手：5-2-1 弧线连奏上行', 'm.23 右手：1/5 → 4 → 3 → 1(E5) → 2(D5) → 5(A5)'],
          snippetTex: snipM21Tex,
        },
      ],
    },
    {
      id: 'practice-sec4',
      kind: 'practice',
      tabLabel: '分段练习',
      songTitle: 'Away in a Manger (Coda)',
      versionLabel: '尾声 Coda（m.21–24）',
      excludeFromLibrary: true,
      tex: sec4Tex,
      baseBpm: 72,
      defaultSpeed: 0.65,
      defaultMetronome: true,
      defaultCountIn: true,
      defaultLoop: true,
      tempoLadder: [
        { id: 'piece01-sec4-65', speed: 0.65, label: '65% 慢速' },
        { id: 'piece01-sec4-80', speed: 0.8, label: '80% 稳拍' },
        { id: 'piece01-sec4-100', speed: 1.0, label: '100% 原速' },
      ],
      defaultVisibleTracks: [0, 1],
      trackToggles: [
        { trackIndex: 0, onLabel: '右手：开', offLabel: '右手：关' },
        { trackIndex: 1, onLabel: '左手：开', offLabel: '左手：关' },
      ],
      todo: {
        id: 'piece01-sec4-100',
        pageId: 'practice-sec4',
        title: '以原速轻柔完成尾声（m.21–24）',
      },
    },
    {
      id: 'summary',
      kind: 'summary',
      tabLabel: '总结',
      title: 'Node 4 总结',
      subtitle: '',
      congratsTitle: '四段全部学完！',
      congratsBody: '所有单段材料均已攻克，下一节点专门消除段与段之间的接缝卡顿。',
      nextHint: '下一节点：关键衔接专项',
    },
  ],
};
