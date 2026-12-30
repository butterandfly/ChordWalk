import { mountDaily } from './components/dailyView';
import './style.css';
import {
  CURRICULUM_NODES,
  getNodeCoreTodos,
  getNodeOptionalTodos,
  getNodeProgress,
  getUnitById,
  isPageOptional,
} from './content/curriculum';
import type { LearningNode, LearningUnit, NodePage, UserProgress } from './types/curriculum';
import {
  enrollUnit,
  exportProgressJson,
  importProgressJson,
  loadProgress,
  saveProgress,
  setLastVisited,
  toggleSongReviewed,
  toggleTodoCompletion,
  unenrollUnit,
} from './storage/progressStore';
import { mountAlphaTabSnippet } from './components/alphaTabSnippet';
import { renderChordKeyboardGrid } from './components/chordKeyboard';
import { mountPracticeView } from './components/practiceView';
import { mountSongLibraryView } from './components/songLibraryView';
import {
  renderCatalogView,
  renderDashboardView,
  renderUnitDetailView,
} from './components/unitViews';
import { ScreenWakeLockController } from './utils/wakeLock';
import {
  navigateToRoute,
  parseHashRoute,
  type AppRoute,
  type TopSection,
} from './utils/router';

interface SidebarNavItem {
  id: TopSection;
  label: string;
  icon: string;
}

const SIDEBAR_NAV_ITEMS: SidebarNavItem[] = [
  { id: 'home', label: '我的练琴', icon: '▶' },
  { id: 'daily', label: '每日基本功', icon: '♬' },
  { id: 'catalog', label: '全部单元', icon: '◈' },
  { id: 'library', label: '曲目库', icon: '♪' },
];

const appEl = document.getElementById('app') as HTMLDivElement;

let progress: UserProgress = loadProgress();
let activeRoute: AppRoute = resolveDefaultRoute();
let lastBrowseSection: 'home' | 'catalog' =
  activeRoute.kind === 'home' ? 'home' : 'catalog';
let sidebarDrawerOpen = false;
let desktopSidebarHidden = false;
let cleanupView: (() => void) | null = null;
let syncActivePageProgress: (() => void) | null = null;
let syncLibraryReviewed: ((map: Record<string, boolean>) => void) | null = null;
let wakeLockActive = false;

const wakeLock = new ScreenWakeLockController((active) => {
  wakeLockActive = active;
  updateWakeLockButtons();
});

function resolveDefaultRoute(): AppRoute {
  return progress.enrolledUnitIds.length > 0 ? { kind: 'home' } : { kind: 'catalog' };
}

function updateWakeLockButtons(): void {
  document.querySelectorAll<HTMLButtonElement>('[data-wakelock-btn]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(wakeLockActive));
    btn.textContent = wakeLockActive ? '☀ 常亮开' : '☀ 防息屏';
  });
}

function clearCurrentView(): void {
  if (cleanupView) {
    cleanupView();
    cleanupView = null;
  }
  syncActivePageProgress = null;
  syncLibraryReviewed = null;
}

function getAllTodosCount(): { done: number; total: number } {
  let done = 0;
  let total = 0;
  for (const node of CURRICULUM_NODES) {
    const todos = getNodeCoreTodos(node);
    total += todos.length;
    done += todos.filter((t) => progress.completedTodos[t.id]).length;
  }
  return { done, total };
}

function updateSidebarOverallProgress(): void {
  const overall = getAllTodosCount();
  const pill = appEl.querySelector<HTMLElement>('[data-sidebar-overall-progress]');
  if (pill) {
    pill.textContent = `${overall.done}/${overall.total} 已完成`;
    pill.classList.toggle('is-complete', overall.total > 0 && overall.done === overall.total);
  }
}

function isDesktopDocked(): boolean {
  return activeRoute.kind !== 'node' && window.matchMedia('(min-width: 1280px)').matches;
}

function syncSidebarClasses(): void {
  const frame = appEl.querySelector<HTMLElement>('.app-frame');
  const backdrop = appEl.querySelector<HTMLElement>('.sidebar-backdrop');
  if (frame) {
    frame.classList.toggle('is-sidebar-open', sidebarDrawerOpen);
    frame.classList.toggle('is-sidebar-collapsed', desktopSidebarHidden);
  }
  if (backdrop) {
    backdrop.hidden = !sidebarDrawerOpen;
  }
}

