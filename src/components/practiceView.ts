import { LayoutMode, synth, model } from '@coderline/alphatab';
import type { NodePage, TrackToggleConfig } from '../types/curriculum';
import { getSharedPracticePlayer } from '../utils/practicePlayerPool';

type PracticePage = Extract<NodePage, { kind: 'practice' }>;

export interface PracticeViewOptions {
  container: HTMLElement;
  page: PracticePage;
  isCompleted: boolean;
  completedTodos?: Record<string, boolean>;
  onToggleTodo: (todoId: string) => void;
  onPrevPage?: () => void;
  onNextPage?: () => void;
  assessment?: boolean;
  beatsPerBar?: number;
  onRunState?: (state:"start"|"pause"|"rewind")=>void;
  onRound?: (bpm:number)=>void;
  hideHeader?: boolean;
  hideTodoFooter?: boolean;
}

const baseUrl = import.meta.env.BASE_URL;
const SOUNDFONT_URL = `${baseUrl}soundfont/chordwalk-band.sf2`;

function formatTime(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function mountPracticeView(options: PracticeViewOptions): {
  destroy: () => void;
  updateCompleted: (completed: boolean, completedTodos?: Record<string, boolean>) => void;
} {
  const { container, page, onToggleTodo, onPrevPage, onNextPage, hideHeader, hideTodoFooter } =
    options;
  const studio = page.studio;
  const clips = studio?.clips ?? [];
  let clipIndex = 0;
  let withBand = !!studio?.mode;
  let pianoLevel = studio?.mode === 'stage' ? 0 : studio?.mode === 'demo' ? 1 : 0.25;
  let fingers = true;
  let repeats = 0;
  const presets = [40,50,60,70,80,90,100,110,120];
  let playingRound = false;
  let cleanRun = true;
  let startTime = 0;
  let minSpeed = page.defaultSpeed;
  let completed = options.isCompleted;
  let completedMap = options.completedTodos ?? {};
  let currentSpeed = page.defaultSpeed;
  let metronomeOn = Boolean(page.defaultMetronome);
  let countInOn = Boolean(page.defaultCountIn);
  let loopOn = Boolean(page.defaultLoop);
  let drawerOpen = false;
  let visibleTrackIndices = new Set<number>();
  let muteButtonsByTrack = new Map<number, HTMLButtonElement>();
  const mutedTracks = new Set<number>(page.defaultMutedTracks ?? []);
  const effectiveToggles: TrackToggleConfig[] =
    page.trackToggles && page.trackToggles.length > 0
      ? page.trackToggles
      : page.showPianoToggle
        ? [{ trackIndex: 0, onLabel: '🎹 钢琴：开', offLabel: '🔇 钢琴：关' }]
        : [];
  const toggleButtonsByIdx = new Map<number, HTMLButtonElement>();
  const speedChoices = Array.from(
    new Set([
      ...(studio ? presets.map(p => p/100) : []),
      0.5,
      0.65,
      0.75,
      0.8,
      0.9,
      1,
      1.15,
      page.defaultSpeed,
      ...(page.tempoLadder?.map((r) => r.speed) ?? []),
    ])
  ).sort((a, b) => a - b);
  let destroyed = false;

  const effectiveBpm = () => Math.round(page.baseBpm * currentSpeed);
  const getToggleTargets = (cfg: TrackToggleConfig): number[] =>
    cfg.trackIndices && cfg.trackIndices.length > 0 ? cfg.trackIndices : [cfg.trackIndex];
  const isToggleMuted = (cfg: TrackToggleConfig): boolean =>
    getToggleTargets(cfg).every((idx) => mutedTracks.has(idx));

  container.innerHTML = `
    <div class="practice-layout">
      ${
        hideHeader
          ? ''
          : `<div class="practice-header-strip">
        <div class="practice-meta">
          <strong class="practice-version-title">${page.versionLabel}</strong>
          <span class="bpm-pill" data-bpm-pill>${effectiveBpm()} BPM</span>
        </div>
        ${
          page.tempoLadder && page.tempoLadder.length > 0
            ? `<div class="tempo-ladder-bar" role="group" aria-label="速度阶梯">
          ${page.tempoLadder
            .map((rung) => {
              const isRungDone = Boolean(completedMap[rung.id]);
              const isRungActive = Math.abs(currentSpeed - rung.speed) < 0.001;
              return `<div class="tempo-rung${isRungActive ? ' is-active' : ''}${isRungDone ? ' is-done' : ''}" data-rung-wrap="${rung.id}" data-rung-val="${rung.speed}">
                <button type="button" class="tempo-rung-check" data-rung-check="${rung.id}" aria-pressed="${isRungDone}" title="打卡：${rung.label}">${isRungDone ? '✓' : '○'}</button>
                <button type="button" class="tempo-rung-speed" data-rung-speed="${rung.speed}">${rung.label} (${Math.round(page.baseBpm * rung.speed)})</button>
              </div>`;
            })
            .join('')}
        </div>`
            : page.description
              ? `<p class="practice-caption">${page.description}</p>`
              : ''
        }
      </div>`
      }

      ${studio ? `<div class="jb-tools">
        ${clips.map((c,i)=>`<button data-clip="${i}" aria-pressed="${!i}">${c.label}</button>`).join('')}
        ${clips[0]?.band ? '<button data-band aria-pressed="false">乐队</button>' : ''}
        <span class="jb-modes" ${withBand?'':'hidden'}>${['示范','陪练','演出'].map((name,i)=>
          `<button data-level="${[1,.25,0][i]}" aria-pressed="${pianoLevel===[1,.25,0][i]}">${name}</button>`).join('')}</span>
        ${page.tex.includes('txt "') ? '<button data-fingers aria-pressed="true">指法</button>' : ''}
        ${studio.concert ? '<button data-stage aria-pressed="false">全屏演奏</button>' : ''}
      </div>` : ''}
      <div class="score-stage-slot"></div>

      <section class="transport-dock transport-dock-clean" aria-label="乐谱播放控制栏">
        <div class="transport-group-left">
          <button type="button" class="btn btn-primary btn-play" disabled>
            <span class="play-label">加载音源…</span>
          </button>
          <button type="button" class="btn btn-icon btn-stop" disabled title="回到开头" aria-label="回到开头">↺</button>
          ${studio ? `<select class="dock-speed" aria-label="播放速度">
            ${presets.map(p => `<option value="${p/100}" ${currentSpeed===p/100?'selected':''}>${p}% · ${Math.round(page.baseBpm*p/100)} BPM</option>`).join('')}
          </select>` : ''}
          <span class="time-readout">00:00 / 00:00</span>
        </div>

        <div class="transport-group-right">
          ${
            studio || page.defaultLoop
              ? `<button type="button" class="btn btn-toggle btn-loop-inline" aria-pressed="${loopOn}" title="循环当前片段">循环</button>`
              : ''
          }
          <button type="button" class="btn btn-toggle btn-countin" aria-pressed="${countInOn}">
            预备拍
          </button>
          <button type="button" class="btn btn-toggle btn-metronome" aria-pressed="${metronomeOn}">
            节拍器
          </button>
          ${effectiveToggles
            .map((t, idx) => {
              const isMuted = isToggleMuted(t);
              return `<button type="button" class="btn btn-piano-mute${isMuted ? ' is-muted' : ''}" data-toggle-idx="${idx}" aria-pressed="${isMuted}" title="打开或关闭音轨">${isMuted ? t.offLabel : t.onLabel}</button>`;
            })
            .join('')}
          <button type="button" class="btn btn-settings-open" aria-expanded="false" title="更多乐谱设置">
            ⚙ 设置
          </button>
        </div>
      </section>

      ${
        hideTodoFooter
          ? ''
          : `<footer class="single-todo-bar${completed ? ' is-done' : ''}" aria-label="本页打卡与翻页">
        <label class="todo-check-label" ${page.listenOnly ? 'style="display:none"' : ''}>
          <input type="checkbox" class="todo-checkbox" ${completed ? 'checked' : ''} />
          <div class="todo-text">
            <div class="todo-title">${page.todo.title}</div>
            ${page.todo.detail ? `<div class="todo-detail">${page.todo.detail}</div>` : ''}
          </div>
        </label>
        <div class="page-nav-buttons">
          <button type="button" class="btn btn-page-nav btn-prev-step"${onPrevPage ? '' : ' disabled'}>← 上一页</button>
          <button type="button" class="btn btn-page-nav btn-next-step"${onNextPage ? '' : ' disabled'}>下一页 →</button>
        </div>
      </footer>`
      }

      <div class="sheet-backdrop" hidden></div>
      <aside class="settings-drawer" aria-label="乐谱设置与混音台" hidden>
        <div class="sheet-handle" aria-hidden="true"></div>
        <div class="sheet-header">
          <h3>乐谱设置</h3>
          <button type="button" class="btn btn-ghost btn-settings-close">完成</button>
        </div>

        <div class="sheet-body">
          ${studio ? `<div class="sheet-section jb-auto">
            <label><input type="checkbox" data-auto> 循环加速</label>
            <label>每 <select data-every><option>1</option><option selected>2</option><option>3</option><option>4</option></select> 遍</label>
            <label>增加 <select data-increment><option>2</option><option selected>5</option><option>10</option></select>%</label>
            <label>上限 <select data-limit>${presets.map(p=>`<option ${p===90?'selected':''}>${p}</option>`).join('')}</select>%</label>
          </div>` : ''}
          <div class="sheet-section">
            <div class="sheet-section-title"><span>播放与显示</span></div>
            <div class="sheet-display-grid">
              <label class="field-inline">
                <span>速度</span>
                ${studio ? '<button class="btn" data-step="-5">−5</button>' : ''}
                <select class="select-control speed-select" aria-label="播放速度">
                  ${speedChoices
                    .map(
                      (spd) =>
                        `<option value="${spd}"${Math.abs(currentSpeed - spd) < 0.001 ? ' selected' : ''}>${Math.round(spd * 100)}% (${Math.round(page.baseBpm * spd)} BPM)</option>`
                    )
                    .join('')}
                </select>
                ${studio ? '<button class="btn" data-step="5">+5</button>' : ''}
              </label>

              <label class="field-inline">
                <span>布局</span>
                <select class="select-control layout-select" aria-label="乐谱布局">
                  <option value="page" selected>分页视图</option>
                  <option value="horizontal">横向滚动</option>
                </select>
              </label>

              <label class="field-inline">
                <span>缩放</span>
                <select class="select-control zoom-select" aria-label="乐谱缩放">
                  <option value="0.8">80%</option>
                  <option value="0.95">95%</option>
                  <option value="1" selected>100%</option>
                  <option value="1.15">115%</option>
                </select>
              </label>

              <button type="button" class="btn btn-toggle btn-loop" aria-pressed="${loopOn}">
                循环播放
              </button>
            </div>
          </div>

          <div class="sheet-section">
            <div class="sheet-section-title">
              <span>声部混音</span>
              <button type="button" class="btn btn-ghost btn-show-all-tracks">全部显示</button>
            </div>
            <div class="track-list"></div>
          </div>

          <details class="tex-inspector">
            <summary>查看 / 临时编辑 alphaTex 源码</summary>
            <textarea class="tex-editor" spellcheck="false" aria-label="alphaTex 源码"></textarea>
            <div class="tex-actions">
              <button type="button" class="btn btn-primary btn-apply-tex">重新渲染</button>
              <button type="button" class="btn btn-reset-tex">恢复默认</button>
            </div>
            <p class="tex-error" hidden></p>
          </details>
        </div>
      </aside>
    </div>
  `;

  const bpmPill = container.querySelector<HTMLSpanElement>('[data-bpm-pill]');
  const stageSlot = container.querySelector('.score-stage-slot') as HTMLDivElement;

  const singleTodoBar = container.querySelector<HTMLElement>('.single-todo-bar');
  const todoCheckbox = container.querySelector<HTMLInputElement>('.todo-checkbox');
  const prevStepBtn = container.querySelector<HTMLButtonElement>('.btn-prev-step');
  const nextStepBtn = container.querySelector<HTMLButtonElement>('.btn-next-step');

  const playBtn = container.querySelector('.btn-play') as HTMLButtonElement;
  const playLabel = container.querySelector('.play-label') as HTMLSpanElement;
  const stopBtn = container.querySelector('.btn-stop') as HTMLButtonElement;
  const timeReadout = container.querySelector('.time-readout') as HTMLSpanElement;
  const countInBtn = container.querySelector('.btn-countin') as HTMLButtonElement;
  const metronomeBtn = container.querySelector('.btn-metronome') as HTMLButtonElement;
  const loopInlineBtn = container.querySelector<HTMLButtonElement>('.btn-loop-inline');
  container.querySelectorAll<HTMLButtonElement>('[data-toggle-idx]').forEach((btn) => {
    const idx = Number(btn.dataset.toggleIdx);
    if (!Number.isNaN(idx)) {
      toggleButtonsByIdx.set(idx, btn);
    }
  });
  const settingsOpenBtn = container.querySelector('.btn-settings-open') as HTMLButtonElement;

  const sheetBackdrop = container.querySelector('.sheet-backdrop') as HTMLDivElement;
  const settingsDrawer = container.querySelector('.settings-drawer') as HTMLElement;
  const settingsCloseBtn = container.querySelector('.btn-settings-close') as HTMLButtonElement;
  const speedSelect = container.querySelector('.speed-select') as HTMLSelectElement;
  const dockSpeed = container.querySelector<HTMLSelectElement>('.dock-speed');
  if (dockSpeed && !Array.from(dockSpeed.options).some(o=>Number(o.value)===currentSpeed)) {
    const custom = new Option(effectiveBpm()+" BPM",String(currentSpeed),true,true);
    custom.dataset.custom = "true";
    dockSpeed.add(custom);
  }
  const layoutSelect = container.querySelector('.layout-select') as HTMLSelectElement;
  const zoomSelect = container.querySelector('.zoom-select') as HTMLSelectElement;
  const loopBtn = container.querySelector('.btn-loop') as HTMLButtonElement;
  const showAllTracksBtn = container.querySelector('.btn-show-all-tracks') as HTMLButtonElement;
  const trackListEl = container.querySelector('.track-list') as HTMLDivElement;

  const texEditor = container.querySelector('.tex-editor') as HTMLTextAreaElement;
  const applyTexBtn = container.querySelector('.btn-apply-tex') as HTMLButtonElement;
  const resetTexBtn = container.querySelector('.btn-reset-tex') as HTMLButtonElement;
  const texErrorEl = container.querySelector('.tex-error') as HTMLParagraphElement;

  texEditor.value = page.tex;

  const shared = getSharedPracticePlayer(SOUNDFONT_URL);
  const { api } = shared;
  stageSlot.replaceWith(shared.stageEl);
  shared.stageEl.scrollTop = 0;
  shared.stageEl.scrollLeft = 0;

  try {
    api.stop();
  } catch {
    // Ignore stop errors if player isn't initialized yet
  }
  api.playbackRange = null;
  api.settings.display.layoutMode = LayoutMode.Page;
  api.settings.display.scale = 1.0;
  api.updateSettings();

  // Native looping skips alphaTab's count-in. For counted loops wait for
  // the natural stop, then play again from the reset cursor.
  let replayAfterStop = false;
  function syncLoopMode(): void {
    api.isLooping = loopOn && !countInOn;
    if (!loopOn) replayAfterStop = false;
  }

  function showStart(): void {
    api.uiFacade.stopScrolling(api.uiFacade.getScrollContainer());
    shared.stageEl.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }

  function syncPlayerDefaults(): void {
    api.playbackSpeed = currentSpeed;
    api.metronomeVolume = metronomeOn ? 1 : 0;
    api.countInVolume = countInOn ? 1 : 0;
    syncLoopMode();
  }

  function syncAllToggleButtons(): void {
    for (const [toggleIdx, btn] of toggleButtonsByIdx) {
      const cfg = effectiveToggles[toggleIdx];
      if (!cfg) continue;
      const muted = isToggleMuted(cfg);
      btn.setAttribute('aria-pressed', String(muted));
      btn.classList.toggle('is-muted', muted);
      btn.textContent = muted ? cfg.offLabel : cfg.onLabel;
    }
  }

  function applyTrackMute(trackIndex: number, muted: boolean): void {
    if (muted) {
      mutedTracks.add(trackIndex);
    } else {
      mutedTracks.delete(trackIndex);
    }
    syncAllToggleButtons();
    const score = api.score;
    const track = score?.tracks[trackIndex];
    if (track) {
      api.changeTrackMute([track], muted);
    }
    const mixerBtn = muteButtonsByTrack.get(trackIndex);
    if (mixerBtn) {
      mixerBtn.setAttribute('aria-pressed', String(muted));
    }
  }

  function applySpeed(nextSpeed: number): void {
    repeats = 0;
    currentSpeed = nextSpeed;
    minSpeed = Math.min(minSpeed, currentSpeed);
    api.playbackSpeed = currentSpeed;
    if (bpmPill) {
      bpmPill.textContent = `${effectiveBpm()} BPM`;
    }
    for (const select of [speedSelect, dockSpeed]) {
      if (!select) continue;
      select.querySelector('[data-custom]')?.remove();
      if (!Array.from(select.options).some(o => Number(o.value) === currentSpeed)) {
        const opt = new Option(`${Math.round(currentSpeed*100)}% · ${effectiveBpm()} BPM`, String(currentSpeed));
        opt.dataset.custom = 'true';
        select.add(opt);
      }
      select.value = String(currentSpeed);
    }
    container.querySelectorAll<HTMLElement>('[data-rung-val]').forEach((el) => {
      const val = Number(el.dataset.rungVal);
      el.classList.toggle('is-active', Math.abs(val - currentSpeed) < 0.001);
    });
  }

  function setLoop(nextLoop: boolean): void {
    repeats = 0;
    if (!nextLoop && auto) auto.checked = false;
    loopOn = nextLoop;
    loopBtn.setAttribute('aria-pressed', String(loopOn));
    if (loopInlineBtn) {
      loopInlineBtn.setAttribute('aria-pressed', String(loopOn));
    }
    syncLoopMode();
  }

  function syncLadderChecks(): void {
    container.querySelectorAll<HTMLElement>('[data-rung-wrap]').forEach((wrap) => {
      const rungId = wrap.dataset.rungWrap;
      if (!rungId) return;
      const done = Boolean(completedMap[rungId]);
      wrap.classList.toggle('is-done', done);
      const checkBtn = wrap.querySelector<HTMLButtonElement>('[data-rung-check]');
      if (checkBtn) {
        checkBtn.setAttribute('aria-pressed', String(done));
        checkBtn.textContent = done ? '✓' : '○';
      }
    });
  }

  function setDrawerVisible(open: boolean): void {
    drawerOpen = open;
    sheetBackdrop.hidden = !open;
    settingsDrawer.hidden = !open;
    settingsOpenBtn.setAttribute('aria-expanded', String(open));
  }

  function loadTex(source: string): void {
    texErrorEl.hidden = true;
    try {
      api.tex(source);
    } catch (err) {
      texErrorEl.hidden = false;
      texErrorEl.textContent = `解析 alphaTex 失败：${err instanceof Error ? err.message : String(err)}`;
    }
  }

  function renderTrackList(score: model.Score, showAll = false): void {
    trackListEl.innerHTML = '';
    muteButtonsByTrack = new Map();
    if (showAll) {
      visibleTrackIndices = new Set(score.tracks.map((t) => t.index));
    } else {
      const requested = (page.defaultVisibleTracks ?? []).filter(
        (idx) => idx >= 0 && idx < score.tracks.length
      );
      visibleTrackIndices = new Set(
        requested.length > 0
          ? requested.map((idx) => score.tracks[idx].index)
          : score.tracks.length > 0
            ? [score.tracks[0].index]
            : []
      );
    }

    for (const track of score.tracks) {
      const isVisible = visibleTrackIndices.has(track.index);
      const card = document.createElement('div');
      card.className = `track-card${isVisible ? ' is-selected' : ''}`;

      const topRow = document.createElement('div');
      topRow.className = 'track-card-top';

      const visLabel = document.createElement('label');
      visLabel.className = 'track-visibility';

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = isVisible;
      checkbox.addEventListener('change', () => {
        if (checkbox.checked) {
          visibleTrackIndices.add(track.index);
        } else if (visibleTrackIndices.size > 1) {
          visibleTrackIndices.delete(track.index);
        } else {
          checkbox.checked = true;
          return;
        }
        card.classList.toggle('is-selected', checkbox.checked);
        const selected = score.tracks.filter((t) => visibleTrackIndices.has(t.index));
        api.renderTracks(selected);
      });

      const nameSpan = document.createElement('span');
      nameSpan.className = 'track-name';
      nameSpan.textContent = track.name || `Track ${track.index + 1}`;
      visLabel.append(checkbox, nameSpan);

      const badges = document.createElement('div');
      badges.className = 'track-badges';

      const muteBtn = document.createElement('button');
      muteBtn.type = 'button';
      muteBtn.className = 'mini-btn is-mute';
      muteBtn.textContent = 'M';
      muteBtn.title = '静音';
      const isTrackMuted = mutedTracks.has(track.index);
      muteBtn.setAttribute('aria-pressed', String(isTrackMuted));
      muteButtonsByTrack.set(track.index, muteBtn);
      muteBtn.addEventListener('click', () => {
        const next = muteBtn.getAttribute('aria-pressed') !== 'true';
        applyTrackMute(track.index, next);
      });

      const soloBtn = document.createElement('button');
      soloBtn.type = 'button';
      soloBtn.className = 'mini-btn is-solo';
      soloBtn.textContent = 'S';
      soloBtn.title = '独奏';
      soloBtn.setAttribute('aria-pressed', 'false');
      soloBtn.addEventListener('click', () => {
        const next = soloBtn.getAttribute('aria-pressed') !== 'true';
        soloBtn.setAttribute('aria-pressed', String(next));
        api.changeTrackSolo([track], next);
      });

      badges.append(muteBtn, soloBtn);
      topRow.append(visLabel, badges);

      const volumeRow = document.createElement('label');
      volumeRow.className = 'track-volume-row';
      const volText = document.createElement('span');
      volText.textContent = '音量';
      const volSlider = document.createElement('input');
      volSlider.type = 'range';
      volSlider.min = '0';
      volSlider.max = '16';
      volSlider.step = '1';
      volSlider.value = String(track.playbackInfo.volume || 15);
      volSlider.addEventListener('input', () => {
        const baseVol = track.playbackInfo.volume || 15;
        api.changeTrackVolume([track], Number(volSlider.value) / baseVol);
      });
      volumeRow.append(volText, volSlider);

      card.append(topRow, volumeRow);
      trackListEl.appendChild(card);
    }
  }

  const auto = container.querySelector<HTMLInputElement>('[data-auto]');
  const selectNumber = (key:string) => Number(container.querySelector<HTMLSelectElement>('[data-'+key+']')?.value);
  const layout = container.querySelector<HTMLElement>('.practice-layout')!;
  auto?.addEventListener('change',()=>{ if(auto.checked) setLoop(true); });

  function setPianoLevel(level: number) {
    pianoLevel = level;
    container.querySelectorAll<HTMLElement>('[data-level]').forEach(b=>
      b.setAttribute('aria-pressed',String(Number(b.dataset.level)===level)));
    const piano = api.score?.tracks.slice(0,2) ?? [];
    api.changeTrackVolume(piano,level || 1);
    for (const track of piano) {
      applyTrackMute(track.index,level===0);
      const slider = trackListEl.querySelectorAll<HTMLInputElement>('input[type=range]')[track.index];
      if (slider) slider.value = String((level || 1)*track.playbackInfo.volume);
    }
  }
  function refreshScore() {
    replayAfterStop = false;
    api.stop();
    api.playbackRange = null;
    repeats = 0;
    shared.stageEl.scrollTop = 0;
    const clip = clips[clipIndex];
    const source = clip ? (withBand && clip.band ? clip.band : clip.tex) : page.tex;
    texEditor.value = fingers ? source : source.replace(/txt "[1-5/]+"/g,'').replace(/\{\s*\}/g,'');
    container.querySelectorAll<HTMLElement>('[data-clip]').forEach(b=>
      b.setAttribute('aria-pressed',String(Number(b.dataset.clip)===clipIndex)));
    const modes = container.querySelector<HTMLElement>('.jb-modes');
    if (modes) modes.hidden = !withBand;
    loadTex(texEditor.value);
  }
  layout.addEventListener('click', event=>{
    const btn = (event.target as HTMLElement).closest('button');
    if (!btn || !studio) return;
    const d = btn.dataset;
    if (d.step) applySpeed(Math.min(1.2,Math.max(.4,(effectiveBpm()+Number(d.step))/page.baseBpm)));
    if (d.level) setPianoLevel(Number(d.level));
    if (d.clip) { clipIndex=Number(d.clip); refreshScore(); }
    if ('band' in d) {
      withBand=!withBand;
      btn.setAttribute('aria-pressed',String(withBand));
      mutedTracks.clear();
      refreshScore();
    }
    if ('fingers' in d) {
      fingers=!fingers;
      btn.setAttribute('aria-pressed',String(fingers));
      refreshScore();
    }
    if ('stage' in d) {
      const active = layout.classList.toggle('jb-stage');
      btn.textContent = active ? '退出全屏' : '全屏演奏';
      btn.setAttribute('aria-pressed',String(active));
    }
  });

  // alphaTab events (scoped to this view mount and unsubscribed on destroy)
  const unsubscribers: Array<() => void> = [
    api.error.on((err) => {
      if (destroyed) return;
      texErrorEl.hidden = false;
      texErrorEl.textContent = `alphaTab 错误：${err.message}`;
    }),

    api.scoreLoaded.on((score) => {
      if (destroyed) return;
      // alphaTex selects the standard kit for percussion. Select the
      // GeneralUser brush kit before alphaTab generates the backing MIDI.
      if (withBand) {
        for (const track of score.tracks) {
          if (track.isPercussion) track.playbackInfo.program = 40;
        }
      }
      api.changeTrackMute(score.tracks, false);
      api.changeTrackSolo(score.tracks, false);
      api.changeTrackVolume(score.tracks, 1);
      renderTrackList(score, false);
      if (withBand) setPianoLevel(pianoLevel);
      if (score.tracks.length > 0) {
        const selected = score.tracks.filter((t) => visibleTrackIndices.has(t.index));
        api.renderTracks(selected.length > 0 ? selected : [score.tracks[0]]);
      }
      for (const idx of mutedTracks) {
        applyTrackMute(idx, true);
      }
    }),

    api.soundFontLoad.on((e) => {
      if (destroyed || shared.isReady()) return;
      if (e.total > 0) {
        const pct = Math.min(100, Math.round((e.loaded / e.total) * 100));
        playLabel.textContent = `加载音源 ${pct}%…`;
      }
    }),

    api.playerReady.on(() => {
      if (destroyed) return;
      if (withBand && api.score) setPianoLevel(pianoLevel);
      syncPlayerDefaults();
      playBtn.disabled = false;
      stopBtn.disabled = false;
      playLabel.textContent = '▶ 播放';
    }),

    api.playerStateChanged.on((args) => {
      if (destroyed) return;
      const isPlaying = args.state === synth.PlayerState.Playing;
      if (isPlaying && !playingRound) {
        playingRound = true;
        startTime = performance.now();
        minSpeed = currentSpeed;
        if (cleanRun) options.onRunState?.('start');
      } else if (!isPlaying) {
        if (args.stopped) cleanRun = true;
        else if (playingRound) {
          cleanRun = false;
          options.onRunState?.('pause');
        }
        playingRound = false;
      }
      if (args.stopped && replayAfterStop) {
        replayAfterStop = false;
        if (api.playbackRange?.startTick) api.scrollToCursor();
        else showStart();
        api.play();
        return;
      }
      playLabel.textContent = isPlaying ? '⏸ 暂停' : '▶ 播放';
    }),

    api.playerFinished.on(()=>{
      if (destroyed) return;
      if (options.onRound && cleanRun && !api.playbackRange) {
        const duration = (api.score?.masterBars.length ?? 0)*(options.beatsPerBar??4)*60000/effectiveBpm();
        if (performance.now()-startTime >= duration-350) {
          options.onRound(Math.round(minSpeed*page.baseBpm));
        }
      }
      startTime = performance.now();
      minSpeed = currentSpeed;
      replayAfterStop = loopOn && countInOn;
      if (!loopOn && studio?.concert) {
        requestAnimationFrame(()=>{ if(!destroyed) playLabel.textContent='▶ 再演一次'; });
      }
      if (loopOn && auto?.checked && ++repeats >= selectNumber('every')) {
        const limit = selectNumber('limit')/100;
        if (currentSpeed < limit) applySpeed(Math.min(limit,Math.round(currentSpeed*100+selectNumber('increment'))/100));
      }
    }),
    api.playerPositionChanged.on((args) => {
      if (destroyed) return;
      timeReadout.textContent = `${formatTime(args.currentTime)} / ${formatTime(args.endTime)}`;
    }),
  ];

  // UI listeners
  if (todoCheckbox) {
    todoCheckbox.addEventListener('change', () => {
      onToggleTodo(page.todo.id);
    });
  }

  if (prevStepBtn && onPrevPage) {
    prevStepBtn.addEventListener('click', onPrevPage);
  }

  if (nextStepBtn && onNextPage) {
    nextStepBtn.addEventListener('click', onNextPage);
  }

  playBtn.addEventListener('click', () => api.playPause());
  stopBtn.addEventListener('click', () => {
    repeats = 0;
    replayAfterStop = false;
    api.playbackRange = null;
    api.clearPlaybackRangeHighlight();
    options.onRunState?.("rewind");
    api.stop();
    showStart();
    timeReadout.textContent = '00:00 / ' + timeReadout.textContent.split(' / ')[1];
  });

  countInBtn.addEventListener('click', () => {
    countInOn = !countInOn;
    countInBtn.setAttribute('aria-pressed', String(countInOn));
    api.countInVolume = countInOn ? 1 : 0;
    syncLoopMode();
  });

  metronomeBtn.addEventListener('click', () => {
    metronomeOn = !metronomeOn;
    metronomeBtn.setAttribute('aria-pressed', String(metronomeOn));
    api.metronomeVolume = metronomeOn ? 1 : 0;
  });

  for (const [toggleIdx, btn] of toggleButtonsByIdx) {
    const cfg = effectiveToggles[toggleIdx];
    if (!cfg) continue;
    btn.addEventListener('click', () => {
      const targets = getToggleTargets(cfg);
      const nextMuted = !isToggleMuted(cfg);
      for (const idx of targets) {
        applyTrackMute(idx, nextMuted);
      }
    });
  }

  if (loopInlineBtn) {
    loopInlineBtn.addEventListener('click', () => setLoop(!loopOn));
  }

  container.querySelectorAll<HTMLButtonElement>('[data-rung-speed]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const spd = Number(btn.dataset.rungSpeed);
      if (!Number.isNaN(spd)) {
        applySpeed(spd);
      }
    });
  });

  container.querySelectorAll<HTMLButtonElement>('[data-rung-check]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const rungId = btn.dataset.rungCheck;
      if (rungId) {
        onToggleTodo(rungId);
      }
    });
  });

  settingsOpenBtn.addEventListener('click', () => setDrawerVisible(!drawerOpen));
  settingsCloseBtn.addEventListener('click', () => setDrawerVisible(false));
  sheetBackdrop.addEventListener('click', () => setDrawerVisible(false));

  dockSpeed?.addEventListener('change', () => applySpeed(Number(dockSpeed.value)));
  speedSelect.addEventListener('change', () => {
    applySpeed(Number(speedSelect.value));
  });

  loopBtn.addEventListener('click', () => {
    setLoop(!loopOn);
  });

  layoutSelect.addEventListener('change', () => {
    api.settings.display.layoutMode =
      layoutSelect.value === 'horizontal' ? LayoutMode.Horizontal : LayoutMode.Page;
    api.updateSettings();
    api.render();
  });

  zoomSelect.addEventListener('change', () => {
    api.settings.display.scale = Number(zoomSelect.value);
    api.updateSettings();
    api.render();
  });

  showAllTracksBtn.addEventListener('click', () => {
    if (!api.score) return;
    renderTrackList(api.score, true);
    api.renderTracks(api.score.tracks);
    for (const idx of mutedTracks) {
      applyTrackMute(idx, true);
    }
  });

  applyTexBtn.addEventListener('click', () => loadTex(texEditor.value));
  resetTexBtn.addEventListener('click', () => {
    if (studio) return refreshScore();
    texEditor.value = page.tex;
    loadTex(page.tex);
  });

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.code === 'Escape' && drawerOpen) {
      setDrawerVisible(false);
      return;
    }
    if (e.code === 'Space' && !document.activeElement?.matches('textarea,select,input,button')) {
      e.preventDefault();
      if (!playBtn.disabled) {
        api.playPause();
      }
    }
  };
  window.addEventListener('keydown', onKeyDown);

  if (options.assessment) {
    layout.classList.add('daily-exam');
    shared.stageEl.classList.add('daily-locked');
    api.settings.player.enableUserInteraction = false;
    api.updateSettings();
  }

  // Initial load
  if (shared.isReady()) {
    playBtn.disabled = false;
    stopBtn.disabled = false;
    playLabel.textContent = '▶ 播放';
    timeReadout.textContent = '00:00 / 00:00';
  }
  syncPlayerDefaults();
  loadTex(page.tex);

  return {
    updateCompleted(nextCompleted: boolean, nextCompletedTodos?: Record<string, boolean>) {
      completed = nextCompleted;
      if (nextCompletedTodos) {
        completedMap = nextCompletedTodos;
        syncLadderChecks();
      }
      if (todoCheckbox) todoCheckbox.checked = completed;
      if (singleTodoBar) singleTodoBar.classList.toggle('is-done', completed);
    },
    destroy() {
      destroyed = true;
      window.removeEventListener('keydown', onKeyDown);
      for (const unsubscribe of unsubscribers) {
        try {
          unsubscribe();
        } catch {
          // Ignore unsubscribe errors
        }
      }
      try {
        api.stop();
        api.playbackRange = null;
      } catch {
        // Ignore cleanup errors
      }
      if (options.assessment) {
        shared.stageEl.classList.remove('daily-locked');
        api.settings.player.enableUserInteraction = true;
        api.updateSettings();
      }
      shared.stageEl.remove();
    },
  };
}
