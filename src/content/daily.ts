// C major scale degrees, with C4 at zero.
const pitch = (n:number) => 'CDEFGAB'[(n%7+7)%7] + (4+Math.floor(n/7));
const names = ['C','Dm','Em','F','G','Am','Bdim'];
const degrees = ['I','ii','iii','IV','V','vi','vii°'];
const triad = (root:number, turn=0) => [0,2,4].map((n,i)=>root+n+(i<turn?7:0)).sort((a,b)=>a-b);
const bass = (n:number) => n-14;
const voicings = [[0,2,4],[1,3,5],[-1,2,4],[0,3,5],[-1,1,4],[0,2,5],[-1,1,3]];
const chord = (notes:number[]) => '('+notes.map(pitch).join(' ')+')';
type Bar = { root:number; right:string; left:string };
export type Drill = { compound?:boolean; id:string; title:string; bpm:number; cue:string; bars:Bar[] };
const rest = 'r.1';

function scale(hands:string):Bar[] {
  const notes = [0,1,2,3,4,5,6,7,6,5,4,3,2,1,0];
  function hand(i:number,left:boolean) {
    if (!hands.includes(left?'L':'R')) return rest;
    const fingers = left?'543213212312345':'123123454321321';
    return notes.slice(i*4,i*4+4).map((n,j)=>{
      const k=i*4+j;
      return `${pitch(n-(left?7:0))}.${k===14?2:4}{txt "${fingers[k]}"}`;
    }).join(' ');
  }
  return [0,3,4,0].map((root,i)=>({root,right:hand(i,false),left:hand(i,true)}));
}

function changes(roots:number[], style:'root'|'turn'|'close'|'jam'):Bar[] {
  return roots.map((root,i)=>{
    const notes = style==='root'?triad(root):style==='turn'?triad(root,[0,1,2,1][i%4]):voicings[root];
    const right=chord(notes);
    const low=pitch(bass(root)+7);
    return {root,right:style==='jam'?right+'.4 r.4 '+right+'.4 r.4':right+'.1',
      left:style==='jam'?low+'.2 '+pitch(bass(root)+11)+'.2':low+'.1'};
  });
}
const cadence=[0,3,4,0];
export const scales:Drill[] = [
  {id:'right',title:'右手音阶',bpm:72,cue:'每拍一音，E 到 F 用 3 → 1，回程反过来。',bars:scale('R')},
  {id:'left',title:'左手音阶',bpm:72,cue:'每拍一音，G 到 A 用 1 → 3，保持均匀。',bars:scale('L')},
  {id:'both',title:'双手同向',bpm:84,cue:'每拍一音，双手相隔八度，顶音只弹一次。',bars:scale('LR')},
];
export const harmony:Drill[] = [
  {id:'primary',title:'主和弦与 IV、V',bpm:64,cue:'C → F → G → C，每四拍换一次，左手弹根音。',bars:changes(cadence,'root')},
  {id:'inversions',title:'C、F、G 转位',bpm:68,cue:'左手保持根音，右手每四拍换一次。原位 → 一转 → 二转 → 一转。',bars:changes([0,3,4].flatMap(n=>Array(4).fill(n)),'turn')},
  {id:'near',title:'就近连接',bpm:76,cue:'每四拍换一次。C 到 F 保留 C，G 到 C 保留 G。',bars:changes(cadence,'close')},
  {id:'seven',title:'七个顺阶和弦',bpm:80,cue:'每四拍换一次，从 I 到 vii° 再回 I。Bdim 是 B、D、F。',bars:changes([0,1,2,3,4,5,6,0],'root')},
];
const jamCue='左手第 1、3 拍弹根音、五音，右手同拍短奏，每小节换和弦。';
export const jams:Drill[] = [
  {id:'jam1',title:'I · IV · V · I',bpm:76,cue:jamCue,bars:changes(cadence,'jam')},
  {id:'jam2',title:'I · V · vi · IV',bpm:84,cue:jamCue,bars:changes([0,4,5,3],'jam')},
  {id:'jam3',title:'I · vi · ii · V',bpm:92,cue:jamCue,bars:changes([0,5,1,4],'jam')},
];
export const drills=[...scales,...harmony,...jams];

export function dailyScore(drill:Drill, exam=false) {
  const bars=exam?[...drill.bars,...drill.bars]:drill.bars;
  const track=(name:string,program:string,volume:number,pan:number,part:(b:Bar,i:number)=>string,clef='G2')=>
    `\\track ("${name}" "${name.slice(0,2)}") { volume ${volume} balance ${pan} }\n\\instrument ${program}\n\\staff { score }\n`+
    (program==='percussion'?'\\clef neutral\n\\articulation defaults\n':'\\tuning piano\n\\clef '+clef+'\n')+
    bars.map((b,i)=>part(b,i)+' |').join('\n')+'\n';
  const jam=jams.includes(drill);
  return `\\tempo ${drill.bpm}\n\\ts (4 4)\n\\ks C\n`+
    track('RH','0',16,8,({root,right},i)=>`\\section ("${exam && i===drill.bars.length?'② ':''}${degrees[root]} · ${names[root]}") ${right}`)+
    track('LH','0',16,8,b=>b.left,'F4')+
    track('Bass','32',10,6,({root},i)=>{
      const r=bass(root), fifth=r+(root===6?-3:4);
      return jam ? [r,r+2,fifth,bass(bars[(i+1)%bars.length].root)+1].map(n=>pitch(n)+'.4').join(' ')
        :pitch(r)+'.2 '+pitch(fifth)+'.2';
    },'F4')+
    track('Jazz Guitar','26',12,11,({root},i)=>{
      const v=chord(voicings[root]);
      return i%2 ? `r.8 ${v}.8 r.4 r.4 ${v}.8 r.8` : `r.4 ${v}.4 r.8 ${v}.8 r.4`;
    })+
    track('Drums','percussion',11,8,(_,i)=>{
      const beat=jam?'(KickHit RideMiddle).4 (SnareSideStick RideMiddle).4 RideMiddle.4':'(KickHit HiHatClosed).4 SnareSideStick.4 HiHatClosed.4';
      return beat+(i%4===3?' SnareHit.8 LowTomHit.8':' (HiHatClosed SnareSideStick).4');
    });
}

export type Entry={day:number; id:string; bpm:number; result:'practice'|'retry'|'pass'};
export type Diary={key?:"Em"|"C";minutes:number; entries:Entry[]};
export function today() {
  const d=new Date();
  return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;
}
export function status(log:Diary,d:Drill) {
  const rows=log.entries.filter(e=>e.id===d.id);
  const days=[...new Set(rows.filter(e=>e.result==='pass' && e.bpm>=d.bpm).map(e=>e.day))].sort((a,b)=>a-b);
  const last=days.at(-1);
  const mastered=days.length>=2;
  const due=last===undefined?0:last+[1,3,7,14,30][Math.min(days.length-1,4)];
  const retry=rows.filter(r=>r.result!=='practice').at(-1)?.result==='retry';
  return {days,mastered,due:retry?0:due,last:rows.at(-1)};
}
export function recommend(log:Diary,group:Drill[],day=today()) {
  const due=group.filter(d=>status(log,d).mastered && status(log,d).due<=day);
  return due.sort((a,b)=>status(log,a).due-status(log,b).due)[0] ??
    group.find(d=>!status(log,d).mastered) ??
    [...group].sort((a,b)=>status(log,a).due-status(log,b).due)[0];
}