function openSidebar(): void {
  if (isDesktopDocked()) {
    desktopSidebarHidden = false;
  } else {
    sidebarDrawerOpen = true;
  }
  syncSidebarClasses();
}

function closeSidebar(): void {
  if (isDesktopDocked()) {
    desktopSidebarHidden = true;
  } else {
    sidebarDrawerOpen = false;
  }
  syncSidebarClasses();
}

function handleBackupClick(): void {
  const choice = window.prompt(
    '当前进度 JSON（复制保存即可备份；粘贴新 JSON 点确定恢复）：',
    exportProgressJson(progress)
  );
  if (choice === null) return;
  try {
    progress = importProgressJson(choice);
    syncFromHash();
  } catch (err) {
    window.alert(`恢复失败：${err instanceof Error ? err.message : String(err)}`);
  }
}

function openNode(unitId: string, nodeId: string, pageId?: string): void {
  navigateToRoute({ kind: 'node', unitId, nodeId, pageId });
}

function openUnit(unitId: string): void {
  navigateToRoute({ kind: 'unit', unitId });
}

function handleEnrollAndOpen(unitId: string): void {
  progress = enrollUnit(progress, unitId);
  openUnit(unitId);
}

function handleUnenrollUnit(unitId: string): void {
  progress = unenrollUnit(progress, unitId);
  renderRoute(activeRoute);
}

function handleToggleEnrollInUnit(unitId: string): void {
  if (progress.enrolledUnitIds.includes(unitId)) {
    progress = unenrollUnit(progress, unitId);
  } else {
    progress = enrollUnit(progress, unitId);
  }
  renderRoute(activeRoute);
}

function handleToggleTodo(todoId: string): void {
  progress = toggleTodoCompletion(progress, todoId);
  updateNodeHeaderProgress();
  updateSidebarOverallProgress();
  if (syncActivePageProgress) {
    syncActivePageProgress();
  }
}

function handleToggleReviewed(songKey: string): void {
  progress = toggleSongReviewed(progress, songKey);
  if (syncLibraryReviewed) {
    syncLibraryReviewed(progress.reviewedSongs);
  }
}

function buildSidebarHtml(activeNav: TopSection | null): string {
  const overall = getAllTodosCount();
  return `
    <aside class="app-sidebar" aria-label="主导航">
      <div class="sidebar-brand">
        <img src="/icon.svg" alt="" class="brand-icon" width="32" height="32" />
        <div>
          <div class="brand-title">ChordWalk</div>
          <div class="brand-subtitle">Fake Book 练琴</div>
        </div>
        <button type="button" class="btn btn-ghost sidebar-close-btn" data-sidebar-close aria-label="收起导航" title="收起侧栏">«</button>
      </div>

      <nav class="sidebar-nav">
        ${SIDEBAR_NAV_ITEMS.map(
          (item) => `
          <button
            type="button"
            class="sidebar-nav-btn${activeNav === item.id ? ' is-active' : ''}"
            data-nav-section="${item.id}"
            aria-current="${activeNav === item.id ? 'page' : 'false'}"
          >
            <span class="sidebar-nav-icon" aria-hidden="true">${item.icon}</span>
            <span>${item.label}</span>
          </button>
        `
        ).join('')}
      </nav>

      <div class="sidebar-footer">
        <span class="progress-pill${overall.total > 0 && overall.done === overall.total ? ' is-complete' : ''}" data-sidebar-overall-progress>${overall.done}/${overall.total} 已完成</span>
        <button type="button" class="btn btn-ghost" data-backup-btn>备份</button>
      </div>
    </aside>
    <div class="sidebar-backdrop" data-sidebar-backdrop hidden></div>
  `;
}

