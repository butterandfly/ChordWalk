import {minorHome} from './minorHome';
import {minorScore,calibration} from '../content/eMinor';
import {dailyScore, drills, harmony, jams, recommend, scales, status, today, type Diary, type Drill, type Entry} from '../content/daily';
import {mountPracticeView} from './practiceView';
import './daily.css';

const lanes=[scales,harmony,jams];
const labels=['音阶热身','和弦连接','乐队合奏'];
const date=(day:number)=>new Date(day*86400000).toISOString().slice(0,10);

export function mountDaily(stage:HTMLElement, log:Diary, save:()=>void) {
  let destroyPlayer:(()=>void)|undefined;
  const lane=(d:Drill)=>lanes.find(g=>g.includes(d))!;
  const open=(d:Drill)=>lane(d).slice(0,lane(d).indexOf(d)).every(prev=>status(log,prev).mastered);
  function note(d:Drill) {
    const s=status(log,d);
    if (!open(d)) return '可试听练习 · 前一项达标后考核';
    if (s.last?.result==='retry') return '再练一次';
    if (s.due>today()) return (s.mastered?'复习':'复测')+' · '+date(s.due);
    return s.mastered?'到期复习':s.days.length?'第二天复测':'首次挑战';
  }
  function record(d:Drill,bpm:number,result:Entry['result']) {
    log.entries.push({day:today(),id:d.id,bpm,result});
    save();
  }
  function clear() {
    destroyPlayer?.();
    destroyPlayer=undefined;
    stage.replaceChildren();
  }
  function home() {
    clear();
    if(log.key!=='C') return minorHome(stage,log,play,()=>{save();home()});
    const plan=log.minutes===5?[1,2,2]:log.minutes===20?[5,9,6]:[3,5,4];
    const selected=lanes.map(g=>recommend(log,g));
    const recent=log.entries.filter(e=>!e.id.startsWith('em-')&&e.day>today()-7);
    const activeDays=new Set(recent.map(e=>e.day)).size;
    const complete=drills.filter(d=>status(log,d).mastered).length;
    const row=(d:Drill,i?:number)=>{
      const s=status(log,d);
      const last=s.last;
      const practiced=last?.day===today();
      return `<button class="day-row" data-drill="${d.id}">
        <span><small>${i===undefined?labels[lanes.indexOf(lane(d))]:labels[i]+' · '+plan[i]+' 分钟'}${practiced?' · 今日已练':''}</small>
        <b>${d.title}</b><span>${note(d)}${last?' · 上次 '+last.bpm+' BPM':''}</span></span>
        <span class="day-target"><small>目标</small><b>${d.bpm} BPM</b>${s.mastered?'✓ 已达标':s.days.length+' / 2 天'}</span>
      </button>`;
    };
    stage.innerHTML=`<div class="path-scroll"><div class="daily">
      <small>DAILY PRACTICE　/　C MAJOR</small>
      <button class="btn" data-minor>切换 E 小调</button><h2>和乐队练伴奏</h2>
      <p>近 7 天练了 ${activeDays} 天　·　已达标 ${complete} / ${drills.length} 项</p>
      <div class="day-line"><strong>今日建议</strong><div>${[5,12,20].map(m=>`<button class="btn btn-toggle" aria-pressed="${m===log.minutes}" data-min="${m}">${m} 分钟</button>`).join('')}</div></div>
      ${selected.map(row).join('')}
      <p>时间仅供参考。三条路线独立推进，今天只练一项也可以。</p>
      <details><summary>过关与复习规则</summary><p>考核时示范钢琴静音。跟乐队按目标速度连续弹两轮，不暂停、不跳拍。弹准、合拍、手放松才确认。系统核对播放进度，音符和节奏由你自评。</p>
      <p>两个不同日期通过才进阶。之后隔 3、7、14、30 天复习，长期每 30 天一次。复习不稳会优先重练。进度随本机备份保存。</p></details>
      <details><summary>自由练习 · 全部 ${drills.length} 项</summary>${drills.map(d=>row(d)).join('')}</details>
      <details><summary>练习记录 · 最近 20 次</summary>${log.entries.filter(e=>!e.id.startsWith('em-')).slice(-20).reverse().map(e=>{
        const d=drills.find(x=>x.id===e.id);
        return d?`<p>${date(e.day)} · ${d.title} · ${e.bpm} BPM · ${{pass:'通过',practice:'练习',retry:'需重练'}[e.result]}</p>`:'';
      }).join('')||'<p>完整演奏一轮后自动记录。</p>'}</details>
    </div></div>`;
    stage.querySelector<HTMLButtonElement>('[data-minor]')!.onclick=()=>{log.key='Em';save();home()};
    stage.querySelectorAll<HTMLButtonElement>('[data-min]').forEach(btn=>btn.onclick=()=>{
      log.minutes=Number(btn.dataset.min); save(); home();
    });
    stage.querySelectorAll<HTMLButtonElement>('[data-drill]').forEach(btn=>btn.onclick=()=>{
      play(drills.find(d=>d.id===btn.dataset.drill)!);
    });
  }
  function play(d:Drill,exam=false,chosen?:number) {
    clear();
    const s=status(log,d);
    const em=d.id.startsWith('em-');
    const cal=calibration(log,d);
    const trial=chosen??cal.speed;
    const bpm=em?(exam?cal.target||trial:trial):d.bpm;
    const eligible=em?cal.day!==today():open(d)&&s.due<=today()&&!s.days.includes(today());
    const speed=s.last ? Math.max(.4,Math.min(1,s.last.bpm/d.bpm*(s.last.result==='retry'?.8:1))) : .8;
    const tempo=em?`${d.compound?'♩.':'♩'} ${exam?bpm:'<select class="btn" aria-label="试弹速度" data-tempo>'+Array.from({length:66},(_,i)=>30+i*2).map(v=>`<option ${v===bpm?'selected':''}>${v}</option>`).join('')+'</select>'} BPM`:`目标 ${bpm} BPM`;
    stage.innerHTML=`<div class="daily-head">
      <div class="day-line"><button class="btn" data-home>‹ 今日</button><strong>${d.title} · ${tempo}</strong>
      <button class="btn btn-primary" data-switch ${!eligible&&!exam?'disabled':''}>${exam?'返回陪练':eligible?em?'考核 '+(cal.target||trial):'开始考核':em?'今日已过':!open(d)?'未解锁':s.days.includes(today())?'今日已过':'待复习'}</button></div>
      <p>${d.cue}</p><div data-result aria-live="polite">${exam?'按播放，跟乐队连弹两轮。暂停后需从头再来。':(em?(d.compound?'每拍三音':'四分音符一拍'):note(d))+' · '+d.bars.length+' 小节一轮'}</div>
    </div><div class="daily-player ${em?'minor-player':''}"></div>`;
    const result=stage.querySelector<HTMLElement>('[data-result]')!;
    stage.querySelector<HTMLButtonElement>('[data-home]')!.onclick=home;
    stage.querySelector<HTMLButtonElement>('[data-switch]')!.onclick=()=>play(d,!exam,trial);
    const picker=stage.querySelector<HTMLSelectElement>('[data-tempo]');
    if(picker) picker.onchange=()=>play(d,false,Number(picker.value));
    let rounds=0;
    const handle=mountPracticeView({
      container:stage.querySelector<HTMLElement>('.daily-player')!,
      assessment:exam, beatsPerBar:d.compound?2:4, hideHeader:true, hideTodoFooter:true,isCompleted:false,onToggleTodo:()=>{},
      page:{
        id:d.id,kind:'practice',tabLabel:d.title,songTitle:d.title,versionLabel:d.title,
        baseBpm:bpm,defaultSpeed:exam||em?1:speed,defaultCountIn:true,defaultLoop:!exam,
        tex:em?minorScore(d,exam,bpm):dailyScore(d,exam),studio:{mode:exam?'stage':'guide'},
        defaultVisibleTracks:d.id==='right'?[0]:d.id==='left'?[1]:[0,1],
        todo:{id:d.id,title:d.title,pageId:d.id},
      },
      onRunState:state=>{
        if (exam) result.textContent = {
          pause:'本次中断，请按 ↺ 回到开头再考核。',
          start:'跟乐队连弹两轮，保持拍点。',
          rewind:'已回到开头，按播放重新考核。',
        }[state];
      },
      onRound:played=>{
        if (!exam) {
          record(d,played,'practice');
          result.textContent=`已跟练 ${++rounds} 轮 · ${played} BPM ${em?'':note(d)}`;
          return;
        }
        if (played<bpm) return;
        result.innerHTML='<span>两轮都弹准、合拍、放松？</span> <button class="btn btn-primary">是，通过</button> <button class="btn">还需练习</button>';
        const [yes,no]=result.querySelectorAll('button');
        yes.onclick=()=>{record(d,bpm,'pass');home();};
        no.onclick=()=>{record(d,bpm,'retry');play(d,false,em?Math.max(30,bpm-6):undefined);};
      },
    });
    destroyPlayer=handle.destroy;
  }
  home();
  return clear;
}
