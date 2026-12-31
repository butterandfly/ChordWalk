import type {Diary, Drill} from './daily';

// p.61 motifs paired an octave apart. Loop whole phrases instead of internal repeats.
const eighths=(line:string)=>line.split(' ').map(n=>n.includes('.')?n:n+'.8').join(' ');
function paired(id:string,title:string,cue:string,lines:string[],compound=false):Drill {
  return {id:'em-'+id,title,cue,bpm:compound?44:56,compound,bars:lines.map(line=>{
    const right=eighths(line);
    return {right,left:right.replace(/([A-G]#?)(\d)/g,(_,n,k)=>n+(Number(k)-1)),root:0};
  })};
}
const finish='E4.2 r.2';
const changes=[
  ['E3','B2','(E4 G4 B4)','G4 B4 E5 B4'],
  ['A2','E3','(E4 A4 C5)','A4 C5 E5 C5'],
  ['B2','F#3','(D#4 F#4 A4 B4)','B4 A4 F#4 D#4'],
  ['E3','B2','(E4 G4 B4)','E4 G4 B4 E5'],
];
function application(song:boolean):Drill {
  return {id:song?'em-song':'em-chords',bpm:56,
    title:song?'G · 旋律与低音':'F · 和弦连接',
    cue:song?'右手唱出旋律，左手轻弹根音和五音。第二轮试着改变句尾。':'右手保留共同音，听 B7 的 D♯ 回到 Em 的 E。左手轻一点。',
    bars:changes.map(([root,fifth,chord,line],i)=>({
      root:i,left:song?root+'.2 '+fifth+'.2':root+'.1',
      right:song?line.split(' ').map(n=>n+'.4').join(' '):chord+'.1',
    }))};
}
export const minor:Drill[]=[
  paired('harm','A · 和声小调','第 2 题改编 · 两手齐落。上行、下行都保留 D♯，过 C–D♯ 时别抢拍。',[
    'E4 F#4 G4 A4 B4 C5 D#5 E5','F#5 E5 D#5 C5 B4 A4 G4 F#4',finish]),
  paired('mel','B · 旋律小调','第 8 题改编 · 上行 C♯、D♯，越过高音 F♯ 后下行还原 D、C。',[
    'E4 F#4 G4 A4 B4 C#5 D#5 E5','F#5 E5 D5 C5 B4 A4 G4 F#4',finish]),
  paired('turn','C · 低位折返','第 6 题改编 · 先下行，听 E–D♯–E。折返处保持八分音符等长。',[
    'E5 D5 C5 B4 A4 G4 F#4 E4','D#4 E4 F#4 G4 A4 B4 C#5 D#5','E5.2 r.2']),
  paired('arp','D · 琶音换位','第 9–10 题改编 · 每组从 E、G、B 起。首组右手 1 2 3 1 ｜ 2 1 3 2，拇指别加重。',[
    'E4 G4 B4 E5 G5 E5 B4 G4','G4 B4 E5 G5 B5 G5 E5 B4','B4 E5 G5 B5 E6 B5 G5 E5','E5.2 r.2']),
  paired('six','E · 6/8 分解和弦','第 11–12 题改编 · 每小节两大拍，每拍三音。附点音持续三格，听底鼓和边鼓。',[
    'E4 G4 B4 G4.4{d}','G4 B4 E5 B4.4{d}','B4 E5 G5 E5 G5 B5','B5 G5 E5 G5.4{d}',
    'G5 E5 B4 E5.4{d}','E5 B4 G4 B4 G4 E4','E4.4{d} r.4{d}'],true),
  application(false),application(true),
];

// Retest the same tempo on another day before raising the target.
export function calibration(log:Diary,d:Drill) {
  const rows=log.entries.filter(e=>e.id===d.id);
  let target=0, count=0, day=-1;
  for(const e of rows){
    if(e.result!=='pass'||e.day<=day||e.bpm<target) continue;
    day=e.day;
    count++;
    target=Math.min(160,e.bpm+(count%2===0?4:0));
  }
  const retry=rows.filter(e=>e.result!=='practice').at(-1)?.result==='retry';
  const last=rows.at(-1);
  const speed=target||last?.bpm||d.bpm;
  return {count,day,target,last,speed:retry&&(target||last?.result==='retry')?Math.max(30,speed-6):speed};
}
export function minorScore(d:Drill,exam:boolean,bpm:number) {
  const bars=exam?[...d.bars,...d.bars]:d.bars;
  const six=d.compound;
  const track=(name:string,program:string,volume:number,pan:number,part:(root:number,i:number)=>string,clef='G2')=>
    `\\track ("${name}" "${name.slice(0,2)}") { volume ${volume} balance ${pan} }\n\\instrument ${program}\n\\staff { score }\n`+
    (program==='percussion'?'\\clef neutral\n\\articulation defaults\n':'\\tuning piano\n\\clef '+clef+'\n')+
    bars.map(({root},i)=>part(root,i)+' |').join('\n')+'\n';
  const jam=d.id==='em-song'||d.id==='em-chords';
  const voicing=['(G3 B3)','(A3 C4)','(A3 D#4)','(G3 B3)'];
  return `\\tempo ${six?bpm*1.5:bpm}\n\\ts ${six?'(6 8)':'(4 4)'}\n\\ks G\n`+
    track('RH','0',16,8,(r,i)=>{
      const label=(i===d.bars.length?'② ':'')+(jam?['Em','Am','B7','Em'][r]:'');
      return (label?'\\section ("'+label+'") ':'')+bars[i].right;
    })+
    track('LH','0',15,8,(_,i)=>bars[i].left,'F4')+
    track('Bass','32',10,6,(r,i)=>{
      const [root,fifth]=[['E2','B2'],['A1','E2'],['B1','F#2'],['E2','B2']][r];
      return six?root+'.4{d} '+fifth+'.4{d}':root+'.2 '+fifth+(i%2?'.4 r.4':'.2');
    },'F4')+
    track('Guitar','25',10,11,(r,i)=>{
      const v=voicing[r];
      return six?'r.4 '+v+'.8 r.4 '+v+'.8':i%2?'r.8 '+v+'.8 r.4 r.4 '+v+'.8 r.8':'r.4 '+v+'.4 r.8 '+v+'.8 r.4';
    })+
    track('Drums','percussion',10,8,(_,i)=>six?
      '(KickHit HiHatClosed).8 HiHatClosed.8 HiHatClosed.8 SnareSideStick.8 HiHatClosed.8 HiHatClosed.8':
      '(KickHit HiHatClosed).4 SnareSideStick.4 HiHatClosed.4 '+((i+1)%d.bars.length?'SnareSideStick.4':'SnareSideStick.8 LowTomHit.8'));
}