function bindSidebarEvents(): void {
  appEl.querySelectorAll<HTMLButtonElement>('[data-nav-section]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const section = btn.dataset.navSection as TopSection;
      sidebarDrawerOpen = false;
      navigateToRoute({ kind: section });
    });
  });

  appEl.querySelectorAll<HTMLButtonElement>('[data-sidebar-open]').forEach((btn) => {
    btn.addEventListener('click', openSidebar);
  });

  appEl
    .querySelectorAll<HTMLElement>('[data-sidebar-close], [data-sidebar-backdrop]')
    .forEach((el) => {
      el.addEventListener('click', closeSidebar);
    });

  appEl
    .querySelector<HTMLButtonElement>('[data-backup-btn]')
    ?.addEventListener('click', handleBackupClick);
}

function getShellTitle(route: Exclude<AppRoute, { kind: 'node' }>, unit?: LearningUnit): string {
  switch (route.kind) {
    case 'home':
      return '我的练琴';
    case 'daily': return '每日基本功';
    case 'catalog':
      return '全部单元';
    case 'library':
      return '曲目库';
    case 'unit':
      return unit ? `${unit.code} · ${unit.title}` : '单元详情';
  }
}

function getSidebarActiveNav(route: Exclude<AppRoute, { kind: 'node' }>): TopSection {
  if (route.kind === 'unit') {
    return lastBrowseSection;
  }
  return route.kind;
}

function renderShellRoute(route: Exclude<AppRoute, { kind: 'node' }>, unit?: LearningUnit): void {
  clearCurrentView();
  const pageTitle = getShellTitle(route, unit);
  const activeNav = getSidebarActiveNav(route);
  document.title = `ChordWalk · ${pageTitle}`;

  appEl.innerHTML = `
    <div class="app-frame${desktopSidebarHidden ? ' is-sidebar-collapsed' : ''}">
      ${buildSidebarHtml(activeNav)}
      <div class="app-main-col">
        <header class="shell-topbar">
          <button type="button" class="btn btn-icon btn-menu" data-sidebar-open aria-label="打开导航">☰</button>
          <h1 class="shell-topbar-title">${pageTitle}</h1>
        </header>
        <div class="app-content-stage" id="appContentStage"></div>
      </div>
    </div>
  `;

  bindSidebarEvents();
  const stage = document.getElementById('appContentStage') as HTMLDivElement;

  if (route.kind === 'daily') {
    const diary = progress.daily ??= {minutes:12,entries:[]};
    cleanupView = mountDaily(stage, diary, () => saveProgress(progress));
    return;
  }
  if (route.kind === 'home') {
    renderDashboardView(stage, {
      progress,
      onOpenUnit: openUnit,
      onOpenNode: openNode,
      onUnenrollUnit: handleUnenrollUnit,
      onBrowseCatalog: () => navigateToRoute({ kind: 'catalog' }),
    });
  } else if (route.kind === 'catalog') {
    renderCatalogView(stage, {
      progress,
      onEnrollAndOpen: handleEnrollAndOpen,
      onUnenrollUnit: handleUnenrollUnit,
      onOpenUnit: openUnit,
    });
  } else if (route.kind === 'unit' && unit) {
    const backLabel = lastBrowseSection === 'home' ? '← 我的练琴' : '← 全部单元';
    renderUnitDetailView(stage, {
      unit,
      progress,
      backLabel,
      onBack: () => navigateToRoute({ kind: lastBrowseSection }),
      onToggleEnroll: handleToggleEnrollInUnit,
      onOpenNode: openNode,
    });
  } else {
    const lib = mountSongLibraryView({
      container: stage,
      reviewedSongs: progress.reviewedSongs,
      onToggleReviewed: handleToggleReviewed,
      onOpenNode: openNode,
    });
    cleanupView = lib.destroy;
    syncLibraryReviewed = lib.updateReviewed;
  }
}

