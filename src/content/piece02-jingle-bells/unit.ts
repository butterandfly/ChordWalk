import type { LearningNode, LearningUnit, NodePage } from '../../types/curriculum';
import solo from './scores/jingle-bells.solo.atex?raw';
import band from './scores/jingle-bells.full-band.atex?raw';
import traditional from './scores/jingle-bells.traditional.atex?raw';

type Page = Extract<NodePage, { kind: 'practice' }>;
type Studio = NonNullable<Page['studio']>;
const baseBpm = 112;

// Each track in these scores has one line per measure. Drop orphaned
// phrase endpoints when the other end lies outside the excerpt.
function excerpt(source: string, start: number, end: number) {
  const [header, ...tracks] = source.split('\\track ');
  return header + tracks.map((track, index) => {
    const lines = track.trim().split('\n');
    const first = lines.findIndex(line => line.endsWith('|'));
    if (first < 0 || lines.length - first !== 37) throw Error('Unexpected Jingle Bells bar layout');
    const music = lines.slice(first + start - 1, first + end).join('\n');
    const slurs: string[] = music.match(/slur \w+/g) ?? [];
    const clean = music.replace(/slur \w+/g, mark => slurs.indexOf(mark) === slurs.lastIndexOf(mark) ? '' : mark)
      .replace(/\{\s*\}/g, '');
    return '\\track ' + lines.slice(0, first).join('\n') + '\n' +
      (index === 0 ? `\\section ("m.${start}") ` : '') + clean + '\n';
  }).join('');
}

function clip(label: string, start: number, end: number) {
  return { label: `${label} · ${start}–${end}`, tex: excerpt(solo,start,end), band: excerpt(band,start,end) };
}

function page(id: string, tabLabel: string, versionLabel: string, tex: string,
  title = '', studio: Studio = {}, speed = 0.8): Page {
  return {
    id, kind: 'practice', tabLabel, songTitle: 'Jingle Bells', versionLabel, tex, studio,
    baseBpm, defaultSpeed: speed, defaultCountIn: !id.startsWith('listen'),
    defaultLoop: !!studio.clips, defaultVisibleTracks: [0,1],
    trackToggles: [
      { trackIndex: 0, onLabel: '右手', offLabel: '右手关' },
      { trackIndex: 1, onLabel: '左手', offLabel: '左手关' },
    ],
    listenOnly: !title, excludeFromLibrary: !['practice-solo','concert','traditional'].includes(id),
    todo: { id: id === 'practice-solo' ? 'piece02-solo' : 'piece02-'+id, title, pageId: id },
  };
}
function node(id: string, kind: LearningNode['kind'], title: string, subtitle: string, pages: Page[]): LearningNode {
  return { id: 'piece02-'+id, kind, chapterLabel: 'Piece 02 · '+title.split(' ')[0], title, subtitle, pages };
}
function section(id: string, name: string, first: number, last: number, hint: string, clips: ReturnType<typeof clip>[]) {
  const range = `m.${first}–${last}`;
  return node(id,'section',name,range+' · '+hint,[
    page(id,'练习',range,excerpt(solo,first,last),name.slice(3)+'双手连弹'),
    page(id+'-focus','难点',hint,clips[0].tex,'',{clips},0.6),
    page(id+'-band','合奏',range+' · 乐队',excerpt(band,first,last),'',{mode:'guide'}),
  ]);
}
const seams = [clip('A',16,20),clip('B',24,28),clip('C',32,35),clip('D',34,37)];
const blues = (blue: boolean) => String.raw`\title "Blues"
\tempo 112
\ts (4 4)
\ks C
\track ("Left" "LH")
\instrument acousticgrandpiano
\staff { score }
\tuning piano
\clef F4
` + ['C2 Eb2 E2 G2 A2','F2 Ab2 A2 C3 D3','G2 Bb2 B2 D3 E3'].map(line=>{
  const [root,flat,third,fifth,sixth] = line.split(' ');
  return `\\section ("${root[0]}") ${root}.4 ${blue ? flat+'.8 '+third+'.8' : third+'.4'} ${fifth}.8 ${fifth}.8 ${sixth}.8 ${fifth}.8 |`;
}).join('\n');
const technique = page('blues','对比','左手 · ♭3 → 3',blues(false),'C、F、G 各弹一次',{
  clips:[{label:'自然三度',tex:blues(false)},{label:'蓝调半音',tex:blues(true)}],
},0.6);
technique.trackToggles = [];
technique.defaultVisibleTracks = [0];

export const JINGLE_BELLS: LearningUnit = {
  id:'unit-04-jingle-bells', code:'Piece 02', unitType:'piece',
  pieceMeta:{composer:'James Pierpont',arranger:'Arr. Martha Mier',keySignature:'C 大调',timeSignature:'4/4 拍',measures:37,baseBpm},
  title:'《Jingle Bells》', subtitle:'从传统伴奏到爵士合奏 · Book 1 第 22–24 页',
  level:'初级', tags:['爵士合奏','蓝调半音'],
  nodes:[
    node('listen','overview','00 同一首歌，三种面貌','先听左手，再听乐队怎么接话。无需打卡。',[
      {...page('traditional','传统钢琴','传统风格 · ChordWalk 编配',traditional,'',{},1),defaultCountIn:false,excludeFromLibrary:true},
      page('listen-solo','爵士钢琴','Martha Mier · 独奏',solo,'',{},1),
      page('listen-band','爵士乐队','全乐队示范',band,'',{mode:'demo'},1),
    ]),
    section('verse','01 前奏与主歌',1,18,'左手小三度滑向大三度',[clip('C',1,2),clip('F',6,7),clip('G',8,9)]),
    section('chorus','02 副歌与变奏',19,33,'半音从左手移到右手',[clip('左手',19,20),clip('右手',27,28),clip('切分',32,33)]),
    section('coda','03 尾奏',34,37,'听低音下行，最后一拍留白',[clip('下行',34,35),clip('收尾',36,37)]),
    node('seams','transition','04 段落衔接','主歌入副歌 · 高八度变奏 · 进入尾奏 · 收尾',[
      page('seams','接缝循环','连弹接缝，保持拍点',seams[0].tex,'四处衔接流畅',{clips:seams},0.7),
    ]),
    node('performance','performance','05 全曲演奏会','独奏后关掉示范钢琴，和乐队一起收尾。',[
      page('practice-solo','全曲独奏','爵士钢琴',solo,'全曲独奏',{},1),
      page('concert','演奏会','乐队合奏',band,'全曲乐队合奏',{mode:'stage',concert:true},1),
      {...page('traditional','传统对照','传统风格 · ChordWalk 编配',traditional,'',{},1),defaultCountIn:false},
    ]),
    {...node('blues','exercise','★ 带走一个技巧','保持后半拍型，比较 E♭–E、A♭–A、B♭–B。',[technique]),optional:true},
  ],
};
