import {today,type Diary,type Drill} from '../content/daily';
import {minor,calibration} from '../content/eMinor';

export function minorHome(stage:HTMLElement,log:Diary,play:(d:Drill)=>void,refresh:()=>void){
  const plan=log.minutes===5?[1,2,2]:log.minutes===20?[5,9,6]:[3,5,4];
  const groups=[minor.slice(0,3),minor.slice(3,5),minor.slice(5)];
  const state=(d:Drill)=>calibration(log,d);
  function priority(d:Drill){
    const s=state(d);
    if(s.last?.day===today()) return 4;
    if(s.count%2) return 0;
    return s.count?2:1;
  }
  const selected=groups.map(g=>[...g].sort((a,b)=>priority(a)-priority(b)||state(a).day-state(b).day)[0]);
  const row=(d:Drill,i?:number)=>{
    const {target,last,count,day,speed}=state(d);
    const label=day===today()?'已通过 · 隔日再测':count%2?'同速复测':count?'进阶挑战':'首次定速';
    return `<button class="day-row" data-em="${d.id}"><span>
      <small>${i===undefined?'':plan[i]+' 分钟 · '}${d.compound?'6/8 · 附点四分音符':'4/4 · 四分音符'}</small>
      <b>${d.title}</b>${label}${last?' · '+(last.day===today()?'今日':'上次')+' '+last.bpm+' BPM':''}</span>
      <span class="day-target"><small>${target?'目标':'试弹'}</small><b>${target||speed} BPM</b>通过 ${count} 天</span></button>`;
  };
  stage.innerHTML=`<div class="path-scroll"><div class="daily">
    <div class="day-line"><small>DAILY PRACTICE　/　E MINOR</small><button class="btn" data-major>切换 C 大调</button></div>
    <h2>E 小调 · 双手合奏</h2>
    <p>音阶听两手是否齐落，琶音听换指，合奏听旋律能否浮出来。</p>
    <div class="day-line"><strong>今日建议</strong><div>${[5,12,20].map(m=>`<button class="btn btn-toggle" aria-pressed="${m===log.minutes}" data-min="${m}">${m} 分钟</button>`).join('')}</div></div>
    ${selected.map(row).join('')}
    <details open><summary>怎样定速</summary><p>先选能放松弹匀的速度。考核时钢琴静音，跟乐队连续两轮，音准、合拍、双手平衡才确认。系统只检查播放进度。</p>
    <p>每项独立定速。隔日同速再过，目标加 4 BPM。失误退 6 练习，考核仍用原目标。每天每项只计一次。</p></details>
    <details><summary>全部七项 · 第 61 页改编与伴奏应用</summary>${minor.map(d=>row(d)).join('')}</details>
    </div></div>`;
  stage.querySelector<HTMLButtonElement>('[data-major]')!.onclick=()=>{log.key='C';refresh()};
  stage.querySelectorAll<HTMLButtonElement>('[data-min]').forEach(b=>b.onclick=()=>{log.minutes=Number(b.dataset.min);refresh()});
  stage.querySelectorAll<HTMLButtonElement>('[data-em]').forEach(b=>b.onclick=()=>play(minor.find(d=>d.id===b.dataset.em)!));
}