function renderRoute(route: AppRoute): void {
  sidebarDrawerOpen = false;

  if (route.kind === 'unit') {
    const unit = getUnitById(route.unitId);
    if (!unit) {
      const fallback = resolveDefaultRoute();
      navigateToRoute(fallback, { replace: true });
      renderRoute(fallback);
      return;
    }
    activeRoute = route;
    renderShellRoute(route, unit);
    return;
  }

  if (route.kind === 'node') {
    const unit = getUnitById(route.unitId);
    const node = unit?.nodes.find((n) => n.id === route.nodeId);
    if (!unit || !node || node.comingSoon || node.pages.length === 0) {
      const fallback: AppRoute = unit ? { kind: 'unit', unitId: unit.id } : resolveDefaultRoute();
      navigateToRoute(fallback, { replace: true });
      renderRoute(fallback);
      return;
    }

    const targetPage =
      node.pages.find((p) => p.id === route.pageId) ??
      (progress.lastNodeId === node.id
        ? node.pages.find((p) => p.id === progress.lastPageId)
        : undefined) ??
      node.pages[0];

    const normalizedRoute: AppRoute = {
      kind: 'node',
      unitId: unit.id,
      nodeId: node.id,
      pageId: targetPage.id,
    };

    activeRoute = normalizedRoute;
    navigateToRoute(normalizedRoute, { replace: true });
    progress = setLastVisited(progress, unit.id, node.id, targetPage.id);
    document.title = `ChordWalk · ${node.title}`;
    renderNodeShellView(unit, node, targetPage);
    return;
  }

  if (route.kind === 'home' || route.kind === 'catalog') {
    lastBrowseSection = route.kind;
  }
  activeRoute = route;
  renderShellRoute(route);
}

function syncFromHash(): void {
  const parsed = parseHashRoute(window.location.hash);
  if (!parsed) {
    const fallback = resolveDefaultRoute();
    navigateToRoute(fallback, { replace: true });
    renderRoute(fallback);
    return;
  }
  renderRoute(parsed);
}

function updateNodeHeaderProgress(): void {
  if (activeRoute.kind !== 'node') return;
  const { unitId, nodeId } = activeRoute;
  const unit = getUnitById(unitId);
  const node = unit?.nodes.find((n) => n.id === nodeId);
  if (!node) return;
  const { done, total, pct } = getNodeProgress(node, progress.completedTodos);

  const badge = document.querySelector<HTMLElement>('[data-node-progress]');
  if (badge) {
    badge.textContent = `${pct}% (${done}/${total})`;
    badge.classList.toggle('is-complete', total > 0 && done === total);
  }

  const barFill = document.querySelector<HTMLElement>('[data-node-progress-bar]');
  if (barFill) {
    barFill.style.width = `${pct}%`;
  }

  for (const p of node.pages) {
    if (p.kind !== 'practice') continue;
    const tabBtn = document.querySelector<HTMLButtonElement>(`[data-tab-page="${p.id}"]`);
    if (tabBtn) {
      tabBtn.classList.toggle('is-tab-done', Boolean(progress.completedTodos[p.todo.id]));
    }
  }
}

function renderNodeShellView(unit: LearningUnit, node: LearningNode, activePage: NodePage): void {
  clearCurrentView();
  const { done, total, pct } = getNodeProgress(node, progress.completedTodos);
  const pageIndex = node.pages.findIndex((p) => p.id === activePage.id);
  const prevPage = pageIndex > 0 ? node.pages[pageIndex - 1] : undefined;
  const followingNode = unit.nodes[unit.nodes.indexOf(node)+1];
  const continueLesson = activePage.kind === 'practice' && activePage.studio && followingNode && !followingNode.optional
    ? () => openNode(unit.id, followingNode.id, followingNode.pages[0].id) : undefined;
  const nextPage =
    pageIndex >= 0 && pageIndex + 1 < node.pages.length ? node.pages[pageIndex + 1] : undefined;

  appEl.innerHTML = `
    <div class="app-frame is-focus-mode">
      ${buildSidebarHtml(null)}
      <div class="node-shell">
        <header class="node-topbar">
          <div class="node-topbar-row">
            <div class="node-topbar-left">
              <button type="button" class="btn btn-icon btn-menu-sm" data-sidebar-open aria-label="打开导航">☰</button>
              <button type="button" class="btn btn-ghost btn-back" id="backToUnitBtn">← 返回单元</button>
            </div>
            <span class="node-topbar-title">${node.title}</span>
            <div class="node-topbar-right">
              ${
                wakeLock.isSupported
                  ? `<button type="button" class="btn btn-toggle btn-wakelock" data-wakelock-btn aria-pressed="${wakeLockActive}">${wakeLockActive ? '☀ 常亮开' : '☀ 防息屏'}</button>`
                  : ''
              }
              <span class="progress-pill${total > 0 && done === total ? ' is-complete' : ''}" data-node-progress ${total ? "" : 'style="display:none"'}>${pct}% (${done}/${total})</span>
            </div>
          </div>

          <nav class="node-step-strip" aria-label="Node 页面导航" id="nodePageTabs"></nav>
          <div class="topbar-progress-line"><div class="topbar-progress-fill" data-node-progress-bar style="width:${pct}%"></div></div>
        </header>

        <main class="node-stage" id="nodeStage"></main>
      </div>
    </div>
  `;

  bindSidebarEvents();

  const backBtn = document.getElementById('backToUnitBtn') as HTMLButtonElement;
  backBtn.addEventListener('click', () => openUnit(unit.id));

  const wakeBtn = appEl.querySelector<HTMLButtonElement>('[data-wakelock-btn]');
  if (wakeBtn) {
    wakeBtn.addEventListener('click', () => {
      void wakeLock.toggle();
    });
  }

  const tabsEl = document.getElementById('nodePageTabs') as HTMLElement;
  node.pages.forEach((p, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    const isActive = p.id === activePage.id;
    const isOpt = isPageOptional(p);
    const isDoneTab = p.kind === 'practice' && Boolean(progress.completedTodos[p.todo.id]);
    btn.className = `step-tab-btn${isActive ? ' is-active' : ''}${isDoneTab ? ' is-tab-done' : ''}${isOpt ? ' is-optional' : ''}`;
    btn.dataset.tabPage = p.id;
    btn.setAttribute('aria-current', isActive ? 'page' : 'false');
    btn.innerHTML = `<span class="step-num">${idx + 1}</span><span class="step-label">${p.tabLabel}</span>${isOpt ? '<span class="step-opt-tag">选</span>' : ''}<span class="step-check" aria-hidden="true">✓</span>`;
    btn.addEventListener('click', () => {
      if (p.id === activePage.id) return;
      openNode(unit.id, node.id, p.id);
    });
    tabsEl.appendChild(btn);
  });

  const stageEl = document.getElementById('nodeStage') as HTMLElement;

  if (activePage.kind === 'concept') {
    renderConceptPage(stageEl, unit, node, activePage, prevPage, nextPage);
  } else if (activePage.kind === 'fingering') {
    renderFingeringPage(stageEl, unit, node, activePage, prevPage, nextPage);
  } else if (activePage.kind === 'summary') {
    renderSummaryPage(stageEl, unit, node, activePage, prevPage);
  } else {
    const practiceHandle = mountPracticeView({
      container: stageEl,
      page: activePage,
      isCompleted: Boolean(progress.completedTodos[activePage.todo.id]),
      completedTodos: progress.completedTodos,
      onToggleTodo: handleToggleTodo,
      onPrevPage: prevPage ? () => openNode(unit.id, node.id, prevPage.id) : undefined,
      onNextPage: nextPage ? () => openNode(unit.id, node.id, nextPage.id) : continueLesson,
    });
    cleanupView = practiceHandle.destroy;
    syncActivePageProgress = () => {
      practiceHandle.updateCompleted(
        Boolean(progress.completedTodos[activePage.todo.id]),
        progress.completedTodos
      );
    };
  }
}

function renderConceptPage(
  stage: HTMLElement,
  unit: LearningUnit,
  node: LearningNode,
  page: Extract<NodePage, { kind: 'concept' }>,
  prevPage?: NodePage,
  nextPage?: NodePage
): void {
  stage.innerHTML = `
    <div class="doc-scroll">
      <div class="doc-container">
        <div class="doc-hero">
          <span class="node-chapter-tag">${node.chapterLabel}</span>
          <h2>${page.title}</h2>
          <p>${page.subtitle}</p>
        </div>

        <div class="concept-blocks">
          ${page.blocks
            .map(
              (block) => `
            <section class="content-card">
              <h3>${block.heading}</h3>
              <p>${block.body}</p>
              ${
                block.bullets
                  ? `<ul class="bullet-list">${block.bullets.map((b) => `<li>${b}</li>`).join('')}</ul>`
                  : ''
              }
              ${
                block.formMap?.length
                  ? `<div class="form-map-grid">
                ${block.formMap
                  .map(
                    (seg) => `
                  <div class="form-map-card tone-${seg.tone ?? 'primary'}">
                    <div class="form-map-head">
                      <strong class="form-map-label">${seg.label}</strong>
                      <span class="form-map-measures">${seg.measures}</span>
                    </div>
                    <div class="form-map-harmony">${seg.harmony}</div>
                    ${seg.tag ? `<span class="form-map-tag">${seg.tag}</span>` : ''}
                  </div>
                `
                  )
                  .join('')}
              </div>`
                  : ''
              }
              ${block.keyboards?.length ? renderChordKeyboardGrid(block.keyboards) : ''}
              ${block.callout ? `<div class="callout-box">${block.callout}</div>` : ''}
            </section>
          `
            )
            .join('')}
        </div>

        <div class="doc-footer-nav">
          <button type="button" class="btn" data-jump-prev${prevPage ? '' : ' disabled'}>← 上一页</button>
          <button type="button" class="btn btn-primary" data-jump-next${nextPage ? '' : ' disabled'}>下一页 →</button>
        </div>
      </div>
    </div>
  `;

  stage.querySelector<HTMLButtonElement>('[data-jump-prev]')?.addEventListener('click', () => {
    if (prevPage) openNode(unit.id, node.id, prevPage.id);
  });
  stage.querySelector<HTMLButtonElement>('[data-jump-next]')?.addEventListener('click', () => {
    if (nextPage) openNode(unit.id, node.id, nextPage.id);
  });
}

function renderFingeringPage(
  stage: HTMLElement,
  unit: LearningUnit,
  node: LearningNode,
  page: Extract<NodePage, { kind: 'fingering' }>,
  prevPage?: NodePage,
  nextPage?: NodePage
): void {
  const snippetCleanups: Array<() => void> = [];

  stage.innerHTML = `
    <div class="doc-scroll">
      <div class="doc-container doc-container-wide">
        <div class="doc-hero">
          <span class="node-chapter-tag">${node.chapterLabel}</span>
          <h2>${page.title}</h2>
          <p>${page.subtitle}</p>
        </div>

        <div class="fingering-list" id="fingeringList"></div>

        <div class="doc-footer-nav">
          <button type="button" class="btn" data-jump-prev${prevPage ? '' : ' disabled'}>← 上一页</button>
          <button type="button" class="btn btn-primary" data-jump-next${nextPage ? '' : ' disabled'}>下一页 →</button>
        </div>
      </div>
    </div>
  `;

  const listEl = stage.querySelector('#fingeringList') as HTMLDivElement;

  for (const card of page.cards) {
    const article = document.createElement('article');
    article.className = 'content-card fingering-card';

    const handLabel = card.hand === 'LH' ? '左手 LH' : card.hand === 'RH' ? '右手 RH' : '双手';
    article.innerHTML = `
      <div class="fingering-card-head">
        <span class="hand-badge hand-${card.hand.toLowerCase()}">${handLabel}</span>
        <span class="measure-badge">${card.measures}</span>
      </div>
      <h3>${card.title}</h3>
      <p>${card.summary}</p>
      <div class="snippet-paper">
        <div class="snippet-host"></div>
      </div>
      <ul class="bullet-list">
        ${card.tips.map((t) => `<li>${t}</li>`).join('')}
      </ul>
    `;

    listEl.appendChild(article);
    const host = article.querySelector('.snippet-host') as HTMLDivElement;
    snippetCleanups.push(mountAlphaTabSnippet(host, card.snippetTex));
  }

  stage.querySelector<HTMLButtonElement>('[data-jump-prev]')?.addEventListener('click', () => {
    if (prevPage) openNode(unit.id, node.id, prevPage.id);
  });
  stage.querySelector<HTMLButtonElement>('[data-jump-next]')?.addEventListener('click', () => {
    if (nextPage) openNode(unit.id, node.id, nextPage.id);
  });

  cleanupView = () => {
    for (const fn of snippetCleanups) fn();
  };
}

function renderSummaryPage(
  stage: HTMLElement,
  unit: LearningUnit,
  node: LearningNode,
  page: Extract<NodePage, { kind: 'summary' }>,
  prevPage?: NodePage
): void {
  const coreTodos = getNodeCoreTodos(node);
  const optionalTodos = getNodeOptionalTodos(node);

  const renderTodoList = (listEl: HTMLElement, items: typeof coreTodos) => {
    for (const todo of items) {
      const isDone = Boolean(progress.completedTodos[todo.id]);
      const row = document.createElement('div');
      row.className = `todo-row${isDone ? ' is-done' : ''}`;

      const label = document.createElement('label');
      label.className = 'todo-check-label';

      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.className = 'todo-checkbox';
      cb.checked = isDone;
      cb.addEventListener('change', () => {
        handleToggleTodo(todo.id);
      });

      const textWrap = document.createElement('div');
      textWrap.className = 'todo-text';
      textWrap.innerHTML = `
        <div class="todo-title">${todo.title}</div>
        ${todo.detail ? `<div class="todo-detail">${todo.detail}</div>` : ''}
      `;

      label.append(cb, textWrap);

      const goBtn = document.createElement('button');
      goBtn.type = 'button';
      goBtn.className = 'btn btn-preset';
      goBtn.textContent = isDone ? '去复习' : '去练习 →';
      goBtn.addEventListener('click', () => openNode(unit.id, node.id, todo.pageId));

      row.append(label, goBtn);
      listEl.appendChild(row);
    }
  };

  const renderContent = () => {
    const { done, total, pct, optionalDone, optionalTotal } = getNodeProgress(
      node,
      progress.completedTodos
    );
    const allDone = total > 0 && done === total;

    stage.innerHTML = `
      <div class="doc-scroll">
        <div class="doc-container">
          <div class="doc-hero">
            <span class="node-chapter-tag">${node.chapterLabel}</span>
            <h2>${page.title}</h2>
          </div>

          <section class="content-card summary-progress-card${allDone ? ' is-complete' : ''}">
            <div class="summary-progress-head">
              <span class="summary-progress-label">主线进度（${done}/${total}）</span>
              <strong class="summary-progress-pct">${pct}%</strong>
            </div>
            <div class="progress-track progress-track-lg">
              <div class="progress-fill" style="width:${pct}%"></div>
            </div>
          </section>

          ${
            allDone
              ? `
            <section class="congrats-card" role="status" aria-live="polite">
              <div class="congrats-icon" aria-hidden="true">🎉</div>
              <div class="congrats-content">
                <h3>${page.congratsTitle}</h3>
                <p>${page.congratsBody}</p>
                <span class="congrats-next-hint">${page.nextHint}</span>
              </div>
            </section>
          `
              : ''
          }

          ${
            coreTodos.length > 0
              ? `<section class="content-card">
            <h3>主线练习清单</h3>
            <div class="summary-todo-list" id="summaryTodoList"></div>
          </section>`
              : ''
          }

          ${
            optionalTodos.length > 0
              ? `<section class="content-card">
            <h3>选修深度拓展（${optionalDone}/${optionalTotal}）</h3>
            <div class="summary-todo-list" id="summaryOptionalTodoList"></div>
          </section>`
              : ''
          }

          <div class="doc-footer-nav">
            <button type="button" class="btn" id="summaryPrevBtn"${prevPage ? '' : ' disabled'}>← 上一页</button>
            <button type="button" class="btn btn-primary" id="summaryBackUnitBtn">返回单元</button>
          </div>
        </div>
      </div>
    `;

    const listEl = stage.querySelector<HTMLDivElement>('#summaryTodoList');
    if (listEl) renderTodoList(listEl, coreTodos);

    const optListEl = stage.querySelector<HTMLDivElement>('#summaryOptionalTodoList');
    if (optListEl) renderTodoList(optListEl, optionalTodos);

    stage.querySelector<HTMLButtonElement>('#summaryPrevBtn')?.addEventListener('click', () => {
      if (prevPage) openNode(unit.id, node.id, prevPage.id);
    });
    stage
      .querySelector<HTMLButtonElement>('#summaryBackUnitBtn')
      ?.addEventListener('click', () => openUnit(unit.id));
  };

  renderContent();
  syncActivePageProgress = renderContent;
}

window.addEventListener('keydown', (e) => {
  if (e.code === 'Escape' && sidebarDrawerOpen) {
    closeSidebar();
  }
});

window.addEventListener('hashchange', syncFromHash);

syncFromHash();
